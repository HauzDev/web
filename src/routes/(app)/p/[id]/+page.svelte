<script lang="ts">
	import { page } from '$app/state';
	import { api } from '#lib/api.ts';
	import { channelName } from '#lib/channels.ts';
	import { m } from '#lib/paraglide/messages.js';
	import Load from '#lib/components/Load.svelte';
	import Page from '#lib/components/Page.svelte';
	import Conversation from '#lib/components/Conversation.svelte';
	import type { Post } from '@hauzdev/js';
	import CommunityShell from '../../c/[name]/CommunityShell.svelte';
</script>

{#snippet conversation(post: Post)}
	<Page title={post.community_channel ? `# ${channelName(post.community_channel.name)}` : m.post()}>
		<Conversation {post} />
	</Page>
{/snippet}

{#key page.params.id}
	<Load load={() => api.posts.get(page.params.id ?? '')}>
		{#snippet children(post)}
			{#if post.community}
				{#key post.community.name}
					<CommunityShell name={post.community.name} channel={post.community_channel?.id}>
						{@render conversation(post)}
					</CommunityShell>
				{/key}
			{:else}
				{@render conversation(post)}
			{/if}
		{/snippet}
	</Load>
{/key}
