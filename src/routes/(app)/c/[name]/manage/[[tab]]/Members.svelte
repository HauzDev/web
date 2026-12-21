<script lang="ts">
	import { getCommunity } from '../../context';
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import { popover } from '#lib/a11y.ts';
	import Modal from '#lib/components/Modal.svelte';
	import Search from '@lucide/svelte/icons/search';
	import Plus from '@lucide/svelte/icons/plus';
	import X from '@lucide/svelte/icons/x';
	import Gavel from '@lucide/svelte/icons/gavel';
	import type { CommunityMember, CommunityRole } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { date, errorText, hue } from '#lib/text.ts';
	import { isReserved, roleColor, roleName, sortRoles } from '#lib/roles.ts';
	import MemberCard from '#lib/components/MemberCard.svelte';
	import Form, { type Values } from '#lib/components/Form.svelte';

	let { community }: { community: string } = $props();

	const actions = ['kick', 'ban', 'unban', 'mute', 'unmute'] as const;

	let roles = $state<CommunityRole[]>([]);
	let members = $state<CommunityMember[]>([]);
	let loaded = $state(false);
	let error = $state('');
	let query = $state('');
	/** Membro com o seletor de cargos aberto. */
	let picking = $state('');
	let moderating = $state<CommunityMember>();
	/** Membro com o perfil aberto. */
	let viewing = $state<CommunityMember>();

	let sorted = $derived(sortRoles(roles));
	let shown = $derived(
		members.filter((member) =>
			`${member.profile.username} ${member.profile.name ?? ''}`
				.toLocaleLowerCase()
				.includes(query.trim().toLocaleLowerCase())
		)
	);

	async function load() {
		error = '';
		try {
			[roles, members] = await Promise.all([
				api.communities.roles.list(community),
				api.communities.members.list(community)
			]);
			loaded = true;
		} catch (cause) {
			error = errorText(cause);
		}
	}

	async function setRole(member: CommunityMember, role: CommunityRole, add: boolean) {
		const username = member.profile.username;
		if (add && isReserved(role.position)) return;
		try {
			await api.communities.members[add ? 'addRole' : 'removeRole'](community, username, {
				role_id: role.id
			});
			member.roles = add
				? [...(member.roles ?? []), role.id]
				: (member.roles ?? []).filter((id) => id !== role.id);
		} catch (cause) {
			error = errorText(cause);
		}
	}

	const body = (v: Values) => (v.reason ? { reason: v.reason } : {});

	void load();
	const context = getCommunity();
</script>

<section class="s-section">
	<label class="search">
		<Search size={15} />
		<input bind:value={query} placeholder={m.member_search()} aria-label={m.member_search()} />
	</label>
	{#if error}<p class="error" role="alert">{error}</p>{/if}
	{#if !loaded && !error}<p role="status" class="loading">{m.loading()}</p>{/if}
	{#if loaded}
		<ul class="s-list">
			{#each shown as member (member.profile.username)}
				{const mine = $derived(sorted.filter((role) => member.roles?.includes(role.id)))}
				{const others = $derived(
					sorted.filter((role) => !member.roles?.includes(role.id) && !isReserved(role.position))
				)}
				<li class="member">
					<span class="mono avatar" style:--h={hue(member.profile.username)}>
						<AvatarContent avatar={member.profile.avatar} name={member.profile.username} />
					</span>
					<span class="s-main">
						<button type="button" class="name" onclick={() => (viewing = member)}>
							{member.profile.name || member.profile.username}
						</button>
						<small>
							@{member.profile.username} · {m.joined_on({ date: date(member.joined_at) })}
						</small>
						<span class="pills">
							{#each mine as role (role.id)}
								<span class="pill" style:--c={roleColor(role)}>
									<button
										class="dot"
										title={m.remove_role()}
										aria-label={`${m.remove_role()}: ${roleName(role)}`}
										onclick={() => setRole(member, role, false)}
									>
										<X size={10} />
									</button>
									{roleName(role)}
								</span>
							{/each}
							{#if others.length}
								<span class="picker">
									<button
										class="pill add"
										title={m.assign_role()}
										aria-label={m.assign_role()}
										aria-expanded={picking === member.profile.username}
										onclick={() =>
											(picking =
												picking === member.profile.username ? '' : member.profile.username)}
									>
										<Plus size={12} />
									</button>
									{#if picking === member.profile.username}
										<button
											class="backdrop"
											tabindex="-1"
											aria-hidden="true"
											aria-label={m.close()}
											onclick={() => (picking = '')}
										></button>
										<div class="menu" {@attach popover(() => (picking = ''))}>
											{#each others as role (role.id)}
												<button
													onclick={() => {
														picking = '';
														void setRole(member, role, true);
													}}
												>
													<span class="swatch" style:background={roleColor(role)}></span>
													{roleName(role)}
												</button>
											{/each}
										</div>
									{/if}
								</span>
							{/if}
						</span>
					</span>
					<button
						class="ghost"
						title={m.moderate()}
						aria-label={`${m.moderate()}: @${member.profile.username}`}
						onclick={() => (moderating = member)}
					>
						<Gavel size={16} />
						<span class="label">{m.moderate()}</span>
					</button>
				</li>
			{:else}
				<li class="s-empty">{m.nothing_found()}</li>
			{/each}
		</ul>
	{/if}
</section>

{#if viewing}
	<MemberCard
		profile={viewing.profile}
		{community}
		transferable
		ontransfer={context.reload}
		onclose={() => (viewing = undefined)}
	/>
{/if}

{#if moderating}
	{const username = $derived(moderating.profile.username)}
	<Modal onclose={() => (moderating = undefined)} title="{m.moderate()} · @{username}">
		{#each actions as action (action)}
			<details>
				<summary>{m[action]()}</summary>
				<Form
					button={m[action]()}
					fields={[
						{ name: 'reason', label: m.reason() },
						{ name: 'duration', label: m.duration(), type: 'number' }
					]}
					submit={(v) =>
						(action === 'mute'
							? api.communities.mod.mute(community, username, {
									...body(v),
									duration_minutes: Number(v.duration) || 60
								})
							: api.communities.mod[action](community, username, body(v))
						).then(load)}
				/>
			</details>
		{/each}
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
	.name {
		align-self: flex-start;
		min-height: 0;
		padding: 0;
		border: 0;
		background: none;
		box-shadow: none;
		font-weight: 700;
	}
	.name:hover {
		text-decoration: underline;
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
		padding: 0.1rem 0.55rem 0.1rem 0.3rem;
		border-radius: 6px;
		background: var(--bg);
		border: 1px solid var(--line);
		font-size: 0.78rem;
	}
	.pill .dot {
		width: 14px;
		height: 14px;
		min-width: 14px;
		min-height: 14px;
		flex: none;
		box-sizing: border-box;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: var(--c);
		color: transparent;
	}
	.pill .dot:hover {
		color: #000;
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
	.swatch {
		width: 0.7rem;
		height: 0.7rem;
		border-radius: 50%;
	}
	details summary {
		cursor: pointer;
		padding: 0.4rem 0;
	}
	@media (max-width: 600px) {
		.label {
			display: none;
		}
	}
	.menu {
		max-width: 65vw;
	}
	@media (pointer: coarse) {
		.pill .dot {
			width: 1.75rem;
			height: 1.75rem;
			min-width: 1.75rem;
			min-height: 1.75rem;
			color: #000;
		}
	}
</style>
