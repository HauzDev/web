<script lang="ts">
	import Heart from '@lucide/svelte/icons/heart';
	import Sparkles from '@lucide/svelte/icons/sparkles';
	import UserCheck from '@lucide/svelte/icons/user-check';
	import Users from '@lucide/svelte/icons/users';
	import { page } from '$app/state';
	import { api } from '#lib/api.ts';
	import Feed from '#lib/components/Feed.svelte';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { session } from '#lib/session.svelte.ts';

	// O feed geral se organiza como uma comunidade: um "canal" para cada recorte.
	const channels = [
		{ id: undefined, icon: Sparkles, label: m.feed_for_you },
		{ id: 'following', icon: UserCheck, label: m.following },
		{ id: 'friends', icon: Heart, label: m.feed_friends },
		{ id: 'communities', icon: Users, label: m.communities }
	] as const;

	// Visitante só tem o recorte geral.
	let current = $derived(
		(session.status === 'ready' &&
			channels.find((item) => item.id === page.url.searchParams.get('tab'))) ||
			channels[0]
	);
</script>

{#snippet tabs()}
	{#if session.status === 'ready'}
		<nav class="channels" aria-label={m.home()}>
			{#each channels as item (item.id)}
				<a
					class={['tab', current === item && 'active']}
					aria-current={current === item ? 'page' : undefined}
					href={href(item.id ? `/app?tab=${item.id}` : '/app')}
				>
					<item.icon size={15} />
					{item.label()}
				</a>
			{/each}
		</nav>
	{:else}
		<h1>{m.home()}</h1>
	{/if}
{/snippet}

<div class="home">
	{#key current.id}
		<Feed
			title={current.id ? current.label() : m.home()}
			{tabs}
			load={(signal: AbortSignal, page: number) =>
				api.feed(current.id ? { tab: current.id, page } : { page }, { signal })}
			target={{}}
		/>
	{/key}
</div>

<style>
	.home {
		flex: 1;
		display: flex;
		height: 100%;
		min-width: 0;
	}
	h1 {
		font-size: 1.35rem;
		margin: 0;
	}
	.channels {
		display: flex;
		gap: 0.25rem;
		overflow-x: auto;
	}
	.tab {
		display: flex;
		flex: none;
		align-items: center;
		gap: 0.45rem;
		padding: 0.45rem 0.8rem;
		border-radius: 99px;
		color: var(--muted);
		font-size: 0.9rem;
		font-weight: 500;
		white-space: nowrap;
	}
	.tab:hover,
	.tab.active {
		color: var(--text);
		background: var(--hover);
	}
	.tab.active {
		font-weight: 700;
	}
	.tab.active :global(svg) {
		color: var(--accent);
	}
</style>
