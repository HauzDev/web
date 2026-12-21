<script lang="ts">
	import { feedback, dismiss } from '#lib/feedback.svelte.ts';
	import { modal } from '#lib/a11y.ts';
	import { m } from '#lib/paraglide/messages.js';
	import X from '@lucide/svelte/icons/x';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import CircleAlert from '@lucide/svelte/icons/circle-alert';
	import Info from '@lucide/svelte/icons/info';
	import TriangleAlert from '@lucide/svelte/icons/triangle-alert';

	const icons = { success: CircleCheck, error: CircleAlert, info: Info };
	const id = $props.id();
</script>

<div class="toasts" aria-live="polite" aria-relevant="additions">
	{#each feedback.toasts as item (item.id)}
		{const Icon = $derived(icons[item.kind])}
		<div class="toast {item.kind}" role={item.kind === 'error' ? 'alert' : 'status'}>
			<Icon size={18} />
			<span>{item.text}</span>
			<button type="button" class="ghost" aria-label={m.close()} onclick={() => dismiss(item.id)}>
				<X size={15} />
			</button>
		</div>
	{/each}
</div>

{#if feedback.confirm}
	{const request = $derived(feedback.confirm)}
	<dialog
		class="panel confirm"
		aria-labelledby="{id}-title"
		aria-describedby={request.text ? `${id}-text` : undefined}
		onclose={() => request.resolve(false)}
		{@attach modal}
	>
		<div class="head">
			{#if request.danger}
				<span class="icon"><TriangleAlert size={20} /></span>
			{/if}
			<div class="stack">
				<h2 id="{id}-title">{request.title}</h2>
				<p id="{id}-text" class="muted">{request.text ?? m.are_you_sure()}</p>
			</div>
		</div>
		<form method="dialog" class="actions">
			<!-- Ação destrutiva: o foco começa em Cancelar, para Enter não apagar sem querer. -->
			<!-- svelte-ignore a11y_autofocus -->
			<button value="cancel" autofocus={request.danger}>{m.cancel()}</button>
			<!-- svelte-ignore a11y_autofocus -->
			<button
				type="button"
				class={request.danger ? 'danger' : 'primary'}
				autofocus={!request.danger}
				onclick={() => request.resolve(true)}
			>
				{request.action ?? m.confirm()}
			</button>
		</form>
	</dialog>
{/if}

<style>
	.toasts {
		position: fixed;
		z-index: 300;
		right: 1rem;
		bottom: calc(1rem + env(safe-area-inset-bottom));
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 0.5rem;
		pointer-events: none;
	}
	.toast {
		pointer-events: auto;
		display: flex;
		align-items: center;
		gap: 0.6rem;
		max-width: min(24rem, calc(100vw - 2rem));
		padding: 0.55rem 0.4rem 0.55rem 0.85rem;
		background: var(--surface);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		box-shadow: var(--shadow-pop);
		font-size: 0.9rem;
		animation: rise 0.2s ease-out;
	}
	.toast > :global(svg) {
		flex: none;
		color: var(--accent);
	}
	.toast.success > :global(svg) {
		color: var(--success);
	}
	.toast.error {
		border-color: color-mix(in srgb, var(--danger) 45%, var(--line-strong));
	}
	.toast.error > :global(svg) {
		color: var(--danger);
	}
	.toast span {
		flex: 1;
		overflow-wrap: anywhere;
	}
	.toast button {
		flex: none;
		min-height: 1.9rem;
		padding: 0.25rem;
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(0.5rem);
		}
	}
	.confirm {
		width: min(25rem, calc(100vw - 2rem));
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}
	.head {
		display: flex;
		gap: 0.9rem;
		align-items: flex-start;
	}
	.head .stack {
		gap: 0.3rem;
	}
	.icon {
		flex: none;
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: 50%;
		background: var(--danger-soft);
		color: var(--danger);
	}
	h2 {
		margin: 0;
		font-size: 1.05rem;
	}
	p {
		margin: 0;
		font-size: 0.92rem;
	}
	.actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.5rem;
	}
	@media (max-width: 900px) {
		.toasts {
			left: 1rem;
			right: 1rem;
			align-items: stretch;
			/* Acima da barra de abas do celular. */
			bottom: calc(4.5rem + env(safe-area-inset-bottom));
		}
		.toast {
			max-width: none;
		}
	}
</style>
