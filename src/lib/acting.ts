/*
 * Agir como organização: as rotas que aceitam organization_id o recebem em toda chamada.
 * A escolha é guardada por conta.
 */
export interface Acting {
	id: string;
	username: string;
}

const slot = () => /(?:^|; )hauz_account=(\d)/.exec(document.cookie)?.[1] ?? '0';
const key = () => `hauz.acting.${slot()}`;

export function acting(): Acting | null {
	if (typeof localStorage === 'undefined') return null;
	try {
		const value = JSON.parse(localStorage.getItem(key()) ?? 'null') as Acting | null;
		return value && /^\d+$/.test(value.id) ? value : null;
	} catch {
		return null;
	}
}

export function setActing(value: Acting | null) {
	if (value) localStorage.setItem(key(), JSON.stringify(value));
	else localStorage.removeItem(key());
}

// A lista da API não declara o id; o das organizações criadas aqui fica guardado.
const IDS = 'hauz.organization-ids';
const ids = () => JSON.parse(localStorage.getItem(IDS) ?? '{}') as Record<string, string>;
export const rememberId = (username: string, id: string) =>
	localStorage.setItem(IDS, JSON.stringify({ ...ids(), [username]: id }));
export function idOf(organization: object & { profile: { username: string } }) {
	const sent = (organization as { id?: string | number }).id;
	return sent === undefined ? ids()[organization.profile.username] : String(sent);
}

// Só as rotas em que a lib aceita organization_id; conta, segurança e moderação são da pessoa.
const ORGANIZATION_ROUTES = [
	/^\/feed$/,
	/^\/user\/profile\/(avatar|banner)$/,
	/^\/posts(\/|$)/,
	/^\/events\//,
	/^\/communities(\/|$)/,
	/^\/profiles\/[^/]+\/(follow|follow-requests|following|best-friend|block|acknowledgments)/,
	/^\/user\/profile\/(settings|privacy|xp|blocks|acknowledgments|github-integration|history)/,
	/^\/user\/me\/(notifications|feed-mutes)/
];

export function asOrganization(url: string, init: RequestInit, id: string): [string, RequestInit] {
	const [path = '', query = ''] = url.replace(/^.*\/api\/v1/, '').split('?');
	const method = init.method ?? 'GET';
	const accepts =
		ORGANIZATION_ROUTES.some((route) => route.test(path)) ||
		((path === '/user/profile' || path === '/user/profile/username') && method === 'PATCH');
	if (!accepts || query.includes('organization_id=')) return [url, init];
	// No envio de imagem o corpo é o arquivo: o id vai na query, como nas leituras.
	const inQuery =
		method === 'GET' ||
		init.body instanceof Blob ||
		(method === 'DELETE' &&
			/^\/user\/(me\/(notifications\/read|feed-mutes)|profile\/history)/.test(path));
	if (inQuery) return [`${url}${query ? '&' : '?'}organization_id=${id}`, init];
	// O id não cabe em number: entra no JSON como texto já montado, sem passar por JSON.parse.
	const body = typeof init.body === 'string' ? init.body : '{}';
	const rest = body.slice(1);
	const merged = `{"organization_id":${id}${rest === '}' ? '' : ','}${rest}`;
	const headers = new Headers(init.headers);
	headers.set('content-type', 'application/json');
	return [url, { ...init, headers, body: merged }];
}
