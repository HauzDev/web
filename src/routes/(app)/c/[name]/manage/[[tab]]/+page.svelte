<script lang="ts">
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import Trash from '@lucide/svelte/icons/trash';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { error } from '@sveltejs/kit';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { hue } from '#lib/text.ts';
	import RoleEditor from '#lib/components/RoleEditor.svelte';
	import SettingsShell from '#lib/components/SettingsShell.svelte';
	import { getCommunity } from '../../context';
	import RulesEditor from '#lib/components/RulesEditor.svelte';
	import Overview from './Overview.svelte';
	import Members from './Members.svelte';
	import Requests from './Requests.svelte';
	import Bans from './Bans.svelte';
	import Apps from './Apps.svelte';
	import Moderation from './Moderation.svelte';
	import DeleteCommunity from './DeleteCommunity.svelte';

	const context = getCommunity();
	let name = $derived(context.community.name);
	const tabs = [
		'overview',
		'rules',
		'roles',
		'members',
		'requests',
		'bans',
		'apps',
		'reports',
		'danger'
	];
	let tab = $derived(page.params.tab || 'overview');
	if (!tabs.includes(page.params.tab || 'overview')) error(404);

	const base = $derived(`/c/${encodeURIComponent(name)}/manage`);
	function open(id: string) {
		// O foco fica onde está: a tela de configurações decide para onde ele vai.
		// Rolar entre seções não enche o histórico.
		void goto(href(id === 'overview' ? base : `${base}/${id}`), {
			reset: false,
			replaceState: true
		});
	}
</script>

<SettingsShell
	bind:tab={() => tab, open}
	onclose={() => void goto(href(`/c/${encodeURIComponent(name)}`))}
	groups={[
		{
			title: m.community_settings(),
			items: [
				{ id: 'overview', label: m.overview() },
				{ id: 'rules', label: m.rules() },
				{ id: 'roles', label: m.roles() }
			]
		},
		{
			title: m.members(),
			items: [
				{ id: 'members', label: m.members() },
				{ id: 'requests', label: m.join_requests() },
				{ id: 'bans', label: m.bans() },
				{ id: 'apps', label: m.apps() }
			]
		},
		{
			title: m.group_moderation(),
			items: [{ id: 'reports', label: m.reports() }]
		},
		{ items: [{ id: 'danger', label: m.delete_community(), icon: Trash, danger: true }] }
	]}
>
	{#snippet header()}
		<div class="who">
			<span class="mono" style:--h={hue(name)}>
				<AvatarContent avatar={context.community.avatar} {name} />
			</span>
			<strong>c/{name}</strong>
		</div>
	{/snippet}

	{#snippet children(section: string)}
		{#if section === 'overview'}
			<Overview community={context.community} onchange={context.reload} />
		{:else if section === 'rules'}
			<RulesEditor community={name} />
		{:else if section === 'roles'}
			<RoleEditor community={name} />
		{:else if section === 'members'}
			<Members community={name} />
		{:else if section === 'requests'}
			<Requests community={name} />
		{:else if section === 'bans'}
			<Bans community={name} />
		{:else if section === 'apps'}
			<Apps community={name} />
		{:else if section === 'reports'}
			<Moderation community={name} />
		{:else}
			<DeleteCommunity community={name} />
		{/if}
	{/snippet}
</SettingsShell>

<style>
	.who {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		min-width: 0;
	}
	.who .mono {
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 10px;
		font-size: 0.8rem;
	}
	.who strong {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
</style>
