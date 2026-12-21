<script lang="ts">
	import { page } from '$app/state';
	import { api } from '#lib/api.ts';
	import LinkCard from '#lib/components/LinkCard.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText } from '#lib/text.ts';

	const u = page.url.searchParams.get('u') ?? '';
	const t = page.url.searchParams.get('t') ?? '';
	let status = $state<'busy' | 'done' | 'failed'>(u && t ? 'busy' : 'failed');
	let error = $state(u && t ? '' : m.unsubscribe_invalid());

	async function run() {
		status = 'busy';
		try {
			await api.auth.unsubscribeDigest({ u, t });
			status = 'done';
		} catch (cause) {
			error = errorText(cause);
			status = 'failed';
		}
	}

	if (u && t) void run();
</script>

<LinkCard title={m.unsubscribe_title()}>
	{#if status === 'busy'}
		<p role="status">{m.loading()}</p>
	{:else if status === 'done'}
		<p role="status">{m.unsubscribe_done()}</p>
	{:else}
		<p class="error" role="alert">{error}</p>
		{#if u && t}<button type="button" onclick={run}>{m.retry()}</button>{/if}
	{/if}
</LinkCard>
