<script lang="ts">
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { loadSession } from '#lib/session.svelte.ts';
	import { errorText } from '#lib/text.ts';
	import UsernameStatus from './UsernameStatus.svelte';

	let username = $state('');
	let name = $state('');
	let error = $state('');
	let available = $state<boolean>();

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		error = '';
		try {
			await api.profile.create({ username, ...(name ? { name } : {}) });
			await loadSession();
		} catch (cause) {
			error = errorText(cause);
		}
	}
</script>

<svelte:head><title>{m.create_profile()} · Hauz</title></svelte:head>

<main class="center">
	<form class="panel stack" onsubmit={submit}>
		<h1>{m.create_profile()}</h1>
		<input bind:value={username} placeholder={m.username()} aria-label={m.username()} required />
		<UsernameStatus {username} bind:available />
		<input bind:value={name} placeholder={m.name()} aria-label={m.name()} />
		{#if error}<p class="error" role="alert">{error}</p>{/if}
		<button class="primary" disabled={available === false}>{m.save()}</button>
	</form>
</main>
