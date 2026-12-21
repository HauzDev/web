<script lang="ts">
	import { splitMentions } from '#lib/mentions.ts';
	import Highlight from './Highlight.svelte';

	/** Texto simples em que @usuário, u/usuário, p/id, c/comunidade e ~comunidade viram links. */
	let { text }: { text: string } = $props();
	let parts = $derived(splitMentions(text));
</script>

<!-- Sem espaços entre os blocos: eles apareceriam no meio das palavras. -->
<!-- prettier-ignore -->
{#each parts as part, index (index)}{#if part.href}<a class="mention" href={part.href}>{part.text}</a>{:else}<Highlight text={part.text} />{/if}{/each}

<style>
	.mention {
		color: var(--accent-text);
		font-weight: 600;
	}
</style>
