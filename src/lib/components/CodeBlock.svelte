<script lang="ts">
	import type { Attachment } from 'svelte/attachments';

	let { code, lang = '' }: { code: string; lang?: string } = $props();

	let ready = $state(false);

	// Acima disso o bloco passa a rolar.
	const maxHeight = 420;

	const mount: Attachment<HTMLElement> = (node) => {
		const source = code;
		const name = lang;
		let dispose: (() => void) | undefined;
		let gone = false;

		async function create() {
			const { monaco, language } = await import('#lib/monaco.ts');
			if (gone) return;
			const editor = monaco.editor.create(node, {
				value: source,
				language: language(name),
				theme: 'hauz',
				readOnly: true,
				ariaLabel: name || 'code',
				domReadOnly: true,
				tabFocusMode: true,
				automaticLayout: true,
				minimap: { enabled: false },
				scrollBeyondLastLine: false,
				scrollbar: { alwaysConsumeMouseWheel: false },
				lineNumbersMinChars: 3,
				folding: false,
				renderLineHighlight: 'none',
				overviewRulerLanes: 0,
				contextmenu: false,
				stickyScroll: { enabled: false },
				padding: { top: 10, bottom: 10 },
				fontSize: 13
			});
			const resize = () => {
				node.style.height = `${Math.min(editor.getContentHeight(), maxHeight)}px`;
			};
			editor.onDidContentSizeChange(resize);
			resize();
			ready = true;
			dispose = () => {
				editor.getModel()?.dispose();
				editor.dispose();
			};
		}

		// O Monaco só é baixado quando um bloco chega perto da tela.
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				observer.disconnect();
				// Se falhar, o texto simples continua na tela.
				create().catch(console.error);
			},
			{ rootMargin: '200px' }
		);
		observer.observe(node.parentElement!);

		return () => {
			gone = true;
			observer.disconnect();
			dispose?.();
			ready = false;
		};
	};
</script>

<div class="block">
	{#if !ready}<pre><code>{code}</code></pre>{/if}
	<div class="editor" {@attach mount}></div>
</div>

<style>
	.block {
		margin: 0.6em 0;
		border-radius: var(--radius);
		background: var(--card);
		overflow: hidden;
	}
	pre {
		margin: 0;
		padding: 0.7rem 0.85rem;
		max-height: 420px;
		overflow: auto;
		font-size: 13px;
	}
	pre code {
		background: none;
		padding: 0;
	}
	.editor {
		width: 100%;
	}
</style>
