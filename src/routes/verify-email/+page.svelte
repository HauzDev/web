<script lang="ts">
	import { page } from '$app/state';
	import { api } from '#lib/api.ts';
	import LinkCard from '#lib/components/LinkCard.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText } from '#lib/text.ts';

	const token = page.url.searchParams.get('token') ?? '';
	let status = $state<'busy' | 'done' | 'failed'>(token ? 'busy' : 'failed');
	let error = $state(token ? '' : m.err_INVALID_TOKEN());

	async function verify() {
		status = 'busy';
		try {
			await api.auth.verifyEmail(token);
			status = 'done';
		} catch (cause) {
			error = errorText(cause);
			status = 'failed';
		}
	}

	if (token) void verify();
</script>

<LinkCard title={m.verify_email()}>
	{#if status === 'busy'}
		<p role="status">{m.loading()}</p>
	{:else if status === 'done'}
		<p role="status">{m.email_verified()}</p>
	{:else}
		<p class="error" role="alert">{error}</p>
		{#if token}<button type="button" onclick={verify}>{m.retry()}</button>{/if}
	{/if}
</LinkCard>
