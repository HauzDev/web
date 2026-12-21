<script lang="ts">
	import { confirmAction } from '#lib/feedback.svelte.ts';
	import type { ReportStatus } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { date, label } from '#lib/text.ts';
	import Action from '#lib/components/Action.svelte';
	import Form, { type Field, type Values } from '#lib/components/Form.svelte';
	import BetaFlags from '#lib/components/BetaFlags.svelte';
	import Load from '#lib/components/Load.svelte';
	import Page from '#lib/components/Page.svelte';
	import ReportHistory from '#lib/components/ReportHistory.svelte';
	import Reports from '#lib/components/Reports.svelte';
	import { page } from '$app/state';
	import { session } from '#lib/session.svelte.ts';
	import AuditView from './AuditView.svelte';
	import UserHistory from './UserHistory.svelte';

	// A auditoria vale para todos (comunidades e organizações que a pessoa administra);
	// as outras abas são só da equipe da plataforma.
	const tabs = $derived([
		...(session.staff
			? [
					{ id: 'reports', label: m.reports() },
					{ id: 'users', label: m.members() },
					{ id: 'content', label: m.restore_post() },
					{ id: 'organizations', label: m.organizations() },
					{ id: 'communities', label: m.communities() },
					{ id: 'requests', label: m.org_requests() },
					{ id: 'verifications', label: m.verification_requests() }
				]
			: []),
		{ id: 'audit', label: m.audit() }
	]);
	let chosen = $state(page.url.searchParams.get('tab') ?? '');
	const tab = $derived(tabs.some((item) => item.id === chosen) ? chosen : tabs[0]!.id);
	let recalculated = $state<number>();

	async function recalculateReputation() {
		recalculated = undefined;
		const result = await api.moderation.recalculateReputation();
		recalculated = result.recalculated;
	}

	const reason: Field = { name: 'reason', label: m.reason(), required: true };
	const duration: Field = { name: 'duration', label: m.duration(), type: 'number' };
	const post: Field = { name: 'post', label: m.post_id(), required: true };
	const quantity: Field = { name: 'quantity', label: m.quantity(), type: 'number', value: '1' };
	const minutes = (v: Values) => (v.duration ? { duration_minutes: Number(v.duration) } : {});
</script>

<Page title={m.moderation()} {tabs} bind:tab={() => tab, (id) => (chosen = id)}>
	{#if tab === 'audit'}
		<AuditView />
	{:else if tab === 'reports'}
		<Reports
			load={(status) => api.moderation.reports({ status })}
			handle={(id, body) => api.moderation.handleReport(id, body)}
		/>
		<!-- As já tratadas ficam abaixo das abertas, num bloco à parte. -->
		<section class="history" aria-labelledby="report-history">
			<h2 id="report-history">{m.history()}</h2>
			<!-- CLOSED (acatadas e recusadas) ainda não está no tipo da lib. -->
			<ReportHistory
				load={(page) =>
					api.moderation.reports({ status: 'CLOSED' as ReportStatus, page, limit: 20 })}
			/>
		</section>
	{:else if tab === 'users'}
		<p class="muted">{m.moderation_hint()}</p>
		<UserHistory />
		<div class="card">
			<Form
				title={m.invite_all()}
				button={m.create()}
				fields={[quantity]}
				submit={(v) => api.moderation.createInvitesForAll(Number(v.quantity ?? 1))}
			/>
		</div>
		<BetaFlags />
		<div class="card stack">
			<Action label={m.recalculate_reputation()} run={recalculateReputation} confirm />
			{#if recalculated !== undefined}
				<small class="muted" role="status">
					{m.reputation_recalculated({ count: recalculated })}
				</small>
			{/if}
		</div>
	{:else if tab === 'content'}
		<div class="card">
			<Form
				button={m.restore_post()}
				fields={[post, reason]}
				submit={(v) => api.moderation.restorePost(v.post!, v.reason!)}
			/>
		</div>
	{:else if tab === 'organizations'}
		<Load load={() => api.moderation.organizations({ limit: 50 })}>
			{#snippet children(items, reload)}
				{#each items as item (item.id)}
					<details class="card">
						<summary>@{item.profile.username} {item.suspended ? `· ${m.suspend()}` : ''}</summary>
						<Form
							button={item.suspended ? m.unsuspend() : m.suspend()}
							fields={item.suspended ? [reason] : [reason, duration]}
							submit={(v) =>
								(item.suspended
									? api.moderation.unsuspendOrganization(item.id, v.reason!)
									: api.moderation.suspendOrganization(item.id, {
											reason: v.reason!,
											...minutes(v)
										})
								).then(reload)}
						/>
					</details>
				{/each}
			{/snippet}
		</Load>
	{:else if tab === 'communities'}
		<Load load={() => api.moderation.communities({ limit: 50 })}>
			{#snippet children(items, reload)}
				{#each items as item (item.name)}
					<details class="card">
						<summary>c/{item.name} {item.suspended ? `· ${m.suspend()}` : ''}</summary>
						<div class="stack">
							<Form
								button={item.suspended ? m.unsuspend() : m.suspend()}
								fields={item.suspended ? [reason] : [reason, duration]}
								submit={(v) =>
									(item.suspended
										? api.moderation.unsuspendCommunity(item.name, v.reason!)
										: api.moderation.suspendCommunity(item.name, {
												reason: v.reason!,
												...minutes(v)
											})
									).then(reload)}
							/>
							<Form
								button={m.delete_community()}
								fields={[reason]}
								submit={async (v) => {
									if (!(await confirmAction(m.are_you_sure()))) return;
									await api.moderation.removeCommunity(item.name, v.reason!);
									await reload();
								}}
							/>
						</div>
					</details>
				{/each}
			{/snippet}
		</Load>
	{:else if tab === 'requests'}
		<Load load={() => api.moderation.organizationRequests({ status: 'PENDING' })}>
			{#snippet children(items, reload)}
				{#each items as item (item.id)}
					<div class="card row">
						<span class="grow">@{item.username} · {date(item.created_at)}<br />{item.bio}</span>
						{#each ['APPROVED', 'REJECTED'] as const as status (status)}
							<Action
								label={status === 'APPROVED' ? m.approve() : m.reject()}
								run={() =>
									api.moderation.reviewOrganizationRequest(item.id, { status }).then(reload)}
							/>
						{/each}
					</div>
				{:else}
					<p class="empty-state">{m.empty()}</p>
				{/each}
			{/snippet}
		</Load>
	{:else if tab === 'verifications'}
		<Load load={() => api.moderation.verificationRequests({ status: 'PENDING' })}>
			{#snippet children(items, reload)}
				{#each items as item (item.id)}
					<div class="card stack">
						<strong>{item.full_name} (@{item.username})</strong>
						<p>{item.message}</p>
						<p>{item.proof}</p>
						<code>{item.links.join(' ')}</code>
						<small class="muted">{label('enum', item.status)} · {date(item.created_at)}</small>
						<div class="row">
							{#each ['APPROVED', 'REJECTED'] as const as status (status)}
								<Action
									label={status === 'APPROVED' ? m.approve() : m.reject()}
									run={() =>
										api.moderation.reviewVerificationRequest(item.id, { status }).then(reload)}
								/>
							{/each}
						</div>
					</div>
				{:else}
					<p class="empty-state">{m.empty()}</p>
				{/each}
			{/snippet}
		</Load>
	{/if}
</Page>

<style>
	.history {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin-top: 1.5rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--line);
	}
	.history h2 {
		margin: 0;
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--muted);
	}
</style>
