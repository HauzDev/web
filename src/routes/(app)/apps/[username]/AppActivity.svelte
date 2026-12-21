<script lang="ts">
	import type { Post } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import Conversation from '#lib/components/Conversation.svelte';
	import PostCard from '#lib/components/PostCard.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText } from '#lib/text.ts';

	let { username }: { username: string } = $props();

	const LIMIT = 20;
	/** Postagens e comentários do próprio perfil, ou o que o app fez em canais que quem vê pode acessar. */
	let tab = $state<'profile' | 'community'>('profile');
	let items = $state.raw<Post[]>([]);
	let page = $state(0);
	let more = $state(false);
	let busy = $state(false);
	let error = $state('');
	let ticket = 0;

	async function fetchPage(next: number) {
		const mine = ++ticket;
		busy = true;
		error = '';
		try {
			const result = await api.profiles.posts(username, { scope: tab, page: next, limit: LIMIT });
			if (mine !== ticket) return;
			items = next === 0 ? result : [...items, ...result];
			page = next;
			more = result.length === LIMIT;
		} catch (cause) {
			if (mine === ticket) error = errorText(cause);
		}
		if (mine === ticket) busy = false;
	}

	$effect(() => {
		void tab;
		void username;
		items = [];
		more = false;
		void fetchPage(0);
	});
</script>

<section class="stack">
	<div class="row" role="group">
		<button
			type="button"
			class={[tab === 'profile' && 'primary']}
			aria-pressed={tab === 'profile'}
			onclick={() => (tab = 'profile')}
		>
			{m.filter_posts()}
		</button>
		<button
			type="button"
			class={[tab === 'community' && 'primary']}
			aria-pressed={tab === 'community'}
			onclick={() => (tab = 'community')}
		>
			{m.communities()}
		</button>
	</div>
	{#if error}
		<p class="error" role="alert">{error}</p>
	{:else if busy && !items.length}
		<p class="muted">{m.loading()}</p>
	{:else if !items.length}
		<p class="muted">{m.activity_empty()}</p>
	{/if}
	{#each items as post (post.id)}
		{#if post.parent && post.type !== 'REPOST' && post.type !== 'QUOTE'}
			<div class="entry"><Conversation {post} inline /></div>
		{:else}
			<PostCard {post} />
		{/if}
	{/each}
	{#if more}
		<button disabled={busy} onclick={() => fetchPage(page + 1)}>{m.load_more()}</button>
	{/if}
</section>

<style>
	.entry {
		margin-bottom: 1rem;
	}
</style>
