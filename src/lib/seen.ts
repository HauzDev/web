import type { Id } from '@hauzdev/js';
import { api } from '#lib/api.ts';

const pending = new Set<Id>();
let timer: ReturnType<typeof setTimeout> | undefined;

// Junta as postagens vistas em poucos pedidos.
export function flushSeen() {
	clearTimeout(timer);
	timer = undefined;
	if (!pending.size) return;
	const ids = [...pending];
	pending.clear();
	// Sem aviso na tela: o histórico não pode atrapalhar a leitura.
	void api.posts.seenMany(ids).catch(() => {});
}

/**
 * Registra a postagem no histórico depois de 1 segundo no meio da tela.
 * Vai no próprio cartão: `{@attach trackSeen(post.id)}`.
 */
export const trackSeen = (id: Id) => (node: HTMLElement) => {
	let waiting: ReturnType<typeof setTimeout> | undefined;
	const observer = new IntersectionObserver(
		([entry]) => {
			clearTimeout(waiting);
			if (!entry?.isIntersecting) return;
			waiting = setTimeout(() => {
				// Aba em segundo plano não conta como visto.
				if (document.hidden) return;
				pending.add(id);
				timer ??= setTimeout(flushSeen, 2000);
				observer.disconnect();
			}, 1000);
		},
		// Só a faixa central conta, para cartões de qualquer altura.
		{ rootMargin: '-20% 0px' }
	);
	observer.observe(node);
	// Voltar para a aba refaz a contagem do que está na tela.
	const resume = () => {
		if (document.hidden) return flushSeen();
		observer.unobserve(node);
		observer.observe(node);
	};
	document.addEventListener('visibilitychange', resume);
	return () => {
		clearTimeout(waiting);
		observer.disconnect();
		document.removeEventListener('visibilitychange', resume);
	};
};
