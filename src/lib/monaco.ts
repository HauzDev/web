// Só o editor e os realces de sintaxe: blocos de leitura não precisam dos serviços de linguagem.
import * as monaco from 'monaco-editor/editor';
import 'monaco-editor/basic-languages/monaco.contribution';
import 'monaco-editor/features/placeholderText/register';
import EditorWorker from 'monaco-editor/editor/editor.worker?worker';

self.MonacoEnvironment = { getWorker: () => new EditorWorker() };

// O Monaco só aceita cores em hexadecimal completo; o minificador pode encurtá-las.
function color(name: string) {
	const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
	return value.replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3');
}

function applyTheme() {
	const scheme = getComputedStyle(document.documentElement).colorScheme;
	monaco.editor.defineTheme('hauz', {
		base: scheme === 'light' ? 'vs' : 'vs-dark',
		inherit: true,
		// No markdown, `keyword` são os títulos e os marcadores de lista.
		rules: [{ token: 'keyword.md', foreground: color('--text').slice(1) }],
		colors: { 'editor.background': color('--card') }
	});
	monaco.editor.setTheme('hauz');
}

applyTheme();
window.addEventListener('themechange', applyTheme);

// Não há definição própria para JSON; o realce de JavaScript serve.
const aliases: Record<string, string> = { json: 'javascript', jsonc: 'javascript', svelte: 'html' };

/** Identificador do Monaco para o nome escrito depois das crases. */
export function language(name: string): string {
	const wanted = name.trim().split(/\s+/)[0].toLowerCase();
	const found = monaco.languages
		.getLanguages()
		.find(
			(item) =>
				item.id === wanted ||
				item.extensions?.includes(`.${wanted}`) ||
				item.aliases?.some((alias) => alias.toLowerCase() === wanted)
		);
	return found?.id ?? aliases[wanted] ?? 'plaintext';
}

export { monaco };
