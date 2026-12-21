<script lang="ts">
	import type { Report } from '@hauzdev/js';
	import { m } from '#lib/paraglide/messages.js';
	import Load from './Load.svelte';
	import ReportCard from './ReportCard.svelte';

	let { load }: { load: (page: number) => Promise<Report[]> } = $props();

	const size = 20;
	let pages = $state(1);

	async function loadAll() {
		const lists = await Promise.all(Array.from({ length: pages }, (_, page) => load(page)));
		return { reports: lists.flat(), more: lists.at(-1)?.length === size };
	}
</script>

<Load load={loadAll} refresh={pages}>
	{#snippet children({ reports, more })}
		{#each reports as report (report.id)}
			<ReportCard {report} />
		{:else}
			<p class="empty-state">{m.empty()}</p>
		{/each}
		{#if more}
			<button type="button" onclick={() => pages++}>{m.load_more()}</button>
		{/if}
	{/snippet}
</Load>
