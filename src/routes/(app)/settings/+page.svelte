<script lang="ts">
	import { confirmAction } from '#lib/feedback.svelte.ts';
	import { page } from '$app/state';
	import LogOut from '@lucide/svelte/icons/log-out';
	import Trash from '@lucide/svelte/icons/trash';
	import { OrganizationPermission } from '@hauzdev/js';
	import { activeSlot } from '#lib/accounts.ts';
	import { removeAccount } from '#lib/switch.ts';
	import { idOf } from '#lib/acting.ts';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { organizationCan, session } from '#lib/session.svelte.ts';
	import { track } from '#lib/telemetry.ts';
	import AccountMenu from '#lib/components/AccountMenu.svelte';
	import RoleEditor from '#lib/components/RoleEditor.svelte';
	import SettingsShell, { type SettingsGroup } from '#lib/components/SettingsShell.svelte';
	import MyAccount from './MyAccount.svelte';
	import Profile from './Profile.svelte';
	import Appearance from './Appearance.svelte';
	import Language from './Language.svelte';
	import { goto } from '$app/navigation';
	import Privacy from './Privacy.svelte';
	import Acknowledgments from './Acknowledgments.svelte';
	import Notifications from './Notifications.svelte';
	import Security from './Security.svelte';
	import Sessions from './Sessions.svelte';
	import Verification from './Verification.svelte';
	import Integrations from './Integrations.svelte';
	import Invites from './Invites.svelte';
	import Blocked from './Blocked.svelte';
	import DeleteAccount from './DeleteAccount.svelte';
	import DeleteOrganization from './DeleteOrganization.svelte';
	import Affiliation from './Affiliation.svelte';
	import OrganizationLinks from './OrganizationLinks.svelte';
	import OrganizationMembers from './OrganizationMembers.svelte';

	// ?tab= abre direto numa seção (ex.: o botão da notificação de convite).
	let tab = $state(
		// Segundo fator agora fica em "Minha conta".
		(() => {
			const wanted = page.url.searchParams.get('tab') ?? 'profile';
			return wanted === 'security' ? 'account' : wanted;
		})()
	);
	const organization = $derived(session.organization);
	const organizationId = $derived(organization ? idOf(organization) : undefined);
	$effect(() => track({ type: 'page', name: `settings/${tab}` }));

	const userGroups: SettingsGroup[] = [
		{
			title: m.settings_user(),
			items: [
				{
					id: 'profile',
					label: m.my_profile(),
					keywords: [
						m.name(),
						m.username(),
						m.bio(),
						m.pronouns(),
						m.change_avatar(),
						m.change_banner(),
						m.edit_socials()
					]
				},
				{
					id: 'account',
					label: m.my_account(),
					keywords: [m.username(), m.email(), m.password(), m.two_factor(), m.passkeys()]
				},
				{
					id: 'privacy',
					label: m.privacy(),
					keywords: [
						m.private_account(),
						m.hide_achievements(),
						m.comments_from(),
						m.telemetry(),
						m.allow_org_invites(),
						m.indexing(),
						m.trusted_domains()
					]
				},
				{
					id: 'acknowledgments',
					label: m.acknowledgments(),
					keywords: [m.ack_comments_from(), m.acks_from()]
				},
				{
					id: 'appearance',
					label: m.appearance(),
					keywords: [
						m.accent_color(),
						m.custom_color(),
						m.gradient(),
						m.theme_base(),
						m.theme_dark(),
						m.theme_light()
					]
				},
				{ id: 'language', label: m.language() },
				{
					id: 'notifications',
					label: m.notifications(),
					keywords: [
						m.email_title(),
						m.email_digest(),
						m.browser_title(),
						m.col_app(),
						m.col_browser()
					]
				}
			]
		},
		{
			title: m.security(),
			items: [
				{
					id: 'sessions',
					label: m.sessions(),
					keywords: [m.current_session(), m.end_others(), m.end_session()]
				}
			]
		},
		{
			title: m.activity(),
			items: [
				{
					id: 'verification',
					label: m.verification(),
					keywords: [m.full_name(), m.proof(), m.links()]
				},
				{
					id: 'integrations',
					label: m.github_integrations(),
					keywords: [m.github_repository(), m.github_setup()]
				},
				{ id: 'invites', label: m.invites(), keywords: [m.generate_code(), m.copy_link()] },
				{ id: 'blocked', label: m.blocked(), keywords: [m.muted_title(), m.unblock()] },
				{ id: 'apps', label: m.apps(), run: () => void goto(href('/apps')) },
				{ id: 'history', label: m.history(), run: () => void goto(href('/viewed')) }
			]
		},
		{
			items: [
				{ id: 'credits', label: m.credits(), run: () => void goto(href('/credits')) },
				{ id: 'logout', label: m.logout(), icon: LogOut, danger: true, run: logout },
				{ id: 'delete', label: m.delete_account(), icon: Trash, danger: true }
			]
		}
	];

	// Cada aba aparece só para quem tem a permissão que a API exige.
	const organizationGroups = $derived<SettingsGroup[]>([
		{
			title: m.settings_organization(),
			items: [
				{
					id: 'profile',
					label: m.profile(),
					keywords: [m.name(), m.username(), m.bio(), m.edit_socials()]
				},
				{ id: 'appearance', label: m.appearance(), keywords: [m.accent_color(), m.gradient()] },
				{ id: 'history', label: m.history(), run: () => void goto(href('/viewed')) },
				...(organizationCan(OrganizationPermission.ManagePrivacy)
					? [{ id: 'privacy', label: m.privacy() }]
					: []),
				...(organizationCan(OrganizationPermission.ApproveAcknowledgments)
					? [{ id: 'acknowledgments', label: m.acknowledgments() }]
					: []),
				...(organizationCan(OrganizationPermission.Friendships)
					? [{ id: 'blocked', label: m.blocked() }]
					: []),
				...(organizationCan(OrganizationPermission.EditProfile)
					? [
							{ id: 'notifications', label: m.notifications() },
							{ id: 'integrations', label: m.github_integrations() }
						]
					: []),
				...(organizationCan(OrganizationPermission.ManageMembers)
					? [
							{ id: 'members', label: m.members() },
							{ id: 'organizations', label: m.member_organizations() }
						]
					: []),
				...(organizationCan(OrganizationPermission.ManageRoles)
					? [{ id: 'roles', label: m.roles() }]
					: []),
				...(organizationCan(OrganizationPermission.ManageApps)
					? [{ id: 'apps', label: m.apps(), run: () => void goto(href('/apps')) }]
					: [])
			]
		},
		{
			items: [{ id: 'delete', label: m.delete_organization(), icon: Trash, danger: true }]
		}
	]);
	const groups = $derived(organization ? organizationGroups : userGroups);

	function close() {
		if (history.length > 1) history.back();
		else window.location.assign(href('/app'));
	}

	async function logout() {
		if (!(await confirmAction(m.logout(), { action: m.logout() }))) return;
		await removeAccount(activeSlot());
	}
