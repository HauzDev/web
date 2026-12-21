<script lang="ts">
	import { popover } from '#lib/a11y.ts';
	import Repeat from '@lucide/svelte/icons/repeat-2';
	import MessageSquareQuote from '@lucide/svelte/icons/message-square-quote';
	import { compact } from '#lib/text.ts';
	import { m } from '#lib/paraglide/messages.js';

	let {
		reposted,
		count,
		onrepost,
		onquote
	}: {
		reposted: boolean;
		count: number | undefined;
		onrepost: () => unknown;
		onquote: () => unknown;
	} = $props();

	let open = $state(false);

	function choose(action: () => unknown) {
		open = false;
		void action();
	}
</script>

<div class="wrap">
	<button
		class={['ghost trigger', reposted && 'done']}
		aria-label={count === undefined ? m.repost() : `${m.repost()}: ${count}`}
		title={m.repost()}
		aria-expanded={open}
		onclick={() => (open = !open)}
	>
		<Repeat size={17} />
		{#if count !== undefined}<span class="count">{compact(count)}</span>{/if}
	</button>
	{#if open}
		<button
			class="backdrop"
			tabindex="-1"
			aria-hidden="true"
			aria-label={m.close()}
			onclick={() => (open = false)}
		></button>
		<div class="dropdown" {@attach popover(() => (open = false))}>
			<button disabled={reposted} onclick={() => choose(onrepost)}>
				<Repeat size={16} />
				{reposted ? m.reposted() : m.repost()}
			</button>
			<button onclick={() => choose(onquote)}>
				<MessageSquareQuote size={16} />
				{m.quote()}
			</button>
		</div>
	{/if}
</div>

<style>
	.wrap {
		position: relative;
		display: flex;
	}
	.trigger {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.35rem 0.6rem;
		font-size: 0.85rem;
	}
	.count {
		font-family: ui-monospace, 'JetBrains Mono', monospace;
		font-variant-numeric: tabular-nums;
	}
	.done {
		color: var(--success);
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
		left: 0;
		z-index: 4;
		width: 12rem;
		display: flex;
		flex-direction: column;
		padding: 0.35rem;
		background: var(--surface);
		border: 1px solid var(--line-strong);
		border-radius: 12px;
		box-shadow: var(--shadow);
	}
	.dropdown button {
		justify-content: flex-start;
		gap: 0.55rem;
		background: none;
		border: 0;
		border-radius: 8px;
	}
	.dropdown button:hover:not(:disabled) {
		background: var(--hover);
	}
</style>
