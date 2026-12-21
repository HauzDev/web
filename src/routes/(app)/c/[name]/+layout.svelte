<script lang="ts">
	import { page } from '$app/state';
	import { track } from '#lib/telemetry.ts';
	import type { LayoutProps } from './$types';
	import CommunityShell from './CommunityShell.svelte';

	let { children }: LayoutProps = $props();

	let name = $derived(page.params.name ?? '');
	$effect(() => track({ type: 'community', name }));
</script>

<!-- Recria o estado ao trocar de comunidade. -->
{#key page.params.name}
	<CommunityShell name={page.params.name ?? ''} {children} />
{/key}
