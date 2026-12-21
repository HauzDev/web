<script lang="ts">
	import { setContext } from 'svelte';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import Action from '#lib/components/Action.svelte';
	import Load from '#lib/components/Load.svelte';
	import PostCard from '#lib/components/PostCard.svelte';

	/** Fora das configurações a página já tem o título; aqui ele não se repete. */
	let { heading = true }: { heading?: boolean } = $props();

	setContext('passive-posts', true);
	let removed = $state<string[]>([]);
	setContext('unview-post', async (id: string) => {
		await api.profile.history.delete(id);
		removed.push(id);
	});

	// O mesmo post volta a cada visita; fica só a primeira ocorrência (apagar remove todas).
	const unique = <T extends { post: { id: unknown } }>(items: T[]) =>
		[...new Map(items.toReversed().map((item) => [item.post.id, item])).values()].reverse();
</script>

<section class="s-section">
	{#if heading}<h2>{m.history()}</h2>{/if}
	<p class={['s-desc', !heading && 'lead']}>{m.history_desc()}</p>
	<Load load={() => api.profile.history.list({ limit: 30 })}>
		{#snippet children(items, reload)}
			<ul class="posts stack">
				{#each unique(items).filter((entry) => !removed.includes(String(entry.post.id))) as item (`history-${String(item.post.id)}`)}
					<li>
						<div class="card-slot">
							<PostCard post={item.post} />
						</div>
					</li>
				{:else}
					<li class="s-empty">{m.empty()}</li>
				{/each}
			</ul>
			<div class="row">
				<Action label={m.clear()} confirm run={() => api.profile.history.clear().then(reload)} />
			</div>
		{/snippet}
	</Load>
</section>

<section class="s-section">
	<h2>{m.interests()}</h2>
	<p class="s-desc">{m.interests_desc()}</p>
	<Load load={() => api.me.interests.get()}>
		{#snippet children(interests, reload)}
			<div class="chips">
				<!-- Sem chave: uma comunidade e um autor podem ter o mesmo nome. -->
				{#each [...interests.communities, ...interests.authors] as item, index (index)}
					<span class="chip">{interests.communities.includes(item) ? 'c/' : ''}{item.name}</span>
				{:else}
					<span class="muted">{m.empty()}</span>
				{/each}
			</div>
			<div class="row">
				<Action label={m.clear()} confirm run={() => api.me.interests.clear().then(reload)} />
			</div>
		{/snippet}
	</Load>
</section>

<style>
	.s-desc.lead {
		margin-top: 0;
	}
	.posts {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.posts > li {
		display: flex;
		align-items: flex-start;
		gap: 0.4rem;
	}
	.card-slot {
		flex: 1;
		min-width: 0;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.chip {
		padding: 0.2rem 0.7rem;
		border-radius: 99px;
		background: var(--surface);
		border: 1px solid var(--line);
		font-size: 0.85rem;
	}
</style>
