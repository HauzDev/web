import type { RequestEvent } from '@sveltejs/kit';
import { socketStream } from './socket-stream.ts';

/*
 * Repassa /api/* para o backend, guardando os cookies de cada conta separados.
 * A conta 0 usa os nomes originais; a conta N usa o prefixo "hzN.".
 */
const TARGET = process.env.API_PROXY_TARGET ?? 'http://localhost:8080';
const PREFIX = /^hz(\d+)\./;
const SLOT_COOKIE = 'hauz_account';
/** Os WebSockets da API, entregues ao navegador como Server-Sent Events. */
const SOCKETS = /^\/api\/v1\/(user\/me\/notifications|communities\/[^/]+)\/ws$/;

function split(header: string) {
	return header
		.split(';')
		.map((part) => part.trim())
		.filter(Boolean)
		.map((pair) => ({ pair, name: pair.split('=')[0] ?? '' }));
}

function slotOf(request: Request) {
	const cookie = split(request.headers.get('cookie') ?? '').find((c) => c.name === SLOT_COOKIE);
	const value = request.headers.get('x-hauz-account') ?? cookie?.pair.split('=')[1];
	return /^\d$/.test(value ?? '') ? Number(value) : 0;
}

function cookiesFor(request: Request, slot: number) {
	return split(request.headers.get('cookie') ?? '')
		.filter((c) => c.name !== SLOT_COOKIE)
		.filter((c) => Number(PREFIX.exec(c.name)?.[1] ?? 0) === slot)
		.map((c) => c.pair.replace(PREFIX, ''))
		.join('; ');
}

/** Sair de uma conta neste navegador: apaga os cookies dela. */
function forget(request: Request, slot: number) {
	const headers = new Headers();
	for (const { name } of split(request.headers.get('cookie') ?? '')) {
		if (name === SLOT_COOKIE || Number(PREFIX.exec(name)?.[1] ?? 0) !== slot) continue;
		for (const path of ['/', '/api', '/api/v1'])
			headers.append('set-cookie', `${name}=; Path=${path}; Max-Age=0; Secure`);
	}
	return new Response(null, { status: 204, headers });
}

export async function proxyApi(event: RequestEvent) {
	const { request, url } = event;
	const removal = /^\/api\/_account\/(\d)$/.exec(url.pathname);
	if (removal && request.method === 'DELETE') {
		// Só o próprio app: um cabeçalho próprio impede que outro site dispare a saída.
		if (request.headers.get('x-hauz-account') === null) return new Response(null, { status: 403 });
		return forget(request, Number(removal[1]));
	}

	const slot = slotOf(request);
	const headers = new Headers(request.headers);
	for (const name of [
		'host',
		'connection',
		'content-length',
		'accept-encoding',
		'x-hauz-account',
		'x-hauz-front'
	])
		headers.delete(name);
	headers.set('cookie', cookiesFor(request, slot));
	headers.set('x-forwarded-for', event.getClientAddress());

	if (request.method === 'GET' && SOCKETS.test(url.pathname)) {
		return socketStream(new URL(url.pathname + url.search, TARGET), {
			cookie: headers.get('cookie') ?? '',
			'x-forwarded-for': event.getClientAddress()
		});
	}

	let body: ArrayBuffer | string | null = null;
	if (!['GET', 'HEAD'].includes(request.method)) {
		body = await request.arrayBuffer();
		// A lib omite o corpo sem campos (ex.: unlike), mas a API exige um JSON nessas rotas.
		if (!body.byteLength) {
			body = '{}';
			headers.set('content-type', 'application/json');
		}
	}

	let response: Response;
	try {
		response = await fetch(new URL(url.pathname + url.search, TARGET), {
			method: request.method,
			headers,
			body,
			redirect: 'manual',
			signal: request.signal
		});
	} catch {
		return new Response(null, { status: 502 });
	}

	const out = new Headers(response.headers);
	// Nos arquivos, o tamanho é mantido: o player de vídeo depende dele para pedir trechos.
	if (!url.pathname.startsWith('/api/media/') || out.has('content-encoding'))
		out.delete('content-length');
	for (const name of ['content-encoding', 'transfer-encoding', 'set-cookie']) out.delete(name);
	for (const cookie of response.headers.getSetCookie())
		out.append('set-cookie', slot ? `hz${slot}.${cookie}` : cookie);
	return new Response(response.body, { status: response.status, headers: out });
}
