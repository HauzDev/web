<script lang="ts">
	import Bot from '@lucide/svelte/icons/bot';
	import { m } from '#lib/paraglide/messages.js';

	let { size = 14 }: { size?: number } = $props();
</script>

<span class="app-badge" title={m.bot()} style:font-size="{Math.round(size * 0.7)}px">
	<Bot {size} aria-hidden="true" />
	<span>{m.app_badge()}</span>
</span>

<style>
	.app-badge {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		flex: none;
		padding: 0.05rem 0.4rem;
		border-radius: 4px;
		font-weight: 700;
		letter-spacing: 0.04em;
		vertical-align: middle;
		color: var(--accent);
		background: var(--accent-soft);
	}
</style>
