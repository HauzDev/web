<script lang="ts">
	import { asset } from '$app/paths';
	import { resolveRaw } from '#lib/nav.ts';
	import LinkGuard from '#lib/components/LinkGuard.svelte';
	import Feedback from '#lib/components/Feedback.svelte';
	import { page } from '$app/state';
	import { isPublicPath } from '#lib/locale.ts';
	import { locales, localizeHref } from '#lib/paraglide/runtime.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<title>Hauz</title>
	<link rel="icon" href={asset('logo.svg')} />
</svelte:head>

{@render children()}
<LinkGuard />
<Feedback />

{#if isPublicPath(page.url.pathname)}
	<div style="display:none">
		{#each locales as locale (locale)}
			<a href={resolveRaw(localizeHref(page.url.pathname, { locale }))}>{locale}</a>
		{/each}
	</div>
{/if}
