import {
	connectNotifications,
	type NotificationSocketHandlers,
	type SocketLike
} from '@hauzdev/js';

/** Muda a cada aviso do servidor, para as telas abertas recarregarem. */
export const live = $state({ version: 0 });

/** O "socket" da lib sobre o stream do nosso servidor; a reconexão continua sendo da lib. */
function streamSocket(url: string): SocketLike {
	const source = new EventSource(url.replace(/^ws/, 'http'));
	const socket: SocketLike = { onmessage: null, onclose: null, close: () => source.close() };
	const end = (code: number) => {
		source.close();
		socket.onclose?.({ code });
	};
	source.onmessage = (event) => socket.onmessage?.(event);
	source.addEventListener('closed', (event) => end(Number(event.data)));
	source.onerror = () => end(1006);
	return socket;
}

export type CommunityChange = 'community' | 'channels' | 'roles' | 'members' | 'presence';

/**
 * Avisa o que mudou numa comunidade, juntando os avisos de cada segundo. Depois de uma
 * reconexão vem tudo, para pegar o que passou. Devolve a função que fecha a conexão.
 */
export function subscribeCommunity(
	name: string,
	organizationId: string | undefined,
	onChange: (kinds: Set<CommunityChange>) => void,
	onDenied: () => void
) {
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- fila interna: nada na tela lê
	const pending = new Set<CommunityChange>();
	let timer: ReturnType<typeof setTimeout> | undefined;
	let connected = false;
	const queue = (...kinds: CommunityChange[]) => {
		for (const kind of kinds) pending.add(kind);
		timer ??= setTimeout(() => {
			timer = undefined;
			// eslint-disable-next-line svelte/prefer-svelte-reactivity -- cópia entregue ao chamador
			const kinds = new Set(pending);
			pending.clear();
			onChange(kinds);
		}, 1000);
	};
	const query = organizationId ? `?organization_id=${organizationId}` : '';
	// A reconexão da lib serve a qualquer socket; só o formato das mensagens é outro.
	const close = connectNotifications(
		`/api/v1/communities/${encodeURIComponent(name)}/ws${query}`,
		{
			onMessage(message) {
				const { type, kind } = message as unknown as { type: string; kind?: CommunityChange };
				if (type === 'changed' && kind) queue(kind);
				else if (type === 'ready') {
					if (connected) queue('community', 'presence');
					connected = true;
				}
			},
			onUnauthorized: onDenied
		},
		streamSocket
	);
	return () => {
		clearTimeout(timer);
		close();
	};
}

/** Devolve a função que fecha a conexão. */
export function subscribeNotifications(
	handlers: NotificationSocketHandlers,
	organizationId?: string
) {
	const query = organizationId ? `?organization_id=${organizationId}` : '';
	return connectNotifications(`/api/v1/user/me/notifications/ws${query}`, handlers, streamSocket);
}
