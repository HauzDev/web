<script lang="ts">
	import { ApiError } from '@hauzdev/js';
	import { activeSlot } from '#lib/accounts.ts';
	import { idOf, rememberId } from '#lib/acting.ts';
	import { switchTo } from '#lib/switch.ts';
	import { api } from '#lib/api.ts';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { hue, label } from '#lib/text.ts';
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import Action from '#lib/components/Action.svelte';
	import Form from '#lib/components/Form.svelte';
	import Load from '#lib/components/Load.svelte';
	import Page from '#lib/components/Page.svelte';
	let needsSecondFactor = $state(false);
	/** A organização é gerenciada nas configurações, agindo como ela. */
	function manage(id: string, username: string) {
		void switchTo(activeSlot(), href('/settings'), { id, username });
	}
</script>

<Page title={m.organizations()}>
	<Load load={() => api.organizations.list()}>
		{#snippet children(organizations)}
			{#each organizations as organization (organization.profile.username)}
				{const id = $derived(idOf(organization))}
				<div class="card row">
					<a class="grow who" href={href(`/u/${organization.profile.username}`)}>
						<span class="mono avatar" style:--h={hue(organization.profile.username)}>
							<AvatarContent
								avatar={organization.profile.avatar}
								name={organization.profile.name || organization.profile.username}
								size={64}
							/>
						</span>
						<span class="names">
							<strong>{organization.profile.name || organization.profile.username}</strong>
							<small class="muted">@{organization.profile.username}</small>
						</span>
					</a>
					{#if id}
						<button type="button" onclick={() => manage(id, organization.profile.username)}>
							{m.manage()}
						</button>
					{/if}
				</div>
			{:else}
				<p class="empty-state">{m.empty()}</p>
			{/each}
		{/snippet}
	</Load>
	<h2>{m.organization_invites()}</h2>
	<Load load={() => api.organizations.invites({ limit: 50 })}>
		{#snippet children(invites, reload)}
			{#each invites as invite (invite.organization_id)}
				<div class="card row">
					<a class="grow" href={href(`/u/${invite.profile.username}`)}>
						{invite.profile.name || invite.profile.username}
					</a>
					<Action
						label={m.accept()}
						run={async () => {
							await api.organizations.members.invite(invite.organization_id, invite.user_id);
							// Remonta a tela: a lista de organizações e o seletor de conta mudam juntos.
							await switchTo(activeSlot(), href('/organizations'));
						}}
					/>
					<Action
						label={m.reject()}
						confirm
						run={async () => {
							await api.organizations.members.remove(invite.organization_id, invite.user_id);
							await reload();
						}}
					/>
				</div>
			{:else}
				<p class="empty-state">{m.empty()}</p>
			{/each}
		{/snippet}
	</Load>
	<div class="card">
		<Form
			title={m.create_organization()}
			button={m.create()}
			fields={[
				{ name: 'username', label: m.username(), required: true },
				{ name: 'name', label: m.name() },
				{ name: 'bio', label: m.bio(), type: 'textarea' }
			]}
			submit={async (v) => {
				needsSecondFactor = false;
				const result = await api.organizations
					.create({
						username: v.username!,
						...(v.name ? { name: v.name } : {}),
						...(v.bio ? { bio: v.bio } : {})
					})
					.catch((error: unknown) => {
						needsSecondFactor =
							error instanceof ApiError && error.reason === 'SECOND_FACTOR_REQUIRED';
						throw error;
					});
				if ('id' in result) {
					rememberId(v.username!, result.id);
					manage(result.id, v.username!);
				}
			}}
		/>
		{#if needsSecondFactor}
			<a class="button" href={href('/settings?tab=security')}>{m.setup_second_factor()}</a>
		{/if}
	</div>
	<h2>{m.my_requests()}</h2>
	<Load load={() => api.organizations.requests()}>
		{#snippet children(requests)}
			{#each requests as request (request.id)}
				<div class="card">
					@{request.username} · {label('enum', request.status)}
					{#if request.note}<p>{request.note}</p>{/if}
				</div>
			{:else}
				<p class="empty-state">{m.empty()}</p>
			{/each}
		{/snippet}
	</Load>
</Page>

<style>
	.who {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-width: 0;
	}
	.avatar {
		width: 2.5rem;
		height: 2.5rem;
		font-size: 0.85rem;
	}
	.names {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	/* Seções dentro da página: abaixo do título dela na hierarquia. */
	h2 {
		margin: 1rem 0 0;
		font-size: 1.05rem;
	}
</style>
