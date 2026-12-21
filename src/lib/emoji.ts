import type { Attachment } from 'svelte/attachments';

// A lista só é baixada quando alguém abre um campo de escrita.
let names: Record<string, string> | undefined;
let loading: Promise<void> | undefined;

export const loadEmoji = () =>
	(loading ??= import('gemoji').then(
		(gemoji) => void (names = gemoji.nameToEmoji),
		() => void (loading = undefined)
	));

/** O `:nome:` que termina o texto e o emoji que o substitui. Dentro de `código` fica como está. */
export function shortcodeAt(before: string): { length: number; emoji: string } | undefined {
	const found = /:([a-z0-9_+-]+):$/i.exec(before);
	if (!found || before.split('`').length % 2 === 0) return;
	const name = found[1].toLowerCase();
	const emoji = names && Object.hasOwn(names, name) ? names[name] : undefined;
	return emoji ? { length: found[0].length, emoji } : undefined;
}

/** Troca `:nome:` pelo emoji num `<input>` ou `<textarea>`. */
export const emojiInput: Attachment<HTMLInputElement | HTMLTextAreaElement> = (node) => {
	void loadEmoji();
	const replace = (event: Event) => {
		// O evento disparado abaixo não é um InputEvent e não volta a trocar.
		if (!(event instanceof InputEvent) || !event.inputType.startsWith('insert')) return;
		const end = node.selectionEnd ?? 0;
		const found = shortcodeAt(node.value.slice(0, end));
		if (!found) return;
		node.setRangeText(found.emoji, end - found.length, end, 'end');
		// Avisa o `bind:value`.
		node.dispatchEvent(new Event('input', { bubbles: true }));
	};
	node.addEventListener('input', replace);
	return () => node.removeEventListener('input', replace);
};
