import { HauzClient } from '@hauzdev/js';
import { acting, asOrganization } from './acting.ts';

export const api = new HauzClient({
	baseUrl: '/api/v1',
	// A lib só chama fetch(url, init); os demais membros de typeof fetch não são usados.
	fetch: ((input: RequestInfo | URL, init: RequestInit = {}) => {
		// Os fechamentos saem quando a aba está sumindo: o pedido precisa sobreviver a ela.
		if (typeof input === 'string' && input.includes('/telemetry/'))
			init = { ...init, keepalive: true };
		// Lido a cada pedido: a identidade muda sem recarregar o app.
		const organization = acting();
		if (!organization || typeof input !== 'string') return fetch(input, init);
		return fetch(...asOrganization(input, init, organization.id));
	}) as typeof fetch
});
