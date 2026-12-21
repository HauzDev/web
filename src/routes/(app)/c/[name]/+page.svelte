<script lang="ts">
	import { CommunityPermission, hasPermission } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import Feed from '#lib/components/Feed.svelte';
	import { getCommunity } from './context';

	const context = getCommunity();
	let name = $derived(context.community.name);
</script>

<Feed
	title={m.community_feed()}
	load={(signal: AbortSignal, page: number) => api.communities.feed(name, { page }, { signal })}
	scope={{ community: name }}
	target={context.community.me ? { community: name } : null}
	canPost={context.channels.some(
		// Categoria e canal de link não recebem postagens.
		(item) =>
			item.type !== 2 &&
			item.type !== 3 &&
			hasPermission(item.permissions, CommunityPermission.Post)
	)}
/>
