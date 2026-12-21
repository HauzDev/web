import type { RequestEvent } from '@sveltejs/kit';
import { m } from '#lib/paraglide/messages.js';

/*
 * Prévia de link (Open Graph) das telas públicas. Elas não têm SSR, então as meta tags são
 * montadas aqui. A busca é sempre anônima: só entra o que um visitante pode ver.
 */
const TARGET = process.env.API_PROXY_TARGET ?? 'http://localhost:8080';
/** Mesmo valor do FRONT_SECRET do back: libera estas leituras do ratelimit. */
const SECRET = process.env.FRONT_SECRET ?? '';

const TTL = 9 * 60_000;
const MAX_ENTRIES = 5000;
const MAX_LINES = 10;
const MAX_CHARS = 1000;

interface Author {
	username: string;
	name?: string;
	avatar?: string;
}
interface Fragment {
	type: string;
	content?: string;
	title?: string;
	location?: string;
	options?: { option: string }[];
	images?: unknown[];
	attachment?: { name?: string };
}
interface Post {
	type: string;
	title?: string;
	author: Author;
	community?: { name: string };
	fragments?: Fragment[];
	parent?: Post;
	score: number;
	repost_count?: number;
	comment_count?: number;
}
interface Profile extends Author {
	bio?: string;
	reputation: number;
	followers_count: number;
	following_count: number;
}
interface Community {
	name: string;
	description?: string;
	avatar?: string;
}

export interface Embed {
	title: string;
	description: string;
	/** Chave do avatar; sem ela, a prévia sai sem imagem. */
	avatar: string | undefined;
	/** Imagem fixa do site, para prévias sem avatar. */
	image?: string;
	/** Fica fora dos buscadores. */
	private?: boolean;
	type: 'article' | 'profile' | 'website';
	/** Comunidade da postagem, para buscadores sem JavaScript chegarem a ela. */
	community?: string;
}

const cache = new Map<string, { expires: number; data: Promise<unknown> }>();

/** GET anônimo na API, guardado por 9 minutos (inclusive o "não existe"). */
export function read<T>(path: string, timeout = 2500): Promise<T | null> {
	const hit = cache.get(path);
	if (hit && hit.expires > Date.now()) return hit.data as Promise<T | null>;

	const data = fetch(new URL(`/api/v1${path}`, TARGET), {
		headers: SECRET ? { 'x-hauz-front': SECRET } : {},
		signal: AbortSignal.timeout(timeout)
	}).then(async (response) => {
		if (response.ok) return (await response.json()) as T;
		if ([400, 403, 404].includes(response.status)) return null;
		throw new Error(`embed: ${path} respondeu ${response.status}`);
	});
	cache.delete(path);
	cache.set(path, { expires: Date.now() + TTL, data });
	if (cache.size > MAX_ENTRIES) cache.delete(cache.keys().next().value!);
	// Falha passageira não fica em cache, e a página abre sem prévia.
	return data.catch((error: unknown) => {
		if (cache.get(path)?.data === data) cache.delete(path);
		console.warn(error);
		return null;
	});
}

/** Markdown vira texto corrido: quem mostra a prévia não o interpreta. */
const plain = (text: string) =>
	text
		.split('\n')
		.filter((line) => !/^\s*(```|~~~)/.test(line))
		.map((line) =>
			line
				.replace(/^\s{0,3}(#{1,6}|>)\s+/, '')
				.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
				.replace(/(\*\*|__|~~|`)/g, '')
				.trimEnd()
		)
		.join('\n');

function lines(fragment: Fragment): string {
	switch (fragment.type) {
		case 'TEXT':
			return plain(fragment.content ?? '');
		case 'POLL':
			return [
				`📊 ${fragment.title ?? ''}`,
				...(fragment.options ?? []).map((o) => `○ ${o.option}`)
			].join('\n');
		case 'EVENT':
			return [`📅 ${fragment.title ?? ''}`, fragment.location].filter(Boolean).join('\n');
		case 'IMAGE':
			return `🖼️ × ${fragment.images?.length ?? 1}`;
		case 'VIDEO':
			return '🎬';
		case 'FILE':
			return `📎 ${fragment.attachment?.name ?? ''}`;
		default:
			return '';
	}
}

/** As primeiras 10 linhas. */
function excerpt(text: string) {
	const all = text
		.replace(/\r/g, '')
		.replace(/\n{3,}/g, '\n\n')
		.trim()
		.split('\n');
	const cut = all.slice(0, MAX_LINES).join('\n').trimEnd();
	const chars = Array.from(cut);
	if (chars.length > MAX_CHARS) return `${chars.slice(0, MAX_CHARS).join('')}…`;
	return all.length > MAX_LINES ? `${cut}\n…` : cut;
}

