<script lang="ts">
	import type { Presence } from '@hauzdev/js';
	import { presenceLabel } from '#lib/presence.ts';

	let { presence }: { presence: Presence } = $props();
</script>

<span
	class="dot {presence}"
	role="img"
	title={presenceLabel(presence)}
	aria-label={presenceLabel(presence)}
></span>

<style>
	.dot {
		display: inline-block;
		flex: none;
		width: 0.65rem;
		height: 0.65rem;
		border-radius: 50%;
		background: var(--faint);
	}
	.available {
		background: var(--success);
	}
	.afk {
		background: #e8b931;
	}
	.dnd {
		background: var(--danger);
	}
</style>
