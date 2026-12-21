/*
 * O proxy da API usa fetch, que não repassa WebSocket, e o adapter-bun não deixa registrar um.
 * Este servidor abre o socket com o backend (com o cookie da conta ativa) e o entrega ao
 * navegador como Server-Sent Events.
 */

/** Abaixo dos 10s em que o Bun derruba conexões paradas. */
const HEARTBEAT_MS = 5000;
/** O código com que o backend encerra quando o login deixa de valer. */
const UNAUTHORIZED = 4001;

export function socketStream(url: URL, headers: Record<string, string>): Response {
	const probe = new URL(url);
	url.protocol = url.protocol.replace('http', 'ws');
	// Node e Bun aceitam cabeçalhos aqui; o tipo do DOM não declara.
	const Socket = WebSocket as unknown as new (
		url: URL,
		options: { headers: Record<string, string> }
	) => WebSocket;

	const encoder = new TextEncoder();
	let stop = () => {};

	const body = new ReadableStream<Uint8Array>({
		start(controller) {
			const socket = new Socket(url, { headers });
			const write = (text: string) => controller.enqueue(encoder.encode(text));
			const heartbeat = setInterval(() => write(':\n\n'), HEARTBEAT_MS);
			let done = false;
			let opened = false;

			stop = () => {
				done = true;
				clearInterval(heartbeat);
				socket.close();
			};
			const end = (code: number) => {
				if (done) return;
				write(`event: closed\ndata: ${code}\n\n`);
				stop();
				controller.close();
			};

			/*
			 * Um WebSocket recusado não diz o status. Sem perguntar por HTTP, uma sessão encerrada
			 * pareceria queda de rede e o navegador reconectaria para sempre.
			 */
			let failing = false;
			const fail = async () => {
				if (opened) return end(1006);
				if (failing) return;
				failing = true;
				const status = await fetch(probe, { headers }).then(
					(response) => response.status,
					() => 0
				);
				end(status === 401 || status === 403 ? UNAUTHORIZED : 1006);
			};

			write(':\n\n');
			socket.onopen = () => (opened = true);
			socket.onmessage = (event) => {
				// O JSON vem em uma linha, com uma quebra no fim.
				if (!done) write(`data: ${String(event.data).trim()}\n\n`);
			};
			socket.onclose = (event) => (opened ? end(event.code) : void fail());
			socket.onerror = () => void fail();
		},
		cancel: () => stop()
	});

	return new Response(body, {
		headers: {
			'content-type': 'text/event-stream',
			'cache-control': 'no-store',
			'x-accel-buffering': 'no'
		}
	});
}
