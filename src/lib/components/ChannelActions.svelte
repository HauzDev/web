<script module lang="ts">
	import type { Channel } from '@hauzdev/js';

	/** O menu de um canal, junto ao ponto dado, ou o diálogo de criação. */
	export type ChannelRequest =
		{ channel: Channel; x: number; y: number } | { create: 1 | 2 | 3; parent?: string | undefined };
</script>

<script lang="ts">
	import { confirmAction, toastSuccess } from '#lib/feedback.svelte.ts';
	import Link from '@lucide/svelte/icons/link';
	import CheckCheck from '@lucide/svelte/icons/check-check';
	import Trash from '@lucide/svelte/icons/trash';
	import Plus from '@lucide/svelte/icons/plus';
	import Hash from '@lucide/svelte/icons/hash';
	import Settings from '@lucide/svelte/icons/settings';
	import { goto } from '$app/navigation';
	import { popover } from '#lib/a11y.ts';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { href } from '#lib/nav.ts';
	import { openLink } from '#lib/links.svelte.ts';
	import { errorText } from '#lib/text.ts';
	import { channelName, groupChannels } from '#lib/channels.ts';
	import Modal from '#lib/components/Modal.svelte';
	import Form from '#lib/components/Form.svelte';
	import ChannelSettings from '../../routes/(app)/c/[name]/ChannelSettings.svelte';

	let {
		community,
		channels,
		current,
		canChannels,
		canRoles,
		request = $bindable(),
		onchange,
		onerror
	}: {
		community: string;
		channels: Channel[];
		/** Canal aberto na tela: apagá-lo leva de volta à comunidade. */
		current?: string | undefined;
		canChannels: boolean;
		canRoles: boolean;
		request?: ChannelRequest | undefined;
		onchange: () => Promise<void>;
		onerror: (message: string) => void;
	} = $props();

	let editing = $state<Channel>();
	let categories = $derived([
		{ value: '', label: m.none() },
		...groupChannels(channels).categories.map(({ category }) => ({
			value: category.id,
			label: channelName(category.name)
		}))
	]);
	let base = $derived(`/c/${encodeURIComponent(community)}`);

	async function openChannel(channel: Channel) {
		request = undefined;
		if (channel.type === 3) openLink(channel.url!);
		else await goto(href(`${base}/${channel.id}`));
	}

	async function copyLink(channel: Channel) {
		request = undefined;
		const path = href(`${base}/${channel.id}`);
		try {
			await navigator.clipboard.writeText(channel.url ?? new URL(path, window.location.href).href);
			toastSuccess(m.link_copied());
		} catch (cause) {
			onerror(errorText(cause));
		}
	}

	async function remove(channel: Channel) {
		await api.communities.channels.delete(community, channel.id);
		if (current === channel.id) await goto(href(base));
		await onchange();
	}

	async function deleteChannel(channel: Channel) {
		request = undefined;
		if (
			!(await confirmAction(`${m.delete()} ${channelName(channel.name)}`, { action: m.delete() }))
		)
			return;
		try {
			await remove(channel);
		} catch (cause) {
			onerror(errorText(cause));
		}
	}
</script>

{#if request && 'channel' in request}
	{const { channel, x, y } = $derived(request)}
	<button
		class="backdrop"
		tabindex="-1"
		aria-hidden="true"
		aria-label={m.close()}
		onclick={() => (request = undefined)}
		oncontextmenu={(event) => {
			event.preventDefault();
			request = undefined;
		}}
	></button>
	<div
		class="dropdown"
		style:left={`${Math.max(8, Math.min(x, window.innerWidth - 230))}px`}
		style:top={`${Math.max(8, Math.min(y, window.innerHeight - 260))}px`}
		{@attach popover(() => (request = undefined))}
	>
		{#if channel.type !== 2}
			<button onclick={() => openChannel(channel)}><Hash size={16} /> {m.open_channel()}</button>
		{/if}
		{#if channel.type === 2 && canChannels}
			<button onclick={() => (request = { create: 1, parent: channel.id })}>
				<Plus size={16} />
				{m.new_channel()}
			</button>
		{/if}
		{#if canChannels || canRoles}
			<button
				onclick={() => {
					editing = channel;
					request = undefined;
				}}
			>
				<Settings size={16} />
				{channel.type === 2 ? m.manage_category() : m.manage_channel()}
			</button>
		{/if}
		{#if channel.type !== 2 && channel.type !== 3 && channel.unread}
			<button
				onclick={async () => {
					request = undefined;
					await api.communities.channels.seen(community, channel.id).catch(() => {});
					channel.unread = false;
					await onchange().catch(() => {});
				}}
			>
				<CheckCheck size={16} />
				{m.mark_as_seen()}
			</button>
		{/if}
		<button onclick={() => copyLink(channel)}><Link size={16} /> {m.copy_link()}</button>
		{#if canChannels}
			<button class="error" onclick={() => deleteChannel(channel)}>
				<Trash size={16} />
				{channel.type === 2 ? m.delete_category() : m.delete_channel()}
			</button>
		{/if}
	</div>
{/if}

{#if editing}
	{const channel = $derived(editing)}
	<ChannelSettings
		{community}
		channel={channels.find((item) => item.id === channel.id) ?? channel}
		{categories}
		{canChannels}
		{canRoles}
		{onchange}
		ondelete={async () => {
			await remove(channel);
			editing = undefined;
		}}
		onclose={() => (editing = undefined)}
	/>
{/if}

{#if request && 'create' in request}
	{const { create: type, parent } = $derived(request)}
	<Modal
		onclose={() => (request = undefined)}
		title={type === 2 ? m.new_category() : m.new_channel()}
	>
		{#if type !== 2}
			<div class="row" role="group" aria-label={m.channel_format()}>
				{#each [[1, m.channel_format_chat()], [3, m.channel_format_link()]] as const as [value, label] (value)}
					<button
						type="button"
						class={[type === value && 'primary']}
						aria-pressed={type === value}
						onclick={() => (request = { create: value, parent })}
					>
						{label}
					</button>
				{/each}
			</div>
		{/if}
		<Form
			button={m.create()}
			fields={[
				{ name: 'name', label: m.name(), required: true },
				...(type === 3
					? [{ name: 'url', label: m.channel_url(), type: 'url' as const, required: true }]
					: []),
				...(type !== 2
					? [
							{
								name: 'parent',
								label: m.category(),
								type: 'select' as const,
								options: categories,
								value: parent ?? ''
							}
						]
					: [])
			]}
			submit={async (v) => {
				await api.communities.channels.create(community, {
					name: v.name!,
					type,
					...(type === 3 && v.url ? { url: v.url } : {}),
					...(v.parent ? { parent_id: v.parent } : {})
				});
				await onchange();
				request = undefined;
			}}
		/>
	</Modal>
{/if}

<style>
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 49;
		background: none;
		border: 0;
		cursor: default;
	}
	.dropdown {
		position: fixed;
		z-index: 50;
		width: 14rem;
		max-width: calc(100vw - 2rem);
		display: flex;
		flex-direction: column;
		background: var(--surface);
		border: 1px solid var(--line-strong);
		border-radius: 12px;
		padding: 0.35rem;
		box-shadow: var(--shadow);
	}
	.dropdown > * {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		gap: 0.55rem;
		background: none;
		border: 0;
		border-radius: 8px;
		padding: 0.5rem 0.6rem;
		text-align: left;
		font-size: 0.9rem;
	}
	.dropdown > *:hover {
		background: var(--hover);
	}
</style>
