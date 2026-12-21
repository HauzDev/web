<script lang="ts">
	import type { Post } from '@hauzdev/js';
	import { setContext, untrack } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import PostCard from './PostCard.svelte';

	/** A postagem aberta e as que vêm antes dela, da raiz até o pai, ligadas por uma linha. */
	let {
		post,
		inline = false
	}: {
		post: Post;
		/** Dentro de uma lista: sem abrir o texto nem rolar até a postagem. */
		inline?: boolean;
	} = $props();

	// Na página da postagem, "ver mais" abre o texto ali mesmo.
	if (untrack(() => !inline)) setContext('expand-posts', true);

	// A API aninha a conversa em "parent"; em repost e citação ele é o original, não um pai.
	type Item = Post & { unavailable?: boolean };
	let ancestors = $derived.by(() => {
		const chain: Item[] = [];
		let current: Item = post;
		while (current.type !== 'REPOST' && current.type !== 'QUOTE' && current.parent) {
			current = current.parent;
			chain.unshift(current);
		}
		return chain;
	});

	// Com conversa acima, a página começa na postagem aberta.
	const focus = (node: HTMLElement) => {
		if (!inline && ancestors.length) node.scrollIntoView({ block: 'start' });
	};
</script>

<div class="conversation">
	{#each ancestors as item (item.id)}
		<div class="link">
			{#if item.unavailable}
				<p class="unavailable">{m.post_unavailable()}</p>
			{:else}
				<PostCard post={item} />
			{/if}
		</div>
	{/each}
	<div class={['focus', inline && 'inline']} {@attach focus}>
		<PostCard {post} full={!inline} />
	</div>
</div>

<style>
	.conversation {
		--gap: 1.25rem;
		/* Centro do avatar: borda + respiro do cartão + metade do avatar. */
		--line-x: calc(1px + 1.1rem + 1.05rem);
		display: flex;
		flex-direction: column;
		gap: var(--gap);
	}
	.link {
		position: relative;
	}
	/* Liga o pé deste cartão ao topo do próximo, na direção do avatar. */
	.link::after {
		content: '';
		position: absolute;
		left: calc(var(--line-x) - 1px);
		top: 100%;
		height: var(--gap);
		width: 2px;
		background: var(--line-strong);
	}
	.unavailable {
		margin: 0;
		padding: 1rem 1.1rem;
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		color: var(--faint);
		text-align: center;
	}
	.focus {
		scroll-margin-top: 4rem;
		/* Permite levar a postagem aberta ao topo mesmo sem comentários abaixo. */
		min-height: 60vh;
	}
	/* A postagem do endereço se destaca das de cima e dos comentários. */
	.focus:not(.inline) > :global(article),
	.focus:not(.inline) > :global(.repost > article) {
		border-color: var(--accent);
		box-shadow: 0 0 0 3px var(--accent-soft);
	}
	.focus.inline {
		min-height: 0;
	}
	@media (max-width: 480px) {
		.conversation {
			--line-x: calc(1px + 0.75rem + 1.05rem);
		}
	}
</style>
