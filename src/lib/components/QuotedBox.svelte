<script lang="ts">
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import { goto } from '$app/navigation';
	import type { Post } from '@hauzdev/js';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { hue } from '#lib/text.ts';
	import Fragment from './Fragment.svelte';

	/** A postagem citada; ausente quando quem vê não pode vê-la (ou foi apagada). */
	let { original }: { original: Post | undefined } = $props();

	function open(event: MouseEvent) {
		if (!original || window.getSelection()?.toString()) return;
		if ((event.target as HTMLElement).closest('a, button, input, textarea, select, label, form'))
			return;
		void goto(href(`/p/${original.id}`));
	}
</script>

{#if original}
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (pelo teclado, o autor é o link) -->
	<div class="quoted" onclick={open}>
		<div class="who">
			<span class="mono avatar" style:--h={hue(original.author.username)}>
				<AvatarContent avatar={original.author.avatar} name={original.author.username} size={64} />
			</span>
			<a href={href(`/p/${original.id}`)}>
				<strong>{original.author.name || original.author.username}</strong>
				<span class="muted">@{original.author.username}</span>
			</a>
		</div>
		<!-- 4 linhas de 1.5 cada. -->
		<div class="text">
			{#if original.title}<strong>{original.title}</strong>{/if}
			{#each original.fragments ?? [] as fragment (fragment.id)}
				<Fragment postId={original.id} {fragment} />
			{/each}
		</div>
	</div>
{:else}
	<p class="quoted unavailable">{m.post_unavailable()}</p>
{/if}

<style>
	.quoted {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		padding: 0.6rem 0.75rem;
		border: 1px solid var(--line-strong);
		border-radius: 12px;
		cursor: pointer;
		font-size: 0.92rem;
	}
	.quoted:hover {
		background: var(--hover);
	}
	.unavailable {
		margin: 0;
		color: var(--faint);
		cursor: default;
	}
	.unavailable:hover {
		background: none;
	}
	.who {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		min-width: 0;
	}
	.avatar {
		width: 1.4rem;
		height: 1.4rem;
		border-radius: 50%;
		font-size: 0.6rem;
		flex: none;
	}
	.who a {
		display: flex;
		gap: 0.4rem;
		min-width: 0;
	}
	.text {
		line-height: 1.5;
		max-height: 6em;
		overflow: hidden;
	}
	.text > :global(* + *) {
		margin-top: 0.4rem;
	}
</style>
