<script lang="ts">
	import { untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Lock from '@lucide/svelte/icons/lock';
	import Search from '@lucide/svelte/icons/search';
	import type { Community, FollowListItem, Post } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import Badges from '#lib/components/Badges.svelte';
	import Highlight from '#lib/components/Highlight.svelte';
	import Page from '#lib/components/Page.svelte';
	import PostCard from '#lib/components/PostCard.svelte';
	import VerificationIcon from '#lib/components/VerificationIcon.svelte';
	import { provideHighlight } from '#lib/highlight.ts';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { compact, errorText, hue } from '#lib/text.ts';

	const tabs = [
		{ id: 'all', label: m.general() },
		{ id: 'posts', label: m.posts() },
		{ id: 'comments', label: m.comments() },
		{ id: 'profiles', label: m.profiles() },
		{ id: 'communities', label: m.communities() }
	];

	// A busca fica no endereço: voltar de um resultado mostra os mesmos.
	let q = $derived(page.url.searchParams.get('q') ?? '');
	let tab = $derived(
		tabs.find((item) => item.id === page.url.searchParams.get('tab'))?.id ?? 'all'
	);
	let query = $state(untrack(() => q));

	interface Results {
		posts?: Post[];
		comments?: Post[];
		profiles?: FollowListItem[];
		communities?: Community[];
	}
	// Quantos de cada a aba geral mostra; um a mais é pedido para saber se há o resto.
	const preview = { communities: 3, profiles: 3, posts: 5, comments: 5 };
	let results = $state.raw<Results>();
	let busy = $state(false);
	let error = $state('');
	let ticket = 0;

	provideHighlight(() => q);

	async function fetchResults(kind: string, term: string): Promise<Results> {
		const where = (section: keyof typeof preview) => ({
			q: term,
			limit: kind === 'all' ? preview[section] + 1 : 30
		});
		const wanted = (section: string) => kind === 'all' || kind === section;
		const [communities, profiles, posts, comments] = await Promise.all([
			wanted('communities') ? api.communities.search(where('communities')) : undefined,
			wanted('profiles') ? api.search.profiles(where('profiles')) : undefined,
			wanted('posts') ? api.search.posts(where('posts')) : undefined,
			wanted('comments') ? api.search.comments(where('comments')) : undefined
		]);
		return { communities, profiles, posts, comments };
	}

	async function search(kind: string, term: string) {
		const request = ++ticket;
		results = undefined;
		error = '';
		busy = !!term;
		if (!term) return;
		try {
			const found = await fetchResults(kind, term);
			if (request === ticket) results = found;
		} catch (cause) {
			if (request === ticket) error = errorText(cause);
		}
		if (request === ticket) busy = false;
	}
	$effect(() => {
		const kind = tab;
		const term = q;
		untrack(() => {
			query = term;
			void search(kind, term);
		});
	});

	const show = (kind: string, term: string) =>
		goto(href(`/search?tab=${kind}${term ? `&q=${encodeURIComponent(term)}` : ''}`), {
			replace: true
		});

	const shown = <T,>(section: keyof typeof preview, items: T[]) =>
		tab === 'all' ? items.slice(0, preview[section]) : items;

	function submit(event: SubmitEvent) {
		event.preventDefault();
		const term = query.trim();
		if (term === q) void search(tab, term);
		else void show(tab, term);
	}
</script>

{#snippet profileCard(profile: FollowListItem)}
	<a class="card result" href={href(`/u/${encodeURIComponent(profile.username)}`)}>
		<span class="mono person" style:--h={hue(profile.username)}>
			<AvatarContent avatar={profile.avatar} name={profile.username} />
		</span>
		<span class="info">
			<strong>
				<Highlight text={profile.name || profile.username} />
				<Badges {profile} link={false} />
				{#if profile.is_private}
					<span role="img" aria-label={m.private_account()} title={m.private_account()}>
						<Lock size={14} />
					</span>
				{/if}
			</strong>
			<small class="muted">@<Highlight text={profile.username} /></small>
		</span>
	</a>
{/snippet}

{#snippet communityCard(community: Community)}
	<a class="card result" href={href(`/c/${encodeURIComponent(community.name)}`)}>
		<span class="mono" style:--h={hue(community.name)}>
			<AvatarContent avatar={community.avatar} name={community.name} />
		</span>
		<span class="info">
			<strong>
				c/<Highlight text={community.name} />
				{#if community.verification}
					<VerificationIcon type={community.verification} community size={14} />
				{/if}
			</strong>
			{#if community.description}
				<span class="muted"><Highlight text={community.description} /></span>
			{/if}
			<small class="muted">
				{community.active_members === 1
					? m.active_week_one()
					: m.active_week({ count: compact(community.active_members ?? 0) })}
			</small>
		</span>
	</a>
{/snippet}

{#snippet heading(section: keyof typeof preview, label: string, total: number)}
	{#if tab === 'all'}
		<div class="row">
			<h2 class="grow">{label}</h2>
			{#if total > preview[section]}
				<button onclick={() => void show(section, q)}>{m.see_all()}</button>
			{/if}
		</div>
	{/if}
{/snippet}

<Page title={m.find()} {tabs} bind:tab={() => tab, (next) => void show(next, query.trim())}>
	{#snippet toolbar()}
		<form class="row" role="search" onsubmit={submit}>
			<label class="search grow">
				<Search size={16} />
				<input
					type="search"
					maxlength="100"
					bind:value={query}
					aria-label={m.search()}
					placeholder={m.search_start()}
				/>
			</label>
			<button class="primary">{m.search()}</button>
		</form>
	{/snippet}
	{#if !q}
		<p class="empty-state">{m.search_start()}</p>
	{:else if error}
		<p class="error" role="alert">{m.search_failed()}</p>
		<button onclick={() => void search(tab, q)}>{m.retry()}</button>
	{:else if busy}
		<p role="status" class="loading">{m.loading()}</p>
	{:else if results && !Object.values(results).some((items) => items?.length)}
		<p class="empty-state">{m.search_none({ q })}</p>
	{/if}
	{#if results?.communities?.length}
		{@render heading('communities', m.communities(), results.communities.length)}
		{#each shown('communities', results.communities) as community (community.name)}
			{@render communityCard(community)}
		{/each}
	{/if}
	{#if results?.profiles?.length}
		{@render heading('profiles', m.profiles(), results.profiles.length)}
		{#each shown('profiles', results.profiles) as profile (profile.username)}
			{@render profileCard(profile)}
		{/each}
	{/if}
	{#if results?.posts?.length}
		{@render heading('posts', m.posts(), results.posts.length)}
		{#each shown('posts', results.posts) as post (post.id)}
			<PostCard {post} />
		{/each}
	{/if}
	{#if results?.comments?.length}
		{@render heading('comments', m.comments(), results.comments.length)}
		{#each shown('comments', results.comments) as post (post.id)}
			<PostCard {post} />
		{/each}
	{/if}
</Page>

<style>
	h2 {
		margin: 0;
		font-size: 1.05rem;
	}
	.result {
		display: flex;
		gap: 0.9rem;
		padding: 1rem;
	}
	.mono {
		flex: none;
		width: 3rem;
		height: 3rem;
		border-radius: 12px;
	}
	.person {
		border-radius: 50%;
	}
	.info {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		min-width: 0;
		overflow-wrap: anywhere;
	}
</style>
