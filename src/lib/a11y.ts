import type { Attachment } from 'svelte/attachments';

const FOCUSABLE =
	'a[href], button:not(:disabled):not([tabindex="-1"]), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)';

/**
 * Menu suspenso: o foco entra ao abrir, as setas percorrem os itens, Esc ou sair com o foco
 * fecham, e o foco volta a quem abriu.
 */
export function popover(close: () => void): Attachment<HTMLElement> {
	return (node) => {
		const opener = document.activeElement as HTMLElement | null;
		node.dataset.popover = '';
		const items = () => [...node.querySelectorAll<HTMLElement>(FOCUSABLE)];
		queueMicrotask(() => items()[0]?.focus());

		const keydown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				// Só o menu fecha, não o diálogo nem a tela em volta.
				event.preventDefault();
				event.stopPropagation();
				close();
				return;
			}
			const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
			if (!step) return;
			const list = items();
			const index = list.indexOf(document.activeElement as HTMLElement);
			event.preventDefault();
			list[(index + step + list.length) % list.length]?.focus();
		};
		const focusout = (event: FocusEvent) => {
			const next = event.relatedTarget as Node | null;
			if (next && next !== opener && !node.contains(next)) close();
		};
		node.addEventListener('keydown', keydown);
		node.addEventListener('focusout', focusout);

		return () => {
			node.removeEventListener('keydown', keydown);
			node.removeEventListener('focusout', focusout);
			const active = document.activeElement;
			if (opener?.isConnected && (active === document.body || node.contains(active)))
				opener.focus();
		};
	};
}

/** Lista de abas: só a selecionada entra na ordem do Tab; setas, Home e End trocam de aba. */
export const tablist: Attachment<HTMLElement> = (node) => {
	const keydown = (event: KeyboardEvent) => {
		const tabs = [...node.querySelectorAll<HTMLElement>('[role="tab"]')];
		const index = tabs.indexOf(event.target as HTMLElement);
		if (index < 0) return;
		const next = {
			ArrowRight: index + 1,
			ArrowLeft: index - 1 + tabs.length,
			Home: 0,
			End: tabs.length - 1
		}[event.key];
		if (next === undefined) return;
		event.preventDefault();
		const tab = tabs[next % tabs.length];
		tab?.focus();
		tab?.click();
	};
	node.addEventListener('keydown', keydown);
	return () => node.removeEventListener('keydown', keydown);
};

/** `<dialog>` modal que devolve o foco a quem o abriu, mesmo quando é só removido da página. */
export const modal: Attachment<HTMLDialogElement> = (node) => {
	const opener = document.activeElement as HTMLElement | null;
	node.showModal();
	return () => {
		queueMicrotask(() => {
			if (opener?.isConnected && document.activeElement === document.body) opener.focus();
		});
	};
};
