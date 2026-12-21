<script lang="ts">
	import '../../../app.css';
	import { page } from '$app/state';
	import type { OAuthPlatform } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText } from '#lib/text.ts';
	import Challenges from '#lib/components/Challenges.svelte';

	let error = $state('');

	async function finish() {
		try {
			await api.auth.oauthCallback(page.params.platform as OAuthPlatform, {
				code: page.url.searchParams.get('code') ?? '',
				state: page.url.searchParams.get('state') ?? ''
			});
			window.location.replace(href('/app'));
		} catch (cause) {
			error = errorText(cause);
		}
	}

	$effect(() => {
		void finish();
	});
</script>

<Challenges />
<main class="center">
	{#if error}
		<p class="error" role="alert">{error}</p>
		<a href={href('/app')}>{m.back()}</a>
	{:else}
		<p role="status" class="loading">{m.loading()}</p>
	{/if}
</main>
