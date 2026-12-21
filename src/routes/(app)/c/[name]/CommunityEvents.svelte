<script lang="ts">
	import { channelName } from '#lib/channels.ts';
	import Modal from '#lib/components/Modal.svelte';
	import type { Channel, Id, Post } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText } from '#lib/text.ts';
	import Form from '#lib/components/Form.svelte';
	import Fragment from '#lib/components/Fragment.svelte';

	let {
		community,
		channels,
		onclose
	}: { community: string; channels: Channel[]; onclose: () => void } = $props();

	const limit = 20;
	let posts = $state<Post[]>([]);
	let page = $state(1);
	let more = $state(false);
	let loading = $state(true);
	let creating = $state(false);
	let error = $state('');
	let editing = $state<Id>();

	// datetime-local espera a hora local, sem fuso.
	const local = (value: string) => {
		const date = new Date(value);
		return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
	};

	async function start(id: Id) {
		error = '';
		try {
			await api.meetups.start(id);
			await load(1);
		} catch (cause) {
			error = errorText(cause);
		}
	}

	// Do mais cheio para o mais vazio.
	const eventOf = (post: Post) => post.fragments?.find((item) => item.type === 'EVENT');
	const attendees = (post: Post) => {
		const fragment = eventOf(post);
		return fragment?.type === 'EVENT' ? fragment.attendees : 0;
	};
	let sorted = $derived([...posts].sort((a, b) => attendees(b) - attendees(a)));

	async function load(next: number) {
		loading = true;
		error = '';
		try {
			const result = await api.communities.events(community, { page: next, limit });
			posts = next === 1 ? result : [...posts, ...result];
			page = next;
			more = result.length === limit;
		} catch (cause) {
			error = errorText(cause);
		} finally {
			loading = false;
		}
	}

	void load(1);
</script>

<Modal {onclose} title={m.community_events()}>
	{#if error}<p class="error" role="alert">{error}</p>{/if}
	{#each sorted as post (post.id)}
		{#each (post.fragments ?? []).filter((item) => item.type === 'EVENT') as fragment (fragment.id)}
			<div class="event">
				{#if editing === fragment.id && fragment.type === 'EVENT'}
					<Form
						button={m.save()}
						fields={[
							{ name: 'title', label: m.title(), required: true, value: fragment.title },
							{
								name: 'content',
								label: m.description(),
								type: 'textarea',
								value: fragment.content ?? ''
							},
							{
								name: 'starts_at',
								label: m.starts_at(),
								type: 'datetime-local',
								required: true,
								value: local(fragment.starts_at)
							},
							{ name: 'location', label: m.location(), value: fragment.location ?? '' }
						]}
						submit={async (v) => {
							await api.meetups.update(fragment.id, {
								title: v.title!,
								starts_at: new Date(v.starts_at!),
								content: v.content ?? '',
								location: v.location ?? ''
							});
							editing = undefined;
							await load(1);
						}}
					/>
				{:else}
					<Fragment postId={post.id} {fragment} />
					{#if fragment.type === 'EVENT'}
						<div class="actions">
							<button onclick={() => (editing = fragment.id)}>{m.edit()}</button>
							{#if new Date(fragment.starts_at) > new Date()}
								<button onclick={() => start(fragment.id)}>{m.start_now()}</button>
							{/if}
						</div>
					{/if}
				{/if}
			</div>
		{/each}
	{/each}
	{#if loading}
		<p class="muted">{m.loading()}</p>
	{:else if !posts.length}
		<p class="muted">{m.no_events()}</p>
	{/if}
	{#if more && !loading}
		<button onclick={() => load(page + 1)}>{m.load_more()}</button>
	{/if}

	<button class="primary" onclick={() => (creating = true)}>{m.create_event()}</button>
</Modal>

{#if creating}
	<Modal onclose={() => (creating = false)} title={m.create_event()}>
		<Form
			button={m.create()}
			fields={[
				{ name: 'title', label: m.title(), required: true },
				{ name: 'content', label: m.description(), type: 'textarea' },
				{ name: 'starts_at', label: m.starts_at(), type: 'datetime-local', required: true },
				{ name: 'location', label: m.location() },
				{
					name: 'channel',
					label: m.channel(),
					type: 'select',
					options: channels
						.filter((channel) => channel.type === 1)
						.map((channel) => ({ value: channel.id, label: channelName(channel.name) }))
				}
			]}
			submit={async (v) => {
				await api.communities.createEvent(community, {
					title: v.title!,
					starts_at: new Date(v.starts_at!),
					...(v.channel ? { channel_id: v.channel } : {}),
					...(v.content ? { content: v.content } : {}),
					...(v.location ? { location: v.location } : {})
				});
				creating = false;
				await load(1);
			}}
		/>
	</Modal>
{/if}

<style>
	.actions {
		display: flex;
		gap: 0.5rem;
		margin-top: 0.5rem;
	}
	.event {
		padding: 0.75rem;
		border: 1px solid var(--line);
		border-radius: 10px;
	}
</style>
