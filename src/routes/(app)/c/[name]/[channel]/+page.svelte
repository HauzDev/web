<script lang="ts">
	import { CommunityPermission, hasPermission } from '@hauzdev/js';
	import { page } from '$app/state';
	import { api } from '#lib/api.ts';
	import { channelName } from '#lib/channels.ts';
	import Feed from '#lib/components/Feed.svelte';
	import { track } from '#lib/telemetry.ts';
	import { getCommunity } from '../context';

	const context = getCommunity();
	let name = $derived(context.community.name);
	let id = $derived(page.params.channel ?? '');
	let channel = $derived(context.channels.find((item) => item.id === id));
	// Só ids de verdade: um endereço qualquer faria o pedido ser recusado.
	$effect(() => {
		if (/^\d+$/.test(id) && channel?.type !== 3)
			return track({ type: 'community_channel', target_id: id });
	});
</script>

{#key id}
	{#if channel?.type === 3}
		<p class="center">
			<a href={channel.url} target="_blank" rel="noopener noreferrer nofollow ugc">{channel.url}</a>
		</p>
	{:else}
		<Feed
			title={channel ? `# ${channelName(channel.name)}` : id}
			load={(signal: AbortSignal, page: number) =>
				api.communities.channels.feed(name, id, { page }, { signal })}
			scope={{ community: name, channel: id }}
			target={context.community.me ? { community: name, channel_id: id } : null}
			canPost={!!channel && hasPermission(channel.permissions, CommunityPermission.Post)}
		/>
	{/if}
{/key}
