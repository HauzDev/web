<script lang="ts">
	import { CommunityPermission, hasPermission, OrganizationPermission } from '@hauzdev/js';
	import { idOf } from '#lib/acting.ts';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { organizationCan, session } from '#lib/session.svelte.ts';
	import Audit from '#lib/components/Audit.svelte';

	/** As comunidades em que meus cargos permitem ver a auditoria. */
	let communities = $state<string[]>([]);
	$effect(() => {
		const names = session.communities.map((community) => community.name);
		void Promise.all(
			names.map(async (name) => {
				try {
					const mine = (await api.communities.get(name)).me?.roles ?? [];
					const roles = mine.length ? await api.communities.roles.list(name) : [];
					const mask = roles
						.filter((role) => mine.includes(role.id))
						.reduce((total, role) => total | role.permissions, 0);
					return hasPermission(mask, CommunityPermission.ViewAudit) ? name : undefined;
				} catch {
					return undefined;
				}
			})
		).then((found) => (communities = found.filter((name) => name !== undefined)));
	});

	const organizationId = $derived(
		session.organization && organizationCan(OrganizationPermission.ViewAudit)
			? idOf(session.organization)
			: undefined
	);

	const scopes = $derived([
		...(session.staff ? [{ id: 'platform', label: m.audit_platform() }] : []),
		...(organizationId ? [{ id: 'organization', label: m.settings_organization() }] : []),
		...communities.map((name) => ({ id: `c/${name}`, label: `c/${name}` }))
	]);

	let chosen = $state('');
	const scope = $derived(
		scopes.some((item) => item.id === chosen) ? chosen : (scopes[0]?.id ?? '')
	);
</script>

{#if scopes.length > 1}
	<div class="scopes" role="group" aria-label={m.audit()}>
		{#each scopes as item (item.id)}
			<button
				type="button"
				class="chip"
				aria-pressed={scope === item.id}
				onclick={() => (chosen = item.id)}
			>
				{item.label}
			</button>
		{/each}
	</div>
{/if}
{#key scope}
	{#if scope === 'platform'}
		<Audit load={() => api.moderation.auditLogs({ limit: 50 })} />
	{:else if scope === 'organization' && organizationId}
		<Audit scope="organization" load={() => api.organizations.auditLogs(organizationId)} />
	{:else if scope}
		<Audit scope="community" load={() => api.communities.auditLogs(scope.slice(2))} />
	{:else}
		<p class="empty-state">{m.empty()}</p>
	{/if}
{/key}

<style>
	/* De qual registro: plataforma, organização ou cada comunidade. */
	.scopes {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.chip {
		min-height: 2rem;
		padding: 0.3rem 0.8rem;
		border-radius: 99px;
		font-size: 0.85rem;
		color: var(--muted);
	}
	.chip[aria-pressed='true'] {
		background: var(--accent-soft);
		border-color: var(--accent);
		color: var(--accent-text);
	}
</style>
