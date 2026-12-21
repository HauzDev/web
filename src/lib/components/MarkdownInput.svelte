<script lang="ts">
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { editor as Editor } from 'monaco-editor/editor';
	import { emojiInput, loadEmoji, shortcodeAt } from '#lib/emoji.ts';

	let {
		value = $bindable(''),
		label,
		placeholder = ''
	}: { value?: string; label: string; placeholder?: string } = $props();

	let editor = $state.raw<Editor.IStandaloneCodeEditor>();

	const minHeight = 120;
	const maxHeight = 420;
	const fontSize = 14;
	// Tamanho de `#`, `##` e `###`; do quarto nível em diante só muda o peso.
	const headings = [26, 21, 17];

	/** Aumenta os títulos e apaga um pouco as marcas. Dentro de ``` nada é título. */
	function decorate(model: Editor.ITextModel): Editor.IModelDeltaDecoration[] {
		const found: Editor.IModelDeltaDecoration[] = [];
		let fence = '';
		// Código fica como foi escrito, sem Twemoji.
		const plain = (line: number, text: string) =>
			found.push({
				range: {
					startLineNumber: line,
					startColumn: 1,
					endLineNumber: line,
					endColumn: text.length + 1
				},
				options: { inlineClassName: 'md-code' }
			});
		model.getLinesContent().forEach((text, index) => {
			const line = index + 1;
			const marks = /^ {0,3}(`{3,}|~{3,})/.exec(text)?.[1];
			if (fence) {
				// Fecha com o mesmo caractere, em quantidade igual ou maior, e nada depois.
				if (marks?.startsWith(fence) && text.trim() === marks) fence = '';
				else plain(line, text);
				return;
			}
			if (marks) {
				fence = marks;
				return;
			}
			const heading = /^( {0,3})(#{1,6})(?=\s|$)/.exec(text);
			if (!heading) return;
			const [all, indent, hashes] = heading;
			const size = headings[hashes.length - 1] ?? fontSize;
			found.push(
				{
					range: {
						startLineNumber: line,
						startColumn: 1,
						endLineNumber: line,
						endColumn: text.length + 1
					},
					options: {
						fontSize: `${size}px`,
						lineHeight: size / fontSize,
						fontWeight: 'bold'
					}
				},
				{
					range: {
						startLineNumber: line,
						startColumn: indent.length + 1,
						endLineNumber: line,
						endColumn: all.length + 1
					},
					options: { inlineClassName: 'md-mark' }
				}
			);
		});
		return found;
	}

	const mount: Attachment<HTMLElement> = (node) => {
		let instance: Editor.IStandaloneCodeEditor | undefined;
		let gone = false;

		async function create() {
			const { monaco } = await import('#lib/monaco.ts');
			if (gone) return;
			const focused = node.parentElement?.contains(document.activeElement);
			const created = monaco.editor.create(node, {
				value: untrack(() => value),
				language: 'markdown',
				theme: 'hauz',
				ariaLabel: untrack(() => label),
				placeholder: untrack(() => placeholder),
				fontSize,
				fontFamily: `'Twemoji', ${getComputedStyle(node).getPropertyValue('--font-code')}`,
				allowVariableFonts: true,
				allowVariableLineHeights: true,
				wordWrap: 'on',
				wrappingStrategy: 'advanced',
				// Tab sai do campo, como num textarea.
				tabFocusMode: true,
				automaticLayout: true,
				lineNumbers: 'off',
				glyphMargin: false,
				folding: false,
				lineDecorationsWidth: 12,
				minimap: { enabled: false },
				scrollBeyondLastLine: false,
				scrollbar: { alwaysConsumeMouseWheel: false },
				renderLineHighlight: 'none',
				overviewRulerLanes: 0,
				contextmenu: false,
				quickSuggestions: false,
				suggestOnTriggerCharacters: false,
				wordBasedSuggestions: 'off',
				occurrencesHighlight: 'off',
				stickyScroll: { enabled: false },
				padding: { top: 10, bottom: 10 }
			});
			instance = created;
			const model = created.getModel()!;
			const decorations = created.createDecorationsCollection(decorate(model));
			const resize = () => {
				const height = Math.max(created.getContentHeight(), minHeight);
				node.style.height = `${Math.min(height, maxHeight)}px`;
			};
			void loadEmoji();
			// Troca `:nome:` pelo emoji assim que o segundo `:` é digitado.
			const replaceShortcode = () => {
				const position = created.getPosition();
				if (gone || !position) return;
				const lines = model.getLinesContent().slice(0, position.lineNumber - 1);
				// Dentro de um bloco ``` nada é trocado.
				if (lines.filter((line) => /^ {0,3}(```|~~~)/.test(line)).length % 2) return;
				const { lineNumber, column } = position;
				const found = shortcodeAt(model.getLineContent(lineNumber).slice(0, column - 1));
				if (!found) return;
				// Separado da digitação: desfazer volta ao `:nome:`.
				created.pushUndoStop();
				created.executeEdits('emoji', [
					{
						range: {
							startLineNumber: lineNumber,
							startColumn: column - found.length,
							endLineNumber: lineNumber,
							endColumn: column
						},
						text: found.emoji,
						forceMoveMarkers: true
					}
				]);
			};
			created.onDidChangeModelContent((event) => {
				// Só o que foi digitado: desfazer e refazer não trocam de novo.
				if (!event.isUndoing && !event.isRedoing && event.changes[0]?.text === ':')
					// O cursor só anda depois deste evento.
					queueMicrotask(replaceShortcode);
				decorations.set(decorate(model));
				value = created.getValue();
			});
			created.onDidContentSizeChange(resize);
			resize();
			editor = created;
			if (focused) {
				created.focus();
				created.setPosition(model.getFullModelRange().getEndPosition());
			}
		}

		// Se falhar, o textarea continua valendo.
		create().catch(console.error);

		return () => {
			gone = true;
			instance?.getModel()?.dispose();
			instance?.dispose();
			editor = undefined;
		};
	};

	// Mudança feita de fora do editor.
	$effect(() => {
		if (editor && editor.getValue() !== value) editor.setValue(value);
	});
</script>

<div class="input">
	{#if !editor}<textarea {@attach emojiInput} rows="5" bind:value aria-label={label} {placeholder}
		></textarea>{/if}
	<div class={['editor', editor && 'ready']} {@attach mount}></div>
</div>

<style>
	.input {
		position: relative;
		min-width: 0;
	}
	textarea {
		width: 100%;
	}
	/* Montado fora da vista para o Monaco já medir a largura certa. */
	.editor {
		position: absolute;
		inset-inline: 0;
		top: 0;
		visibility: hidden;
	}
	.editor.ready {
		position: static;
		visibility: visible;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--card);
		overflow: hidden;
		box-sizing: content-box;
	}
	.editor.ready:focus-within {
		box-shadow: var(--ring);
	}
	.editor :global(.md-code) {
		font-family: var(--font-code);
	}
	.editor :global(.md-mark) {
		opacity: 0.4;
	}
</style>
