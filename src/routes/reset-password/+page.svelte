<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { api } from '#lib/api.ts';
	import Challenges from '#lib/components/Challenges.svelte';
	import LinkCard from '#lib/components/LinkCard.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { href } from '#lib/nav.ts';
	import { loadSession } from '#lib/session.svelte.ts';
	import { errorText } from '#lib/text.ts';

	const token = page.url.searchParams.get('token') ?? '';
	let changed = $state(false);
	let password = $state('');
	let confirm = $state('');
	let busy = $state(false);
	let error = $state('');

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		error = password === confirm ? '' : m.password_mismatch();
		if (error) return;
		busy = true;
		try {
			await api.auth.resetPassword({ token, new_password: password });
			changed = true;
			// A troca já abre a sessão.
			await loadSession();
			await goto(href('/'));
		} catch (cause) {
			error = errorText(cause);
		}
		busy = false;
	}
</script>

<Challenges />

<LinkCard title={m.reset_password()}>
	{#if changed}
		<p role="status">{m.password_changed_in()}</p>
	{:else if token}
		<form class="stack" onsubmit={submit}>
			<label class="field">
				<span>{m.new_password()}</span>
				<input type="password" bind:value={password} autocomplete="new-password" required />
			</label>
			<label class="field">
				<span>{m.confirm_password()}</span>
				<input type="password" bind:value={confirm} autocomplete="new-password" required />
			</label>
			{#if error}<p class="error" role="alert">{error}</p>{/if}
			<button class="primary" disabled={busy}>{busy ? m.loading() : m.save()}</button>
		</form>
	{:else}
		<p class="error" role="alert">{m.err_INVALID_TOKEN()}</p>
	{/if}
</LinkCard>
