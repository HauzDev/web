<script lang="ts" generics="T">
	import { untrack, type Snippet } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText } from '#lib/text.ts';

	let {
		load,
		children,
		refresh = 0
	}: {
		load: () => Promise<T>;
		children: Snippet<[T, () => Promise<void>]>;
		/** Quando muda, recarrega sem tirar da tela o que já está nela. */
		refresh?: number;
	} = $props();

	let data = $state.raw<{ value: T }>();
	let error = $state('');
	let latest = 0;

	/** Só o pedido mais novo vale: uma resposta atrasada não desfaz o que a tela já mostra. */
	async function reload() {
		const request = ++latest;
		error = '';
		try {
			const value = await load();
			if (request === latest) data = { value };
		} catch (cause) {
			if (request === latest) error = errorText(cause);
		}
	}

	untrack(() => void reload());

	let seen = untrack(() => refresh);
	$effect(() => {
		if (refresh === seen) return;
		seen = refresh;
		untrack(() => void reload());
	});
</script>

{#if error}
	<div class="failed" role="alert">
		<p>{error}</p>
		<button type="button" onclick={reload}>{m.retry()}</button>
	</div>
{/if}
{#if data}
	{@render children(data.value, reload)}
{:else if !error}
	<p role="status" class="loading">{m.loading()}</p>
{/if}

<style>
	.failed {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem 1rem;
		padding: 0.6rem 0.6rem 0.6rem 0.9rem;
		background: var(--danger-soft);
		border: 1px solid color-mix(in srgb, var(--danger) 30%, transparent);
		border-radius: var(--radius);
		color: var(--danger);
		font-size: 0.9rem;
	}
	.failed p {
		margin: 0;
		flex: 1 1 12rem;
	}
	.failed button {
		flex: none;
	}
</style>
