<script lang="ts">
	import { splitMatches, useHighlight } from '#lib/highlight.ts';

	let { text }: { text: string } = $props();
	const term = useHighlight();
	let parts = $derived(splitMatches(text, term?.() ?? ''));
</script>

<!-- Sem espaços entre os blocos: eles apareceriam no meio das palavras. -->
<!-- prettier-ignore -->
{#each parts as part, index (index)}{#if index % 2}<b class="match">{part}</b>{:else}{part}{/if}{/each}

<style>
	.match {
		font-weight: 800;
	}
</style>
