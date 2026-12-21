import { Lexer, type Token } from 'marked';

// O markdown é só separado em tokens: quem monta os elementos é o Svelte, que escapa
// todo texto. Nenhum HTML escrito pela pessoa vira HTML na página.

/** Separa o markdown em tokens; se o analisador falhar, mostra o texto como veio. */
export function tokenize(source: string): Token[] {
	try {
		// `breaks` mantém as quebras de linha simples, como no texto puro.
		return new Lexer({ gfm: true, breaks: true }).lex(source);
	} catch {
		return [{ type: 'text', raw: source, text: source }];
	}
}

const protocols = new Set(['http:', 'https:', 'mailto:']);

/** Endereço seguro para um link, ou `undefined`. Só aceita endereços completos. */
export function safeUrl(value: string): string | undefined {
	try {
		const url = new URL(value);
		return protocols.has(url.protocol) ? url.href : undefined;
	} catch {
		return undefined;
	}
}
