<script lang="ts">
	import type { Token, Tokens } from 'marked';
	import Highlight from './Highlight.svelte';
	import Mentions from './Mentions.svelte';
	import CodeBlock from './CodeBlock.svelte';
	import { safeUrl, tokenize } from '#lib/markdown.ts';

	let { source }: { source: string } = $props();

	// Além disso o aninhamento vira texto, para não estourar a pilha.
	const maxDepth = 20;
</script>

<!-- Nunca use {@html} aqui: é o escape do Svelte que impede XSS. -->
{#snippet render(tokens: Token[], depth: number)}
	{#each tokens as item, index (index)}
		{const token = $derived(item as Tokens.Generic)}
		{#if depth > maxDepth}{token.raw}
		{:else if token.type === 'paragraph'}<p>{@render render(token.tokens ?? [], depth + 1)}</p>
		{:else if token.type === 'heading'}<svelte:element this={`h${Math.min(token.depth + 2, 6)}`}>
				{@render render(token.tokens ?? [], depth + 1)}
			</svelte:element>
		{:else if token.type === 'strong'}<strong>
				{@render render(token.tokens ?? [], depth + 1)}
			</strong>
		{:else if token.type === 'em'}<em>{@render render(token.tokens ?? [], depth + 1)}</em>
		{:else if token.type === 'del'}<del>{@render render(token.tokens ?? [], depth + 1)}</del>
		{:else if token.type === 'codespan'}<code><Highlight text={token.text} /></code>
		{:else if token.type === 'code'}<CodeBlock code={token.text} lang={token.lang} />
		{:else if token.type === 'br'}<br />
		{:else if token.type === 'hr'}<hr />
		{:else if token.type === 'blockquote'}<blockquote>
				{@render render(token.tokens ?? [], depth + 1)}
			</blockquote>
		{:else if token.type === 'link' || token.type === 'image'}
			<!-- Imagem vira link: carregá-la entregaria o IP de quem lê a um servidor qualquer. -->
			{const url = $derived(safeUrl(token.href))}
			{#if url}<a href={url} target="_blank" rel="noopener noreferrer nofollow ugc">
					<Highlight text={token.text || url} />
				</a>{:else}{token.raw}{/if}
		{:else if token.type === 'list'}
			<svelte:element this={token.ordered ? 'ol' : 'ul'} start={token.ordered ? token.start : null}>
				{#each token.items as entry, position (position)}
					<li>{@render render(entry.tokens, depth + 1)}</li>
				{/each}
			</svelte:element>
		{:else if token.type === 'checkbox'}<input type="checkbox" checked={token.checked} disabled />
		{:else if token.type === 'table'}
			<div class="table">
				<table>
					<thead>
						<tr>
							{#each token.header as cell, column (column)}
								<th>{@render render(cell.tokens, depth + 1)}</th>
							{/each}
						</tr>
					</thead>
					<tbody>
						{#each token.rows as row, line (line)}
							<tr>
								{#each row as cell, column (column)}
									<td>{@render render(cell.tokens, depth + 1)}</td>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else if token.type === 'space' || token.type === 'def'}<!-- nada a mostrar -->
		{:else if token.tokens}{@render render(token.tokens, depth + 1)}
		{:else if token.type === 'html'}{token.raw}
		{:else}<Mentions text={token.text ?? token.raw} />
		{/if}
	{/each}
{/snippet}

<div class="markdown">{@render render(tokenize(source), 0)}</div>

<style>
	.markdown {
		overflow-wrap: anywhere;
	}
	.markdown > :global(:first-child) {
		margin-top: 0;
	}
	.markdown > :global(:last-child) {
		margin-bottom: 0;
	}
	p,
	ul,
	ol,
	blockquote,
	.table {
		margin: 0.6em 0;
	}
	h3,
	h4,
	h5,
	h6 {
		margin: 0.8em 0 0.4em;
		font-size: 1rem;
	}
	h3 {
		font-size: 1.05rem;
	}
	ul,
	ol {
		padding-left: 1.4rem;
	}
	a {
		color: var(--accent-text);
		text-decoration: underline;
	}
	code {
		background: var(--card);
		border-radius: 4px;
		padding: 0.1em 0.3em;
		font-size: 0.9em;
	}
	blockquote {
		border-left: 3px solid var(--line-strong);
		padding-left: 0.75rem;
		color: var(--muted);
		margin-inline: 0;
	}
	hr {
		border: 0;
		border-top: 1px solid var(--line);
	}
	.table {
		overflow-x: auto;
	}
	table {
		border-collapse: collapse;
	}
	th,
	td {
		border: 1px solid var(--line);
		padding: 0.3rem 0.6rem;
	}
	input {
		margin: 0 0.3rem 0 0;
	}
</style>
