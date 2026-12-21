import type { Attachment } from 'svelte/attachments';

/** Quem já rola para o lado (código, abas, imagens) fica com o gesto. */
export function scrollsSideways(element: Element | null) {
	for (; element && element !== document.body; element = element.parentElement) {
		if (element.matches('input, textarea, select, dialog, [contenteditable], .monaco-editor'))
			return true;
		if (
			element.scrollWidth > element.clientWidth + 1 &&
			/auto|scroll/.test(getComputedStyle(element).overflowX)
		)
			return true;
	}
	return false;
}

/** Quem rola na vertical (bloco de código, listas internas) fica com o gesto. */
export function scrollsVertically(element: Element | null, root: Element) {
	for (; element && element !== root; element = element.parentElement) {
		if (element.matches('textarea, .monaco-editor')) return true;
		if (
			element.scrollHeight > element.clientHeight + 1 &&
			/auto|scroll/.test(getComputedStyle(element).overflowY)
		)
			return true;
	}
	return false;
}

/** Só funções: ler estado ao montar o gesto o recriaria no meio do toque. */
export interface Gestures {
	/** Segurou e soltou sem mover. */
	hold: (element: HTMLElement, x: number, y: number) => void;
	/** Segurou e moveu. `over` recebe o `data-drop` sob o dedo. */
	drag?: {
		enabled: () => boolean;
		over: (target: string | undefined) => void;
		drop: (target: string | undefined) => void;
	};
	/** Arrastou para o lado sem segurar. */
	swipe?: {
		enabled: () => boolean;
		run: (element: HTMLElement) => void;
	};
}

const HOLD = 450;
const SLOP = 10;
const EDGE = 56;

function scroller(element: HTMLElement) {
	for (let node = element.parentElement; node; node = node.parentElement)
		if (
			node.scrollHeight > node.clientHeight &&
			/auto|scroll/.test(getComputedStyle(node).overflowY)
		)
			return node;
}

/** Gestos de toque de um item de lista; o mouse continua com o arrastar do navegador. */
export function touchable(gestures: Gestures): Attachment<HTMLElement> {
	return (node) => {
		let timer: ReturnType<typeof setTimeout> | undefined;
		let frame = 0;
		let mode: 'idle' | 'pending' | 'held' | 'drag' | 'swipe' | 'off' = 'idle';
		let start = { x: 0, y: 0 };
		let last = { x: 0, y: 0 };
		let list: HTMLElement | undefined;
		let listStart = 0;
		let target: string | undefined;

		const under = () =>
			document.elementFromPoint(last.x, last.y)?.closest<HTMLElement>('[data-drop]')?.dataset.drop;

		function follow() {
			const scrolled = (list?.scrollTop ?? 0) - listStart;
			node.style.translate = `0 ${last.y - start.y + scrolled}px`;
			target = under();
			gestures.drag?.over(target);
		}

		/** Perto da borda, a lista rola junto. */
		function autoScroll() {
			if (mode !== 'drag') return;
			if (list) {
				const box = list.getBoundingClientRect();
				const step = last.y < box.top + EDGE ? -8 : last.y > box.bottom - EDGE ? 8 : 0;
				const before = list.scrollTop;
				list.scrollTop += step;
				if (list.scrollTop !== before) follow();
			}
			frame = requestAnimationFrame(autoScroll);
		}

		function reset() {
			clearTimeout(timer);
			cancelAnimationFrame(frame);
			if (mode === 'drag') gestures.drag?.over(undefined);
			mode = 'idle';
			delete node.dataset.lifted;
			node.style.translate = '';
			node.style.pointerEvents = '';
		}

		function touchstart(event: TouchEvent) {
			reset();
			const touch = event.touches[0];
			if (event.touches.length !== 1 || !touch) return;
			mode = 'pending';
			start = last = { x: touch.clientX, y: touch.clientY };
			timer = setTimeout(() => {
				mode = 'held';
				node.dataset.lifted = '';
				navigator.vibrate?.(15);
			}, HOLD);
		}

		function touchmove(event: TouchEvent) {
			const touch = event.touches[0];
			if (!touch || mode === 'idle' || mode === 'off') return;
			last = { x: touch.clientX, y: touch.clientY };
			const dx = last.x - start.x;
			const dy = last.y - start.y;
			const moved = Math.hypot(dx, dy) >= SLOP;
			if (mode === 'pending') {
				if (!moved) return;
				clearTimeout(timer);
				mode = gestures.swipe?.enabled() && Math.abs(dx) > Math.abs(dy) * 1.5 ? 'swipe' : 'off';
				if (mode === 'off') return;
			}
			// O gesto é deste item: nem rola a lista nem arrasta a gaveta.
			if (event.cancelable) event.preventDefault();
			event.stopPropagation();
			if (mode === 'swipe') {
				node.style.translate = `${Math.max(-72, Math.min(72, dx))}px 0`;
				return;
			}
			if (mode === 'held') {
				if (!moved || !gestures.drag?.enabled()) return;
				mode = 'drag';
				node.style.pointerEvents = 'none';
				list = scroller(node);
				listStart = list?.scrollTop ?? 0;
				frame = requestAnimationFrame(autoScroll);
			}
			follow();
		}

		function touchend(event: TouchEvent) {
			const ended = mode;
			const dropped = target;
			const travelled = Math.abs(last.x - start.x);
			const cancelled = event.type === 'touchcancel';
			reset();
			if (ended !== 'held' && ended !== 'drag' && ended !== 'swipe') return;
			// Sem o clique que viria depois do toque.
			if (event.cancelable) event.preventDefault();
			if (cancelled) return;
			if (ended === 'held') gestures.hold(node, start.x, start.y);
			else if (ended === 'drag') gestures.drag?.drop(dropped);
			else if (travelled > 48) gestures.swipe?.run(node);
		}

		/** O Android abre o menu do navegador (e o nosso) no meio do toque longo. */
		function contextmenu(event: Event) {
			if (mode === 'idle') return;
			event.preventDefault();
			event.stopPropagation();
		}

		node.addEventListener('touchstart', touchstart, { passive: true });
		node.addEventListener('touchmove', touchmove, { passive: false });
		node.addEventListener('touchend', touchend);
		node.addEventListener('touchcancel', touchend);
		node.addEventListener('contextmenu', contextmenu);
		return () => {
			reset();
			node.removeEventListener('touchstart', touchstart);
			node.removeEventListener('touchmove', touchmove);
			node.removeEventListener('touchend', touchend);
			node.removeEventListener('touchcancel', touchend);
			node.removeEventListener('contextmenu', contextmenu);
		};
	};
}
