<script lang="ts">
	import { tablist } from '#lib/a11y.ts';
	import type { Snippet } from 'svelte';
	import SiteFooter from './SiteFooter.svelte';

	let {
		title,
		tabs,
		tab = $bindable(''),
		toolbar,
		children
	}: {
		title: string;
		tabs?: { id: string; label: string }[];
		tab?: string;
		/** Fica entre o título e as abas. */
		toolbar?: Snippet;
		children: Snippet;
	} = $props();
</script>

<svelte:head><title>{title} · Hauz</title></svelte:head>

<main class="page">
	<header><h1>{title}</h1></header>
	{#if toolbar}
		<div class="toolbar">{@render toolbar()}</div>
	{/if}
	{#if tabs}
		<div class="tabs" role="tablist" aria-label={title} {@attach tablist}>
			{#each tabs as item (item.id)}
				<button
					role="tab"
					id="tab-{item.id}"
					aria-controls="tabpanel"
					aria-selected={tab === item.id}
					tabindex={tab === item.id ? 0 : -1}
					onclick={() => (tab = item.id)}
				>
					{item.label}
				</button>
			{/each}
		</div>
	{/if}
	<div class="scroll with-footer">
		<div
			class="column stack"
			id="tabpanel"
			role={tabs ? 'tabpanel' : undefined}
			aria-labelledby={tabs ? `tab-${tab}` : undefined}
		>
			{#key tab}{@render children()}{/key}
		</div>
		<SiteFooter />
	</div>
</main>

<style>
	.toolbar {
		width: 100%;
		max-width: calc(46rem + 4rem);
		margin-inline: auto;
		padding: 0 2rem 0.5rem;
	}
	@media (max-width: 700px) {
		.toolbar {
			padding-inline: 1rem;
		}
	}
</style>
