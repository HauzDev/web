import { href } from '#lib/nav.ts';

export type MentionPart = { text: string; href?: string };

// @usuario ou u/usuario, p/id da postagem, c/comunidade ou ~comunidade.
// Não pode vir colado a outra palavra, barra ou arroba: e-mails e endereços ficam como estão.
const pattern = /(?<![\w/@~.-])(?:(?:@|u\/)([\w.-]*\w)|p\/([\w-]+)|(?:c\/|~)([\w-]+))/g;

/** Separa o texto em pedaços; os que citam usuário, postagem ou comunidade trazem o link. */
export function splitMentions(text: string): MentionPart[] {
	const parts: MentionPart[] = [];
	let last = 0;
	for (const match of text.matchAll(pattern)) {
		const [raw, user, post, community] = match;
		const link = user
			? `/u/${user}`
			: post
				? `/p/${post}`
				: community
					? `/c/${community}`
					: undefined;
		if (!link) continue;
		if (match.index > last) parts.push({ text: text.slice(last, match.index) });
		parts.push({ text: raw, href: href(link) });
		last = match.index + raw.length;
	}
	if (last < text.length) parts.push({ text: text.slice(last) });
	return parts;
}
