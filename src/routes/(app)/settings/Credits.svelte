<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';

	// Os textos vêm dos próprios pacotes, para acompanhar as atualizações. São grandes: só baixam aqui.
	const credits = [
		{
			name: 'Twemoji',
			url: 'https://github.com/jdecked/twemoji',
			license: 'CC BY 4.0 · SIL OFL 1.1',
			note: () => m.credits_twemoji(),
			texts: [() => import('../../../../node_modules/twemoji-colr-font/LICENSE?raw')]
		},
		{
			name: 'Inter',
			url: 'https://github.com/rsms/inter',
			license: 'SIL OFL 1.1',
			texts: [() => import('../../../../node_modules/@fontsource-variable/inter/LICENSE?raw')]
		},
		{
			name: 'Lucide',
			url: 'https://lucide.dev',
			license: 'ISC · MIT',
			texts: [() => import('../../../../node_modules/@lucide/svelte/LICENSE?raw')]
		},
		{
			name: 'Monaco Editor',
			url: 'https://github.com/microsoft/monaco-editor',
			license: 'MIT',
			texts: [
				() => import('../../../../node_modules/monaco-editor/LICENSE?raw'),
				() => import('../../../../node_modules/monaco-editor/ThirdPartyNotices.txt?raw')
			]
		},
		{
			name: '@vscode/diff',
			url: 'https://github.com/microsoft/vscode-diff',
			license: 'MIT',
			texts: [() => import('../../../../node_modules/@vscode/diff/LICENSE?raw')]
		},
		{
			name: 'DOMPurify',
			url: 'https://github.com/cure53/DOMPurify',
			license: 'Apache 2.0 · MPL 2.0',
			texts: [() => import('../../../../node_modules/dompurify/LICENSE?raw')]
		},
		{
			name: 'Marked',
			url: 'https://marked.js.org',
			license: 'MIT',
			texts: [() => import('../../../../node_modules/marked/LICENSE?raw')]
		},
		{
			name: 'gemoji',
			url: 'https://github.com/wooorm/gemoji',
			license: 'MIT',
			texts: [() => import('../../../../node_modules/gemoji/license?raw')]
		},
		{
			name: 'Svelte',
			url: 'https://svelte.dev',
			license: 'MIT',
			texts: [() => import('../../../../node_modules/svelte/LICENSE.md?raw')]
		},
		{
			name: 'SvelteKit',
			url: 'https://svelte.dev/docs/kit',
			license: 'MIT',
			texts: [() => import('../../../../node_modules/@sveltejs/kit/LICENSE?raw')]
		},
		{
			name: 'devalue',
			url: 'https://github.com/sveltejs/devalue',
			license: 'MIT',
			texts: [() => import('../../../../node_modules/devalue/LICENSE?raw')]
		},
		{
			name: 'esm-env',
			url: 'https://github.com/benmccann/esm-env',
			license: 'MIT',
			texts: [() => import('../../../../node_modules/esm-env/LICENSE?raw')]
		},
		{
			name: 'Paraglide JS',
			url: 'https://inlang.com/m/gerre34r/library-inlang-paraglideJs',
			license: 'MIT',
			texts: [() => import('../../../../node_modules/@inlang/paraglide-js/LICENSE?raw')]
		}
	];

	const load = (texts: (typeof credits)[number]['texts']) =>
		Promise.all(texts.map(async (text) => (await text()).default));
</script>

{#each credits as credit (credit.name)}
	<section class="s-section">
		<h2><a href={credit.url} target="_blank" rel="noreferrer">{credit.name}</a></h2>
		<p class="s-desc">{credit.license}</p>
		{#if credit.note}<p>{credit.note()}</p>{/if}
		{#await load(credit.texts)}
			<p class="muted">…</p>
		{:then texts}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<pre tabindex="0">{texts.join('\n\n')}</pre>
		{:catch}
			<p class="muted">{credit.url}</p>
		{/await}
	</section>
{/each}

<style>
	pre {
		max-height: 16rem;
		overflow: auto;
		margin: 0;
		padding: 0.75rem;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		font-size: 0.75rem;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
</style>
