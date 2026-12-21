<script lang="ts">
	import { confirmAction } from '#lib/feedback.svelte.ts';
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import { popover } from '#lib/a11y.ts';
	import Modal from '#lib/components/Modal.svelte';
	import Search from '@lucide/svelte/icons/search';
	import Plus from '@lucide/svelte/icons/plus';
	import Check from '@lucide/svelte/icons/check';
	import Shield from '@lucide/svelte/icons/shield';
	import UserMinus from '@lucide/svelte/icons/user-minus';
	import { paginate, type OrganizationMember, type OrganizationRole } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText, hue, lines } from '#lib/text.ts';
	import { isReserved, roleName, sortRoles } from '#lib/roles.ts';
	import { session } from '#lib/session.svelte.ts';
	import Form from '#lib/components/Form.svelte';
	import Load from '#lib/components/Load.svelte';

	let { id }: { id: string } = $props();

	let query = $state('');
	let error = $state('');
	let busy = $state(false);
	let allRoles: OrganizationRole[] = [];
	let picking = $state('');
	let accessing = $state<OrganizationMember>();
	let version = $state(0);

	/** Cargos do membro: a API os manda como ids ou como objetos. */
	const roleId = (value: unknown) =>
		String(
			typeof value === 'object' && value !== null
				? ((value as { id?: unknown; role_id?: unknown }).id ??
						(value as { role_id?: unknown }).role_id)
				: value
		);
	const idsOf = (member: OrganizationMember) => (member.roles ?? []).map(roleId);

	const matches = (member: OrganizationMember) =>
		`${member.profile.username} ${member.profile.name ?? ''}`
			.toLocaleLowerCase()
			.includes(query.trim().toLocaleLowerCase());

	/** Só dá para mexer num cargo se o seu cargo mais alto (menor posição) for mais alto que ele. */
	function canManage(members: OrganizationMember[], role: OrganizationRole) {
		if (isReserved(role.position, true)) return false;
		const me = members.find((member) => member.profile.username === session.user?.username);
		const top = Math.min(
			...idsOf(me ?? ({} as OrganizationMember)).map(
				(held) => allRoles.find((r) => r.id === held)?.position ?? Infinity
			)
		);
		return top < role.position;
	}

	async function run(action: () => Promise<unknown>) {
		busy = true;
		error = '';
		try {
			await action();
		} catch (cause) {
			error = errorText(cause);
		}
		busy = false;
	}
</script>

