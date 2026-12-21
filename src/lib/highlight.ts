import { getContext, setContext } from 'svelte';

const KEY = Symbol('highlight');

/** O que o conteúdo abaixo deve destacar (o texto pesquisado). */
export const provideHighlight = (term: () => string) => setContext(KEY, term);
export const useHighlight = () => getContext<(() => string) | undefined>(KEY);

/** Divide o texto nas ocorrências do termo, sem diferenciar maiúsculas: as ímpares são o termo. */
export function splitMatches(text: string, term: string): string[] {
	if (!term) return [text];
	const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	return text.split(new RegExp(`(${escaped})`, 'giu'));
}
