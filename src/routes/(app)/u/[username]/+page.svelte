<script lang="ts">
	import { page } from '$app/state';
	import { track } from '#lib/telemetry.ts';
	import ProfileView from './ProfileView.svelte';

	$effect(() => track({ type: 'profile', name: page.params.username ?? '' }));
</script>

{#key page.params.username}
	<ProfileView username={page.params.username ?? ''} />
{/key}