<section class="s-section">
	<label class="search">
		<Search size={15} />
		<input bind:value={query} placeholder={m.member_search()} aria-label={m.member_search()} />
	</label>
	{#if error}<p class="error" role="alert">{error}</p>{/if}
	{#key version}
		<Load
			load={async () => {
				const [organization, members] = await Promise.all([
					api.organizations.get(id),
					Array.fromAsync(
						paginate((page, limit) => api.organizations.members.list(id, { page, limit }), {
							limit: 50
						})
					)
				]);
				allRoles = sortRoles(organization.roles);
				return { roles: allRoles, members };
			}}
		>
			{#snippet children(data, reload)}
				{const roles = $derived(data.roles as OrganizationRole[])}
				<ul class="s-list">
					{#each data.members.filter(matches) as member (member.user_id)}
						{const held = $derived(idsOf(member))}
						{const mine = $derived(roles.filter((role) => held.includes(role.id)))}
						<li class="member">
							<span class="mono avatar" style:--h={hue(member.profile.username)}>
								<AvatarContent avatar={member.profile.avatar} name={member.profile.username} />
							</span>
							<span class="s-main">
								<strong>{member.profile.name || member.profile.username}</strong>
								<small>
									@{member.profile.username}
								</small>
								<span class="pills">
									{#each mine as role (role.id)}
										<span class="pill">{roleName(role, true)}</span>
									{/each}
									<span class="picker">
										<button
											class="pill add"
											title={m.assign_role()}
											aria-label={m.assign_role()}
											aria-expanded={picking === member.user_id}
											disabled={busy}
											onclick={() => (picking = picking === member.user_id ? '' : member.user_id)}
										>
											<Plus size={12} />
										</button>
										{#if picking === member.user_id}
											<button
												class="backdrop"
												tabindex="-1"
												aria-hidden="true"
												aria-label={m.close()}
												onclick={() => (picking = '')}
											></button>
											<div class="menu" {@attach popover(() => (picking = ''))}>
												{#each roles as role (role.id)}
													{const has = $derived(held.includes(role.id))}
													<button
														aria-pressed={has}
														disabled={!canManage(data.members, role)}
														onclick={() => {
															void run(async () => {
																const members = api.organizations.members;
																await (has ? members.removeRole : members.addRole)(
																	id,
																	member.profile.username,
																	role.id
																);
																await reload();
															});
														}}
													>
														<span class="check">
															{#if has}<Check size={13} />{/if}
														</span>
														{roleName(role, true)}
													</button>
												{/each}
											</div>
										{/if}
									</span>
								</span>
							</span>
							<button
								class="ghost"
								title={m.access()}
								aria-label={`${m.access()}: @${member.profile.username}`}
								onclick={() => (accessing = member)}
							>
								<Shield size={16} />
							</button>
						</li>
					{:else}
						<li class="s-empty">{m.nothing_found()}</li>
					{/each}
				</ul>
				<div class="card">
					<Form
						title={m.invite_member()}
						button={m.send()}
						fields={[{ name: 'username', label: m.username(), prefix: '@', required: true }]}
						submit={(v) =>
							api.organizations.members
								.inviteByUsername(id, v.username!.replace(/^@/, ''))
								.then(reload)}
					/>
				</div>
			{/snippet}
		</Load>
	{/key}
</section>

{#if accessing}
	{const target = $derived(accessing)}
	<Modal onclose={() => (accessing = undefined)} title="{m.access()} · @{target.profile.username}">
		{#if target.profile.username !== session.user?.username}
			<button
				class="ghost danger kick"
				disabled={busy}
				onclick={() =>
					run(async () => {
						if (
							!(await confirmAction(m.kick_from_organization(), {
								action: m.kick_from_organization()
							}))
						)
							return;
						await api.organizations.members.remove(id, target.user_id);
						accessing = undefined;
						version++;
					})}
			>
				<UserMinus size={16} />
				{m.kick_from_organization()}
			</button>
		{/if}
		<Load
			load={() =>
				Promise.all([
					api.organizations.members.communitiesAccess(id, target.user_id),
					api.communities.mine({ organization_id: id })
				])}
		>
			{#snippet children([access, available])}
				<Form
					button={m.save()}
					fields={[
						{
							name: 'restricted',
							label: m.restricted(),
							type: 'checkbox',
							value: String(access.restricted)
						},
						{
							name: 'communities',
							label: m.communities_lines(),
							type: 'multiselect',
							options: [
								...new Set([...available.map((item) => item.name), ...access.communities])
							].map((name) => ({ value: name, label: name })),
							value: access.communities.join('\n')
						}
					]}
					submit={(v) =>
						api.organizations.members.setCommunitiesAccess(id, target.user_id, {
							restricted: v.restricted === 'true',
							communities: lines(v.communities)
						})}
				/>
			{/snippet}
		</Load>
	</Modal>
{/if}

<style>
	.member {
		align-items: flex-start;
	}
	.avatar {
		width: 2.4rem;
		height: 2.4rem;
		border-radius: 50%;
		font-size: 0.8rem;
	}
	.pills {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem;
		margin-top: 0.4rem;
	}
	.pill {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		padding: 0.1rem 0.55rem;
		border-radius: 6px;
		background: var(--bg);
		border: 1px solid var(--line);
		font-size: 0.78rem;
	}
	.pill.add {
		padding: 0.25rem 0.4rem;
		color: var(--muted);
	}
	.picker {
		position: relative;
	}
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 1;
		background: none;
		border: 0;
		cursor: default;
	}
	.menu {
		position: absolute;
		top: calc(100% + 0.3rem);
		left: 0;
		z-index: 2;
		width: 13rem;
		max-height: 16rem;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		padding: 0.3rem;
		background: var(--surface);
		border: 1px solid var(--line-strong);
		border-radius: 10px;
		box-shadow: var(--shadow);
	}
	.menu button {
		justify-content: flex-start;
		gap: 0.5rem;
		padding: 0.4rem 0.5rem;
		background: none;
		border: 0;
		border-radius: 6px;
		font-size: 0.88rem;
	}
	.menu button:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}
	.check {
		width: 0.9rem;
		display: inline-flex;
	}
	.kick {
		align-self: flex-start;
		gap: 0.4rem;
	}
	.danger {
		color: var(--danger);
	}
	.menu {
		max-width: 65vw;
	}
</style>
