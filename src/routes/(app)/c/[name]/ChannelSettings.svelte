<script lang="ts">
	import { untrack } from 'svelte';
	import type { Channel } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import Action from '#lib/components/Action.svelte';
	import ChannelPermissions from '#lib/components/ChannelPermissions.svelte';
	import Form from '#lib/components/Form.svelte';
	import Trash from '@lucide/svelte/icons/trash';
	import SettingsShell from '#lib/components/SettingsShell.svelte';
	import RulesEditor from '#lib/components/RulesEditor.svelte';
	import { channelName } from '#lib/channels.ts';

	let {
		community,
		channel,
		categories,
		canChannels,
		canRoles,
		onchange,
		ondelete,
		onclose
	}: {
		community: string;
		channel: Channel;
		categories: { value: string; label: string }[];
		canChannels: boolean;
		canRoles: boolean;
		onchange: () => Promise<void>;
		ondelete: () => Promise<void>;
		onclose: () => void;
	} = $props();

	let tab = $state(untrack(() => (canChannels ? 'general' : 'permissions')));
	let isCategory = $derived(channel.type === 2);
	let isLink = $derived(channel.type === 3);
</script>

<SettingsShell
	bind:tab
	groups={[
		{
			title: `${channel.type === 1 ? '# ' : ''}${channelName(channel.name)}`,
			items: [
				...(canChannels ? [{ id: 'general', label: m.general() }] : []),
				...(canChannels && channel.type === 1 ? [{ id: 'rules', label: m.rules() }] : []),
				...(canRoles ? [{ id: 'permissions', label: m.permissions() }] : [])
			]
		},
		...(canChannels
			? [
					{
						items: [
							{
								id: 'delete',
								label: isCategory ? m.delete_category() : m.delete_channel(),
								icon: Trash,
								danger: true
							}
						]
					}
				]
			: [])
	]}
	{onclose}
>
	{#snippet children(section: string)}
		{#if section === 'general'}
			<Form
				floating
				button={m.save()}
				fields={[
					{ name: 'name', label: m.name(), value: channel.name, required: true },
					...(isLink
						? [
								{
									name: 'url',
									label: m.channel_url(),
									type: 'url' as const,
									value: channel.url ?? '',
									required: true
								}
							]
						: []),
					...(isCategory
						? []
						: [
								{
									name: 'parent',
									label: m.category(),
									type: 'select' as const,
									options: categories,
									value: channel.parent_id ?? ''
								}
							])
				]}
				submit={async (v) => {
					await api.communities.channels.update(community, channel.id, {
						name: v.name!,
						...(v.url ? { url: v.url } : {}),
						...(v.parent ? { parent_id: v.parent } : {})
					});
					await onchange();
				}}
			/>
		{:else if section === 'rules'}
			<RulesEditor {community} channel={channel.id} />
		{:else if section === 'permissions'}
			{const parent = $derived(
				categories.find((item) => item.value && item.value === channel.parent_id)
			)}
			<ChannelPermissions
				{community}
				channelId={channel.id}
				category={!isCategory && parent ? { id: parent.value, name: parent.label } : undefined}
			/>
		{:else}
			<p>{channelName(channel.name)}: {m.are_you_sure()}</p>
			<div class="row">
				<Action label={isCategory ? m.delete_category() : m.delete_channel()} run={ondelete} />
			</div>
		{/if}
	{/snippet}
</SettingsShell>
