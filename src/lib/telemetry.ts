import type { Id, TelemetryTarget } from '@hauzdev/js';
import type { Attachment } from 'svelte/attachments';
import { acting } from './acting.ts';
import { api } from './api.ts';

/*
 * Telemetria de navegação: avisa o que abriu, o que fechou e, a cada 10 segundos,
 * tudo o que continua visível. Quem desliga em Privacidade é respeitado pela API.
 */
type Event = keyof typeof api.telemetry;

const HEARTBEAT = 10_000;
/** Máximo de itens por chamada. */
const LIMIT = 50;

/** O que está na tela; o mesmo alvo pode aparecer em mais de um lugar. */
const visible = new Map<string, { target: TelemetryTarget; count: number }>();
const queue: [Event, TelemetryTarget][] = [];
let timer: ReturnType<typeof setTimeout> | undefined;
let beat: ReturnType<typeof setInterval> | undefined;

function send(event: Event, items: TelemetryTarget[]) {
	// Nada é registrado agindo como organização.
	if (acting()) return;
	for (let start = 0; start < items.length; start += LIMIT) {
		// Sem aviso na tela: a telemetria não pode atrapalhar o uso.
		void api.telemetry[event](items.slice(start, start + LIMIT)).catch(() => {});
	}
}

// Junta aberturas e fechamentos próximos num pedido só, sem trocar a ordem.
function flush() {
	clearTimeout(timer);
	timer = undefined;
	while (queue.length) {
		const [[event]] = queue as [[Event, TelemetryTarget]];
		const end = queue.findIndex(([other]) => other !== event);
		send(
			event,
			queue.splice(0, end < 0 ? queue.length : end).map(([, target]) => target)
		);
	}
}

function emit(event: Event, target: TelemetryTarget) {
	queue.push([event, target]);
	timer ??= setTimeout(flush, 500);
}

function startBeat() {
	clearInterval(beat);
	beat = setInterval(
		() =>
			send(
				'heartbeat',
				[...visible.values()].map((item) => item.target)
			),
		HEARTBEAT
	);
}

// Aba em segundo plano não está sendo vista: fecha tudo e reabre na volta.
function onVisibility() {
	for (const { target } of visible.values()) emit(document.hidden ? 'close' : 'open', target);
	flush();
	if (document.hidden) clearInterval(beat);
	else startBeat();
}

if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisibility);

/**
 * Conta o alvo como aberto até a função devolvida ser chamada.
 * Numa tela: `$effect(() => track({ type: 'profile', name }))`.
 */
export function track(target: TelemetryTarget) {
	const key = `${target.type}:${'name' in target ? target.name : target.target_id}`;
	let item = visible.get(key);
	if (item) item.count++;
	else {
		item = { target, count: 1 };
		visible.set(key, item);
		if (!document.hidden) {
			emit('open', target);
			if (visible.size === 1) startBeat();
		}
	}
	return () => {
		if (--item.count) return;
		visible.delete(key);
		if (!visible.size) clearInterval(beat);
		if (!document.hidden) emit('close', target);
	};
}

/**
 * Conta a postagem enquanto ela está no meio da tela, depois de 1 segundo.
 * Vai no próprio cartão: `{@attach trackPost(post.id)}`.
 */
export const trackPost =
	(id: Id): Attachment =>
	(node) => {
		let waiting: ReturnType<typeof setTimeout> | undefined;
		let close: (() => void) | undefined;
		const leave = () => {
			clearTimeout(waiting);
			close?.();
			close = undefined;
		};
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry?.isIntersecting) return leave();
				clearTimeout(waiting);
				if (!close)
					waiting = setTimeout(() => (close = track({ type: 'post', target_id: id })), 1000);
			},
			// A mesma faixa central do histórico (seen.ts).
			{ rootMargin: '-20% 0px' }
		);
		observer.observe(node);
		return () => {
			observer.disconnect();
			leave();
		};
	};
