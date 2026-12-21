/**
 * Avisos rápidos (toasts) e confirmações dentro da interface, no lugar de `alert` e `confirm`
 * do navegador. O componente Feedback.svelte, no layout raiz, mostra os dois.
 */

export type ToastKind = 'info' | 'success' | 'error';
export type Toast = { id: number; text: string; kind: ToastKind };

export type ConfirmRequest = {
	title: string;
	text?: string;
	action?: string;
	danger?: boolean;
	resolve: (ok: boolean) => void;
};

let next = 0;

export const feedback = $state<{ toasts: Toast[]; confirm?: ConfirmRequest }>({ toasts: [] });

export function toast(text: string, kind: ToastKind = 'info', ms = kind === 'error' ? 6000 : 3500) {
	const id = ++next;
	// Mesma mensagem repetida em sequência: só a mais nova fica.
	feedback.toasts = [
		...feedback.toasts.filter((item) => item.text !== text),
		{ id, text, kind }
	].slice(-4);
	setTimeout(() => dismiss(id), ms);
	return id;
}

export const toastError = (text: string) => toast(text, 'error');
export const toastSuccess = (text: string) => toast(text, 'success');

export function dismiss(id: number) {
	feedback.toasts = feedback.toasts.filter((item) => item.id !== id);
}

/** Pergunta antes de uma ação. Resolve `true` só se a pessoa confirmar. */
export function confirmAction(
	title: string,
	options: { text?: string; action?: string; danger?: boolean } = {}
): Promise<boolean> {
	feedback.confirm?.resolve(false);
	return new Promise((resolve) => {
		feedback.confirm = {
			title,
			danger: true,
			...options,
			resolve: (ok) => {
				feedback.confirm = undefined;
				resolve(ok);
			}
		};
	});
}

/** Copia e avisa que copiou (ou que não deu). */
export async function copyText(text: string, done: string, failed: (cause: unknown) => string) {
	try {
		await navigator.clipboard.writeText(text);
		toastSuccess(done);
		return true;
	} catch (cause) {
		toastError(failed(cause));
		return false;
	}
}