</script>

<SettingsShell bind:tab onclose={close} {groups}>
	{#snippet header()}
		<AccountMenu settings />
	{/snippet}

	{#snippet children(section: string)}
		{#if section === 'appearance'}
			<Appearance />
		{:else if organization}
			{#if !organizationId}
				<p class="muted">{m.no_organization_id()}</p>
			{:else if section === 'profile'}
				<Profile />
				{#if organizationCan(OrganizationPermission.EditProfile)}<Affiliation />{/if}
			{:else if section === 'privacy' && organizationCan(OrganizationPermission.ManagePrivacy)}
				<Privacy />
			{:else if section === 'acknowledgments' && organizationCan(OrganizationPermission.ApproveAcknowledgments)}
				<Acknowledgments />
			{:else if section === 'blocked' && organizationCan(OrganizationPermission.Friendships)}
				<Blocked />
			{:else if section === 'notifications' && organizationCan(OrganizationPermission.EditProfile)}
				<Notifications />
			{:else if section === 'integrations' && organizationCan(OrganizationPermission.EditProfile)}
				<Integrations />
			{:else if section === 'organizations'}
				<OrganizationLinks id={organizationId} />
			{:else if section === 'members'}
				<OrganizationMembers id={organizationId} />
			{:else if section === 'roles'}
				<RoleEditor organization={organizationId} />
			{:else if section === 'delete'}
				<DeleteOrganization id={organizationId} />
			{/if}
		{:else if section === 'language'}
			<Language />
		{:else if section === 'account'}
			<MyAccount />
			<Security />
		{:else if section === 'profile'}
			<Profile />
			<Affiliation />
		{:else if section === 'privacy'}
			<Privacy />
		{:else if section === 'acknowledgments'}
			<Acknowledgments />
		{:else if section === 'notifications'}
			<Notifications />
		{:else if section === 'sessions'}
			<Sessions />
		{:else if section === 'verification'}
			<Verification />
		{:else if section === 'integrations'}
			<Integrations />
		{:else if section === 'invites'}
			<Invites />
		{:else if section === 'blocked'}
			<Blocked />
		{:else if section === 'delete'}
			<DeleteAccount />
		{/if}
	{/snippet}
</SettingsShell>
