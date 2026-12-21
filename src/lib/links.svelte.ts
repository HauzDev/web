import { api } from './api.ts';

/** Domínios que a conta confiou e o endereço à espera de confirmação. */
export const links = $state<{ trusted: string[]; pending: URL | null }>({
	trusted: [],
	pending: null
});

const host = (url: URL) => url.hostname.toLowerCase().replace(/\.$/, '');

/** Da própria plataforma ou locais: abrem sem perguntar. */
const ours = (name: string) =>
	name === 'localhost' ||
	name.endsWith('.localhost') ||
	['hauz.dev', 'hauz.app'].some((domain) => name === domain || name.endsWith(`.${domain}`));

export function needsConfirmation(url: URL) {
	if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
	const name = host(url);
	return name !== window.location.hostname && !ours(name) && !links.trusted.includes(name);
}

export function visit(url: URL) {
	window.open(url.href, '_blank', 'noopener,noreferrer');
}

/** Abre um endereço fora de um `<a>`, perguntando antes se for preciso. */
export function openLink(value: string) {
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- não muda depois de criado
	const url = new URL(value);
	if (needsConfirmation(url)) links.pending = url;
	else visit(url);
}

export async function loadTrusted() {
	links.trusted = (await api.me.trustedDomains.list()).domains;
}

export async function trustDomain(url: URL) {
	const name = host(url);
	links.trusted = [...links.trusted, name];
	try {
		await api.me.trustedDomains.add(name);
	} catch {
		// Não salvou: volta a perguntar no próximo clique.
		links.trusted = links.trusted.filter((item) => item !== name);
	}
}

export async function distrustDomain(name: string) {
	await api.me.trustedDomains.remove(name);
	links.trusted = links.trusted.filter((item) => item !== name);
}
