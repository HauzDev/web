<script lang="ts">
	import { modal } from '#lib/a11y.ts';
	import type { Snippet } from 'svelte';
	import X from '@lucide/svelte/icons/x';
	import { m } from '#lib/paraglide/messages.js';

	let {
		onclose,
		title,
		wide = false,
		bare = false,
		photo = false,
		children
	}: {
		onclose: () => void;
		title: string;
		wide?: boolean;
		/** Sem cabeçalho à vista: o conteúdo começa no topo e o botão de fechar flutua sobre ele. */
		bare?: boolean;
		/** O painel é só a imagem, do tamanho que couber na tela. */
		photo?: boolean;
		children: Snippet;
	} = $props();
	const id = $props.id();

	// Clique fora do painel (no fundo) fecha; o `dialog` recebe o clique do fundo como alvo.
	// Cliques nos filhos (como a lista de um `select`, que pode passar do painel) não contam.
	const outside = (event: MouseEvent & { currentTarget: HTMLDialogElement }) => {
		if (event.target !== event.currentTarget) return;
		const box = event.currentTarget.getBoundingClientRect();
		const inside =
			event.clientX >= box.left &&
			event.clientX <= box.right &&
			event.clientY >= box.top &&
			event.clientY <= box.bottom;
		if (!inside) event.currentTarget.close();
	};
</script>

<dialog
	class={['panel stack', wide && 'wide', bare && 'bare', photo && 'photo']}
	aria-labelledby={id}
	onclose={() => onclose()}
	onclick={outside}
	{@attach modal}
>
	<header class="row">
		<h2 class={['grow', bare && 'sr-only']} {id}>{title}</h2>
		<button
			type="button"
			class="ghost"
			aria-label={m.close()}
			title={m.close()}
			onclick={(event) => event.currentTarget.closest('dialog')?.close()}
		>
			<X size={18} />
		</button>
	</header>
	{@render children()}
</dialog>

<style>
	dialog {
		width: min(32rem, calc(100vw - 2rem));
		max-height: calc(100dvh - 2rem);
		overflow-y: auto;
	}
	dialog.wide {
		width: min(40rem, calc(100vw - 2rem));
	}
	dialog.photo {
		width: fit-content;
		max-width: calc(100vw - 2rem);
		padding: 0;
		overflow: hidden;
	}
	.bare header {
		position: absolute;
		top: 0.5rem;
		right: 0.5rem;
		z-index: 1;
	}
	.bare header button {
		background: #0008;
		color: white;
	}
	h2 {
		margin: 0;
		font-size: 1.15rem;
	}
</style>
