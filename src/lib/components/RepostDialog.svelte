<script lang="ts">
	import Modal from './Modal.svelte';
	import type { Post } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText } from '#lib/text.ts';
	import DestinationPicker from './DestinationPicker.svelte';
	import PostBuilder from './PostBuilder.svelte';
	import QuotedBox from './QuotedBox.svelte';

	let {
		post,
		mode,
		onpublish,
		onclose
	}: {
		post: Post;
		mode: 'repost' | 'quote';
		onpublish: () => unknown;
		onclose: () => unknown;
	} = $props();

	let community = $state('');
	let channel = $state('');
	let sending = $state(false);
	let error = $state('');
	let title = $derived(mode === 'repost' ? m.repost_to() : m.quote());

	async function repost(event: SubmitEvent) {
		event.preventDefault();
		sending = true;
		error = '';
		try {
			await api.posts.repost(post.id, community ? { community, channel_id: channel } : {});
			await onpublish();
		} catch (cause) {
			error = errorText(cause);
		}
		sending = false;
	}
</script>

<Modal {onclose} {title} wide>
	{#if mode === 'quote'}
		<PostBuilder quote={post} {onpublish} />
	{:else}
		<form class="stack" onsubmit={repost}>
			<DestinationPicker
				bind:community
				bind:channel
				share
				onerror={(message) => (error = message)}
			/>
			<QuotedBox original={post} />
			<div class="row">
				<span class="grow"></span>
				<button class="primary" disabled={sending || (!!community && !channel)}>
					{m.repost()}
				</button>
			</div>
			{#if error}<p class="error" role="alert">{error}</p>{/if}
		</form>
	{/if}
</Modal>
