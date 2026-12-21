<script lang="ts">
	import type { Report, ReportStatus } from '@hauzdev/js';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText } from '#lib/text.ts';
	import Load from './Load.svelte';
	import ReportCard from './ReportCard.svelte';

	let {
		load,
		handle
	}: {
		load: (status: ReportStatus) => Promise<Report[]>;
		handle: (id: string, body: { status: 'RESOLVED' | 'DISMISSED'; note: string }) => Promise<void>;
	} = $props();

	let busy = $state(false);
	let error = $state('');

	async function decide(event: SubmitEvent, id: string, reload: () => unknown) {
		event.preventDefault();
		const form = new FormData(event.currentTarget as HTMLFormElement, event.submitter);
		busy = true;
		error = '';
		try {
			await handle(id, {
				status: form.get('status') as 'RESOLVED' | 'DISMISSED',
				note: form.get('note') as string
			});
			await reload();
		} catch (cause) {
			error = errorText(cause);
		}
		busy = false;
	}
</script>

<Load load={() => load('OPEN')}>
	{#snippet children(reports, reload)}
		{#if error}<small class="error" role="alert">{error}</small>{/if}
		{#each reports as report (report.id)}
			<ReportCard {report}>
				<form class="stack" onsubmit={(event) => decide(event, report.id, reload)}>
					<label>
						{m.report_justification()}
						<textarea name="note" required maxlength="1000"></textarea>
					</label>
					<div class="row">
						<button name="status" value="RESOLVED" disabled={busy}>{m.report_accept()}</button>
						<button name="status" value="DISMISSED" disabled={busy}>{m.report_refuse()}</button>
					</div>
				</form>
			</ReportCard>
		{:else}
			<p class="empty-state">{m.empty()}</p>
		{/each}
	{/snippet}
</Load>