const who = (author: Author) =>
	author.name ? `${author.name} (@${author.username})` : `@${author.username}`;

const content = (post: Post) => (post.fragments ?? []).map(lines).filter(Boolean).join('\n');

function postEmbed(post: Post): Embed {
	// O repost não tem conteúdo próprio: mostra o do original.
	const shown = post.type === 'REPOST' && post.parent ? post.parent : post;
	let body = content(shown);
	if (post.type === 'QUOTE' && post.parent)
		body += `\n\n❝ @${post.parent.author.username}\n${content(post.parent)}`;
	const stats = [
		`▲ ${shown.score}`,
		`🔁 ${shown.repost_count ?? 0}`,
		`💬 ${shown.comment_count ?? 0}`
	].join('  ·  ');
	const where = shown.community ? ` · c/${shown.community.name}` : '';
	return {
		title: [shown.title, who(shown.author)].filter(Boolean).join(' — ') + where,
		// Os números vêm antes: textos longos são cortados no fim por quem mostra a prévia.
		description: [stats, excerpt(body)].filter(Boolean).join('\n\n'),
		avatar: shown.author.avatar,
		type: 'article',
		community: shown.community?.name
	};
}

const segment = (value: string | undefined) =>
	value && value !== '.' && value !== '..' ? encodeURIComponent(value) : null;

/** A prévia da rota, ou null se ela não tiver uma ou o visitante não puder ver. */
export async function embedFor(event: RequestEvent): Promise<Embed | null> {
	const { id, username, name, channel } = event.params as Record<string, string | undefined>;
	switch (event.route.id) {
		// O código não é consultado na API: a prévia é igual para todos.
		case '/(app)/invite/[code]':
			return {
				title: m.invite_embed_title(),
				description: m.invite_embed_text(),
				avatar: undefined,
				image: '/logo.png',
				private: true,
				type: 'website'
			};
		case '/(app)/p/[id]': {
			if (!/^\d+$/.test(id ?? '')) return null;
			const post = await read<Post>(`/posts/${id}`);
			return post && postEmbed(post);
		}
		case '/(app)/u/[username]': {
			const key = segment(username?.toLowerCase());
			const profile = key && (await read<Profile>(`/profiles/${key}`));
			if (!profile) return null;
			const stats = `⭐ ${profile.reputation}  ·  👥 ${profile.followers_count}  ·  ➡️ ${profile.following_count}`;
			return {
				title: who(profile),
				description: [stats, excerpt(plain(profile.bio ?? ''))].filter(Boolean).join('\n\n'),
				avatar: profile.avatar,
				type: 'profile'
			};
		}
		case '/(app)/c/[name]':
		case '/(app)/c/[name]/[channel]': {
			const key = segment(name?.toLowerCase());
			const community = key && (await read<Community>(`/communities/${key}`));
			if (!community) return null;
			let title = `c/${community.name}`;
			if (channel !== undefined) {
				if (!/^\d+$/.test(channel)) return null;
				const found = await read<{ name: string }>(`/communities/${key}/channels/${channel}`);
				if (!found) return null;
				title += ` · #${found.name}`;
			}
			return {
				title,
				description: excerpt(plain(community.description ?? '')),
				avatar: community.avatar,
				type: 'website'
			};
		}
		default:
			return null;
	}
}

const escape = (value: string) => value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

export function embedTags(embed: Embed, url: URL) {
	const image = embed.avatar
		? new URL(`/api/media/${encodeURIComponent(embed.avatar)}/256.avif`, url.origin).href
		: embed.image
			? new URL(embed.image, url.origin).href
			: null;
	const tags: [string, string, string | null][] = [
		['property', 'og:site_name', 'Hauz'],
		['property', 'og:type', embed.type],
		['property', 'og:url', new URL(url.pathname, url.origin).href],
		['property', 'og:title', embed.title],
		['property', 'og:description', embed.description],
		['name', 'description', embed.description],
		['property', 'og:image', image],
		['property', 'og:image:width', embed.avatar ? '256' : null],
		['property', 'og:image:height', embed.avatar ? '256' : null],
		['name', 'twitter:card', 'summary'],
		['name', 'robots', embed.private ? 'noindex' : null]
	];
	return tags
		.filter(([, , value]) => value)
		.map(([key, name, value]) => `<meta ${key}="${name}" content="${escape(value!)}" />`)
		.join('\n');
}
