<script lang="ts">
	import { confirmAction } from '#lib/feedback.svelte.ts';
	import { popover } from '#lib/a11y.ts';
	import Ban from '@lucide/svelte/icons/ban';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import Flag from '@lucide/svelte/icons/flag';
	import Link from '@lucide/svelte/icons/link';
	import Star from '@lucide/svelte/icons/star';
	import StarOff from '@lucide/svelte/icons/star-off';
	import UserMinus from '@lucide/svelte/icons/user-minus';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText } from '#lib/text.ts';
	import StaffItems from './StaffItems.svelte';

	let {
		blocked,
		best,
		onunfollow,
		oncopy,
		onblock,
		onreport,
		staff
	}: {
		blocked: boolean;
		/** Só entre amigos. */
		best?: { marked: boolean; toggle: () => Promise<unknown> } | undefined;
		oncopy: () => Promise<unknown>;
		/** Só para quem já segue. */
		onunfollow?: (() => Promise<unknown>) | undefined;
		/** Ausentes no próprio perfil: só dá para copiar o link. */
		onblock?: () => Promise<unknown>;
		onreport?: () => unknown;
		/** Só para a equipe da plataforma. */
		staff?: { username: string; verified: boolean; onchange: () => unknown } | undefined;
	} = $props();

	/** Posição do ponteiro quando aberto pelo botão direito. */
	let at = $state<{ x: number; y: number }>();
	export function openAt(x: number, y: number) {
		at = {
			x: Math.max(8, Math.min(x, window.innerWidth - 250)),
			y: Math.max(8, Math.min(y, window.innerHeight - 360))
		};
		open = true;
	}

	let open = $state(false);
	let copied = $state(false);
	let error = $state('');

	async function choose(action: () => unknown) {
		open = false;
		error = '';
		try {
			await action();
		} catch (cause) {
			error = errorText(cause);
		}
	}

	const copy = () =>
		choose(async () => {
			await oncopy();
			copied = true;
			setTimeout(() => (copied = false), 2000);
		});

	async function block() {
		if (!blocked && !(await confirmAction(m.block(), { action: m.block() }))) return;
		void choose(() => onblock?.());
	}
</script>

<div class="wrap">
	{#if copied}<small class="muted" role="status">{m.link_copied()}</small>{/if}
	{#if error}<small class="error" role="alert">{error}</small>{/if}
	<button
		type="button"
		class="ghost more"
		aria-label={m.more_options()}
		title={m.more_options()}
		aria-expanded={open}
		onclick={(event) => {
			// Posição fixa, calculada pelo botão: dentro de um Modal o menu não é cortado pela rolagem.
			const box = event.currentTarget.getBoundingClientRect();
			const room = window.innerHeight - box.bottom;
			at = {
				x: Math.max(8, Math.min(box.right - 240, window.innerWidth - 248)),
				y: room < 340 ? Math.max(8, box.top - 340) : box.bottom + 4
			};
			open = !open;
		}}
	>
		<Ellipsis size={18} />
	</button>
	{#if open}
		<button
			type="button"
			class="backdrop"
			tabindex="-1"
			aria-hidden="true"
			aria-label={m.close()}
			onclick={() => (open = false)}
		></button>
		<div
			class={['dropdown', at && 'at']}
			style:left={at && `${at.x}px`}
			style:top={at && `${at.y}px`}
			{@attach popover(() => (open = false))}
		>
			<button type="button" onclick={copy}><Link size={16} /> {m.copy_link()}</button>
			{#if best}
				<button type="button" onclick={() => choose(best.toggle)}>
					{#if best.marked}<StarOff size={16} /> {m.unbest_friend()}{:else}<Star size={16} />
						{m.best_friend()}{/if}
				</button>
			{/if}
			{#if onunfollow}
				<button type="button" onclick={() => choose(onunfollow)}>
					<UserMinus size={16} />
					{m.unfollow()}
				</button>
			{/if}
			{#if onblock}
				<button type="button" class="error" onclick={block}>
					{#if blocked}<CircleCheck size={16} /> {m.unblock()}{:else}<Ban size={16} />
						{m.block()}{/if}
				</button>
			{/if}
			{#if onreport}
				<button type="button" class="error" onclick={() => choose(onreport)}>
					<Flag size={16} />
					{m.report()}
				</button>
			{/if}
			{#if staff}
				<StaffItems
					target={{ username: staff.username }}
					verified={staff.verified}
					onchange={staff.onchange}
					onchoose={() => (open = false)}
				/>
			{/if}
		</div>
	{/if}
</div>

<style>
	.wrap {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		position: relative;
		margin-left: auto;
	}
	.more {
		min-height: 0;
		padding: 0.3rem;
	}
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 3;
		background: none;
		border: 0;
		cursor: default;
	}
	.dropdown {
		position: absolute;
		top: calc(100% + 0.25rem);
		right: 0;
		z-index: 4;
		width: 15rem;
		display: flex;
		flex-direction: column;
		padding: 0.35rem;
		background: var(--surface);
		border: 1px solid var(--line-strong);
		border-radius: 12px;
		box-shadow: var(--shadow);
	}
	.dropdown.at {
		position: fixed;
		right: auto;
	}
	.dropdown :global(button) {
		justify-content: flex-start;
		gap: 0.55rem;
		background: none;
		border: 0;
		border-radius: 8px;
	}
	.dropdown :global(button:hover) {
		background: var(--hover);
	}
</style>
