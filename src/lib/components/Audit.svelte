<script lang="ts">
	import { CommunityPermission, OrganizationPermission, type AuditLog } from '@hauzdev/js';
	import { flags } from '#lib/options.ts';
	import { date, label } from '#lib/text.ts';
	import { m } from '#lib/paraglide/messages.js';
	import Load from './Load.svelte';

	let {
		load,
		scope = 'platform'
	}: { load: () => Promise<AuditLog[]>; scope?: 'community' | 'organization' | 'platform' } =
		$props();

	// Na ordem em que aparecem na tabela. "old_<campo>", quando vem, é o valor anterior.
	const fields = [
		'name',
		'role_name',
		'role_id',
		'channel_id',
		'parent_id',
		'post_id',
		'position',
		'permissions',
		'allowed_perms',
		'denied_perms',
		'color',
		'bio',
		'pronouns',
		'restricted',
		'communities',
		'status',
		'reason',
		'duration_minutes',
		'platform_role',
		'verification',
		'beta_flag',
		'quantity',
		'user_count',
		'report_id',
		'request_id',
		'punishment_id',
		'invite_id',
		'target_user_id',
		'target_profile_id',
		'target_organization_id',
		'target_community_id'
	];

	const permissions = () =>
		flags(scope === 'organization' ? OrganizationPermission : CommunityPermission);

	function format(field: string, value: unknown): string {
		if (value === undefined || value === null || value === '') return '—';
		if (field.endsWith('perms') || field === 'permissions') {
			const mask = BigInt(value as number);
			const names = permissions()
				.filter(({ bit }) => (mask & BigInt(bit)) !== 0n)
				.map((flag) => flag.label);
			return names.join(', ') || '—';
		}
		// Códigos (situação, verificação, cargo...) aparecem com o nome traduzido.
		if (['status', 'verification', 'platform_role', 'beta_flag'].includes(field))
			return label('enum', value as string);
		if (field === 'color') return `#${Number(value).toString(16).padStart(6, '0')}`;
		if (Array.isArray(value)) return value.join(', ') || '—';
		if (typeof value === 'boolean') return value ? '✓' : '✗';
		return typeof value === 'object' ? JSON.stringify(value) : String(value as string | number);
	}

	function rows(log: AuditLog) {
		const data = log as unknown as Record<string, unknown>;
		return fields.flatMap((field) => {
			const value = data[field];
			const old = data[`old_${field}`];
			if (value === undefined && old === undefined) return [];
			// O nome fica mesmo sem mudar: diz de qual cargo ou canal se trata.
			if (field !== 'name' && old !== undefined && JSON.stringify(old) === JSON.stringify(value))
				return [];
			return [
				{
					field,
					before: old === undefined ? undefined : format(field, old),
					after: format(field, value)
				}
			];
		});
	}

	const author = (log: AuditLog) => {
		const profile = log.author as { username?: string } | undefined;
		return profile?.username ? `@${profile.username}` : `#${log.author_id}`;
	};
</script>

<Load {load}>
	{#snippet children(logs)}
		{#each logs as log (log.id)}
			{const details = $derived(rows(log))}
			{const changed = $derived(details.some((row) => row.before !== undefined))}
			<div class="card">
				<div class="row head">
					<span class="grow">
						<strong>{author(log)}</strong>
						· {label('audit', log.action ?? String(log.action_flag))}
						{#if log.target_username}· @{log.target_username}{/if}
					</span>
					<small class="muted">{date(log.created_at)}</small>
				</div>
				{#if details.length}
					<table>
						{#if changed}
							<thead>
								<tr>
									<td></td><th scope="col">{m.audit_before()}</th><th scope="col">
										{m.audit_after()}
									</th>
								</tr>
							</thead>
						{/if}
						<tbody>
							{#each details as row (row.field)}
								<tr>
									<th scope="row">{label('auditField', row.field)}</th>
									{#if changed}<td>{row.before ?? '—'}</td>{/if}
									<td>{row.after}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				{/if}
			</div>
		{:else}
			<p class="empty-state">{m.empty()}</p>
		{/each}
	{/snippet}
</Load>

<style>
	/* Em telas estreitas a data desce para baixo da ação, em vez de espremer o texto. */
	.head .grow {
		flex: 1 1 20rem;
	}
	table {
		width: 100%;
		/* Colunas iguais em todos os cartões: os valores ficam alinhados de um para o outro. */
		table-layout: fixed;
		border-collapse: collapse;
		font-size: 0.875rem;
	}
	tbody th {
		width: min(12rem, 40%);
		font-weight: 500;
		color: var(--muted);
	}
	th,
	td {
		padding: 0.25rem 0.5rem 0.25rem 0;
		text-align: left;
		vertical-align: top;
		overflow-wrap: anywhere;
	}
</style>
