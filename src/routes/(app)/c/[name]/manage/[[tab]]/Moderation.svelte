<script lang="ts">
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import Form from '#lib/components/Form.svelte';
	import Reports from '#lib/components/Reports.svelte';

	let { community }: { community: string } = $props();
</script>

<section class="s-section">
	<Reports
		load={(status) => api.communities.mod.reports(community, { status })}
		handle={(id, report) => api.communities.mod.handleReport(community, id, report)}
	/>
</section>

<section class="s-section">
	<h2>{m.hide_post()}</h2>
	<p class="s-desc">{m.hide_post_desc()}</p>
	<div class="grid">
		{#each ['hidePost', 'restorePost'] as const as action (action)}
			<div class="card">
				<Form
					button={action === 'hidePost' ? m.hide_post() : m.restore_post()}
					fields={[{ name: 'post', label: m.post_id(), required: true }]}
					submit={(v) => api.communities.mod[action](community, v.post!)}
				/>
			</div>
		{/each}
	</div>
</section>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));
		gap: 1rem;
	}
	.grid {
		grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));
	}
</style>
