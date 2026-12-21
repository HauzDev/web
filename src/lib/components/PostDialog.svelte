<script lang="ts">
	import Modal from './Modal.svelte';
	import { goto } from '$app/navigation';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { postDialog, type PostRequest } from '#lib/post-dialog.svelte.ts';
	import PostBuilder from './PostBuilder.svelte';

	let { request }: { request: PostRequest } = $props();

	const close = () => (postDialog.request = undefined);
	let title = $derived(request.parent ? m.create_comment() : m.new_post());

	async function published(community: string, channel: string) {
		const { parent, onpublish } = request;
		close();
		if (parent) return onpublish?.();
		postDialog.published++;
		await goto(href(community ? `/c/${encodeURIComponent(community)}/${channel}` : '/app'));
	}
</script>

<Modal onclose={close} {title} wide>
	<PostBuilder
		parent={request.parent}
		community={request.community}
		channel={request.channel}
		ruled={request.rules}
		onpublish={published}
	/>
</Modal>
