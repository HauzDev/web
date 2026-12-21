<script lang="ts">
	import { untrack } from 'svelte';
	import { CommunityPermission, hasPermission, type Channel } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { actor, session } from '#lib/session.svelte.ts';
	import { errorText } from '#lib/text.ts';
	import { channelName, groupChannels } from '#lib/channels.ts';

	/** Onde publicar: o próprio perfil (comunidade vazia) ou um canal de uma comunidade. */
	let {
		community = $bindable(''),
		channel = $bindable(''),
		share = false,
		onerror
	}: {
		community?: string;
		channel?: string;
		/** Repostar ou citar: só os canais onde dá para postar e compartilhar de fora. */
		share?: boolean;
		onerror?: (message: string) => unknown;
	} = $props();

	let channels = $state<Channel[]>([]);
	// Canal de link não recebe postagens.
	let grouped = $derived(groupChannels(channels.filter((item) => item.type !== 3)));

	const allowed = (item: Channel) =>
		hasPermission(item.permissions, CommunityPermission.Post) &&
		(!share || hasPermission(item.permissions, CommunityPermission.ShareExternal));
	const blocked = () => (share ? m.cannot_share_channel() : m.cannot_post_channel());

	async function load(name: string) {
		const wanted = channel;
		channels = [];
		channel = '';
		if (!name) return;
		try {
			const list = await api.communities.channels.list(name);
			if (name !== community) return;
			channels = list;
			const { loose, categories } = groupChannels(list.filter((item) => item.type !== 3));
			const ordered = [...loose, ...categories.flatMap((group) => group.channels)].filter(allowed);
			channel = ordered.find((item) => item.id === wanted)?.id ?? ordered[0]?.id ?? '';
		} catch (cause) {
			onerror?.(errorText(cause));
		}
	}
	untrack(() => void load(community));
</script>

<div class="row">
	<label class="field grow">
		<span>{m.community()}</span>
		<select bind:value={community} onchange={() => load(community)}>
			<option value="">
				{share ? m.on_profile({ handle: `@${actor()?.username ?? ''}` }) : m.my_profile()}
			</option>
			{#each session.communities as item (item.name)}
				<option value={item.name}>c/{item.name}</option>
			{/each}
		</select>
	</label>
	{#if community}
		<label class="field grow">
			<span>{m.channel()}</span>
			<select bind:value={channel}>
				{#each grouped.loose as item (item.id)}
					<option
						value={item.id}
						disabled={!allowed(item)}
						title={allowed(item) ? undefined : blocked()}
					>
						# {channelName(item.name)}
					</option>
				{/each}
				{#each grouped.categories as { category, channels: children } (category.id)}
					<optgroup label={channelName(category.name)}>
						{#each children as item (item.id)}
							<option
								value={item.id}
								disabled={!allowed(item)}
								title={allowed(item) ? undefined : blocked()}
							>
								# {channelName(item.name)}
							</option>
						{/each}
					</optgroup>
				{/each}
			</select>
		</label>
	{/if}
</div>
