<script lang="ts">
	import { hasPermission, OrganizationPermission, type OrganizationSummary } from '@hauzdev/js';
	import { page } from '$app/state';
	import { idOf } from '#lib/acting.ts';
	import { api } from '#lib/api.ts';
	import Load from '#lib/components/Load.svelte';
	import Page from '#lib/components/Page.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { requireLogin, session } from '#lib/session.svelte.ts';
	import { track } from '#lib/telemetry.ts';
	import TokenBox from './TokenBox.svelte';
	import AppManager from './AppManager.svelte';
	import AppSettings from './AppSettings.svelte';

	$effect(() => track({ type: 'page', name: 'apps' }));

	/** Organizações em que a pessoa gerencia apps (sem a máscara na resposta, a API decide). */
	const organizations = $derived(
		session.organizations.filter(
			(organization: OrganizationSummary) =>
				idOf(organization) !== undefined &&
				(organization.permissions === undefined ||
					hasPermission(organization.permissions, OrganizationPermission.ManageApps))
		)
	);
	// A organização é sempre escolhida: a que está agindo, ou a primeira.
	let chosen = $state('');
	const fromUrl = $derived(
		organizations.find(
			(item) => item.profile.username === page.url.searchParams.get('organization')
		)
	);
	const organizationId = $derived(
		organizations.find((item) => idOf(item) === chosen)
			? chosen
			: ((fromUrl ? idOf(fromUrl) : undefined) ?? idOf(organizations[0]!) ?? '')
	);
	/** Sem a máscara na resposta, quem decide é a API. */
	const canReset = $derived.by(() => {
		const permissions = organizations.find((item) => idOf(item) === organizationId)?.permissions;
		return (
			permissions === undefined || hasPermission(permissions, OrganizationPermission.ResetAppTokens)
		);
	});
	let refresh = $state(0);
	let token = $state('');
	let creating = $state(false);
</script>

<Page title={m.apps()}>
	{#if session.status !== 'ready'}
		<div class="card">
			<button class="primary" onclick={requireLogin}>{m.apps()}</button>
		</div>
	{:else if !organizations.length}
		<p class="empty-state">{m.apps_no_organization()}</p>
	{:else}
		<p class="muted">{m.apps_desc()}</p>
		<div class="card">
			<label class="field">
				<span>{m.organizations()}</span>
				<select value={organizationId} onchange={(event) => (chosen = event.currentTarget.value)}>
					{#each organizations as organization (idOf(organization))}
						<option value={idOf(organization)}>
							{organization.profile.name || organization.profile.username}
						</option>
					{/each}
				</select>
			</label>
		</div>
		{#key organizationId}
			{#if token}<TokenBox {token} />{/if}
			<Load load={() => api.apps.listByOrganization(organizationId, { limit: 50 })} {refresh}>
				{#snippet children(apps, reload)}
					{#each apps as app (app.id)}
						<AppManager {app} {canReset} onchange={reload} />
					{:else}
						<p class="empty-state">{m.empty()}</p>
					{/each}
				{/snippet}
			</Load>
			<div class="actions">
				<button class="primary" onclick={() => (creating = true)}>{m.create_app()}</button>
			</div>
			{#if creating}
				<AppSettings
					{organizationId}
					{canReset}
					onclose={() => (creating = false)}
					onchange={() => Promise.resolve(void refresh++)}
					oncreated={(created) => (token = created)}
				/>
			{/if}
		{/key}
	{/if}
</Page>

<style>
	.actions {
		display: flex;
		justify-content: flex-end;
	}
</style>
