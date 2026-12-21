<script lang="ts">
	import { savebar, saveAll, resetAll } from '#lib/savebar.svelte.ts';
	import { m } from '#lib/paraglide/messages.js';

	const entries = $derived(Object.values(savebar.entries));
	const single = $derived(entries.length === 1 ? entries[0] : undefined);
	const busy = $derived(entries.some((entry) => entry.busy));
	const blocked = $derived(entries.every((entry) => entry.blocked));
	const error = $derived(entries.find((entry) => entry.error)?.error);

	let bar = $state<HTMLElement>();
	// Cada tentativa de sair com algo pendente faz a barra tremer de novo.
	$effect(() => {
		if (!savebar.shake || !bar) return;
		bar.classList.remove('shake');
		void bar.offsetWidth;
		bar.classList.add('shake');
	});
</script>

{#if entries.length}
	<div class="savebar" role="group" aria-label={m.unsaved()} bind:this={bar}>
		<span class="text" role="status">{single?.text ?? m.unsaved()}</span>
		{#if error}<span class="error" role="alert">{error}</span>{/if}
		<span class="actions">
			<button type="button" class="ghost" disabled={busy} onclick={resetAll}>
				{single?.resetLabel ?? m.reset()}
			</button>
			<button type="button" class="primary" disabled={busy || blocked} onclick={saveAll}>
				{single?.saveLabel ?? m.save()}
			</button>
		</span>
	</div>
{/if}

<style>
	.savebar {
		position: fixed;
		left: 50%;
		bottom: calc(1.25rem + env(safe-area-inset-bottom));
		transform: translateX(-50%);
		z-index: 60;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1rem;
		width: min(42rem, calc(100vw - 2rem));
		padding: 0.55rem 0.6rem 0.55rem 1rem;
		background: var(--surface);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow-pop);
		animation: rise 0.2s ease-out;
	}
	.text {
		flex: 1;
		min-width: 10rem;
		font-weight: 500;
	}
	.error {
		font-size: 0.85rem;
	}
	.actions {
		display: flex;
		gap: 0.5rem;
		margin-left: auto;
	}
	.savebar:global(.shake) {
		border-color: var(--danger);
		animation: shake 0.4s;
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translate(-50%, 0.75rem);
		}
	}
	@keyframes shake {
		0%,
		100% {
			transform: translateX(-50%);
		}
		20%,
		60% {
			transform: translateX(calc(-50% - 6px));
		}
		40%,
		80% {
			transform: translateX(calc(-50% + 6px));
		}
	}
</style>
