<script lang="ts">
	import { guardPending, pending } from '#lib/savebar.svelte.ts';
	import { confirmAction } from '#lib/feedback.svelte.ts';
	import { session } from '#lib/session.svelte.ts';
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import { tablist } from '#lib/a11y.ts';
	import Plus from '@lucide/svelte/icons/plus';
	import Search from '@lucide/svelte/icons/search';
	import Users from '@lucide/svelte/icons/users';
	import X from '@lucide/svelte/icons/x';
	import Trash from '@lucide/svelte/icons/trash';
	import Check from '@lucide/svelte/icons/check';
	import Lock from '@lucide/svelte/icons/lock';
	import ShieldAlert from '@lucide/svelte/icons/shield-alert';
	import { untrack } from 'svelte';
	import { CommunityPermission, OrganizationPermission, paginate } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText, hue, label } from '#lib/text.ts';
	import {
		DEFAULT_COLOR,
		maxPosition,
		MIN_POSITION,
		freePosition,
		hex,
		isReserved,
		OWNER_POSITION,
		roleName,
		sortRoles
	} from '#lib/roles.ts';

	/** Edita os cargos de uma comunidade ou, com `organization`, os de uma organização. */
	let { community, organization }: { community?: string; organization?: string } = $props();

	interface Role {
		id: string;
		name: string;
		position: number;
		permissions: number;
		color?: number | null;
		hoist?: boolean;
	}
	interface Person {
		username: string;
		name?: string;
		avatar?: string | undefined;
		roles: string[];
	}

	type Name = string;
	const communityGroups: { id: string; title: () => string; names: Name[] }[] = [
		{ id: 'general', title: m.perm_group_general, names: ['Admin', 'ViewChannels', 'ViewPosts'] },
		{
			id: 'posts',
			title: m.perm_group_posts,
			names: ['Post', 'Comment', 'ShareExternal', 'DeletePosts', 'PinPosts']
		},
		{
			id: 'management',
			title: m.perm_group_management,
			names: [
				'ManageCommunity',
				'ManageRoles',
				'ManageChannels',
				'ManageMembers',
				'ManageEvents',
				'ManageApps',
				'ViewAudit'
			]
		}
	];
	const organizationGroups: { id: string; title: () => string; names: Name[] }[] = [
		{ id: 'general', title: m.perm_group_general, names: ['Admin', 'EditProfile', 'EditUsername'] },
		{
			id: 'posts',
			title: m.perm_group_posts,
			names: [
				'Post',
				'EditOthersPosts',
				'DeleteOthersPosts',
				'Pin',
				'Like',
				'VotePolls',
				'Follow',
				'Friendships',
				'ApproveAcknowledgments',
				'SendAcknowledgments'
			]
		},
		{
			id: 'management',
			title: m.perm_group_management,
			names: ['ManageMembers', 'ManageRoles', 'ManageApps', 'ResetAppTokens', 'ViewAudit']
		}
	];
	// O alvo não muda enquanto o editor está aberto.
	const target = untrack(() => ({ community, organization }));
	const isOrganization = target.organization !== undefined;
	const groups = isOrganization ? organizationGroups : communityGroups;
	const bits: Record<string, number> = isOrganization
		? OrganizationPermission
		: CommunityPermission;
	/** Nome exibido no pré-visualizar. */
	const owner = (isOrganization ? target.organization : target.community) ?? '';
	const ownerAvatar = isOrganization
		? session.organization?.profile.username === owner
			? session.organization.profile.avatar
			: undefined
		: session.communities.find((item) => item.name === owner)?.avatar;
	const swatches = [
		DEFAULT_COLOR,
		0xf74111,
		0xf5b83d,
		0x5fd39a,
		0x2fb8a6,
		0x4fa3ff,
		0x7c6cff,
		0xc061e8,
		0xff5c9a,
		0xff6b6b
	];

	interface Draft {
		name: string;
		color: number;
		position: number;
		permissions: number;
		hoist: boolean;
	}
	type Tab = 'display' | 'permissions' | 'members';

	let roles = $state<Role[]>([]);
	let members = $state<Person[]>([]);
	/** Ids dos cargos de quem está editando. */
	let mine = $state<string[]>([]);
	let loaded = $state(false);
	let selectedId = $state('');
	let draft = $state<Draft>();
	let tab = $state<Tab>('display');
	let roleQuery = $state('');
	let permQuery = $state('');
	let memberQuery = $state('');
	let adding = $state(false);
	let busy = $state(false);
	let error = $state('');

	let sorted = $derived(sortRoles(roles));
	let shownRoles = $derived(
		sorted.filter((role) =>
			roleName(role, isOrganization)
				.toLocaleLowerCase()
				.includes(roleQuery.trim().toLocaleLowerCase())
		)
	);
	let selected = $derived(roles.find((role) => role.id === selectedId));
	let locked = $derived(!!selected && isReserved(selected.position, isOrganization));
	/** Só o dono tem permissões fixas; membro e convidado aceitam permissões, menos as de moderação. */
	let permsLocked = $derived(!!selected && selected.position === OWNER_POSITION);
	let isOwner = $derived(
		roles.some((role) => role.position === OWNER_POSITION && mine.includes(role.id))
	);
	/** No cargo do dono, o próprio dono escolhe a cor e a exibição; o nome fica fixo. */
	let colorLocked = $derived(locked && !(permsLocked && isOwner));
	let hoistLocked = $derived(permsLocked && !isOwner);
	/** Nos cargos fixos o nome vem traduzido; nos demais, acompanha o que está sendo digitado. */
	let title = $derived(
		!selected ? '' : locked ? roleName(selected, isOrganization) : draft?.name || selected.name
	);
	const moderation: Name[] = isOrganization
		? [
				'Admin',
				'EditProfile',
				'EditUsername',
				'EditOthersPosts',
				'DeleteOthersPosts',
				'Pin',
				'ManageMembers',
				'ManageRoles',
				'ManageApps',
				'ResetAppTokens',
				'ViewAudit'
			]
		: [
				'Admin',
				'DeletePosts',
				'PinPosts',
				'ManageCommunity',
				'ManageRoles',
				'ManageChannels',
				'ManageMembers',
				'ManageEvents',
				'ManageApps',
				'ViewAudit'
			];
	/** Permissão de moderação num cargo protegido (membro/convidado): bloqueada. */
	const modLocked = (name: Name) => locked && !permsLocked && moderation.includes(name);
	let dirty = $derived(
		!!selected &&
			!!draft &&
			(draft.name !== selected.name ||
				draft.color !== (selected.color ?? DEFAULT_COLOR) ||
				draft.position !== selected.position ||
				draft.permissions !== selected.permissions ||
				draft.hoist !== !!selected.hoist)
	);
	/** Posição inválida: fora de 1–253 ou já usada por outro cargo. */
	let badPosition = $derived(
		!!draft &&
			!!selected &&
			!locked &&
			draft.position !== selected.position &&
			(!Number.isInteger(draft.position) ||
				draft.position < MIN_POSITION ||
				draft.position > maxPosition(isOrganization) ||
				roles.some((role) => role.id !== selected.id && role.position === draft!.position))
	);
	let holders = $derived(members.filter((member) => member.roles.includes(selectedId)));
	let candidates = $derived(
		members.filter(
			(member) =>
				!member.roles.includes(selectedId) &&
				`${member.username} ${member.name ?? ''}`
					.toLocaleLowerCase()
					.includes(memberQuery.trim().toLocaleLowerCase())
		)
	);
	const countOf = (id: string) => members.filter((member) => member.roles.includes(id)).length;

	const matches = (name: Name) => {
		const query = permQuery.trim().toLocaleLowerCase();
		return (
			!query ||
			`${label('perm', name)} ${label(isOrganization ? 'orgdesc' : 'permdesc', name)}`
				.toLocaleLowerCase()
				.includes(query)
		);
	};

	const draftOf = (role: Role): Draft => ({
		name: role.name,
		color: role.color ?? DEFAULT_COLOR,
		position: role.position,
		permissions: role.permissions,
		hoist: !!role.hoist
	});

	/** Com alterações pendentes a troca é barrada e a barra de salvar chama atenção. */
	function guard(): boolean {
		return guardPending();
	}

	function select(role: Role) {
		if (role.id === selectedId || !guard()) return;
		selectedId = role.id;
		draft = draftOf(role);
		error = '';
		adding = false;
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

	/** O id do cargo, venha o membro da organização com ids ou com objetos. */
	const roleId = (value: unknown) =>
		String(
			typeof value === 'object' && value !== null
				? ((value as { id?: unknown; role_id?: unknown }).id ??
						(value as { role_id?: unknown }).role_id)
				: value
		);

	const fetchRoles = (): Promise<Role[]> =>
		isOrganization
			? api.organizations.get(target.organization!).then((found) => found.roles)
			: api.communities.roles.list(target.community!);

	async function fetchMembers(): Promise<Person[]> {
		if (isOrganization) {
			const members = await Array.fromAsync(
				paginate(
					(page, limit) => api.organizations.members.list(target.organization!, { page, limit }),
					{ limit: 50 }
				)
			);
			return members.map((member) => ({
				username: member.profile.username,
				avatar: member.profile.avatar,
				...(member.profile.name ? { name: member.profile.name } : {}),
				roles: (member.roles ?? []).map(roleId)
			}));
		}
		return (await api.communities.members.list(target.community!)).map((member) => ({
			username: member.profile.username,
			avatar: member.profile.avatar,
			...(member.profile.name ? { name: member.profile.name } : {}),
			roles: member.roles ?? []
		}));
	}

	const load = () =>
		run(async () => {
			[roles, members] = await Promise.all([fetchRoles(), fetchMembers().catch(() => [])]);
			mine = isOrganization
				? (members.find((member) => member.username === session.user?.username)?.roles ?? [])
				: ((await api.communities.get(target.community!).catch(() => undefined))?.me?.roles ?? []);
			loaded = true;
			const first = sortRoles(roles)[0];
			if (first) {
				selectedId = first.id;
				draft = draftOf(first);
			}
		});

	const save = () =>
		run(async () => {
			if (!draft || !selected || badPosition) return;
			const { color, permissions, hoist } = draft;
			const position =
				// Cargos reservados nunca mudam de posição.
				locked || draft.position === selected.position ? {} : { position: draft.position };
			// Só vai o que a API aceita em cada tipo de cargo.
			const changes = permsLocked
				? { color, ...(isOrganization ? {} : { hoist }) }
				: {
						permissions,
						...(isOrganization ? {} : { hoist }),
						...(locked ? {} : { name: draft.name.trim(), color, ...position })
					};
			let updated: Role;
			if (isOrganization) {
				await api.organizations.roles.update(target.organization!, selected.id, changes);
				updated = { ...selected, ...changes };
			} else {
				updated = await api.communities.roles.update(target.community!, selected.id, changes);
			}
			roles = roles.map((role) => (role.id === updated.id ? updated : role));
			draft = draftOf(updated);
		});

	const reset = () => selected && (draft = draftOf(selected));

	pending(
		() =>
			dirty && {
				save,
				reset,
				busy,
				blocked: !draft?.name.trim() || badPosition,
				error
			}
	);

	function create() {
		if (!guard()) return;
		const position = freePosition(roles, isOrganization);
		if (position === undefined) {
			error = m.no_free_position();
			return;
		}
		void run(async () => {
			const role: Role = isOrganization
				? await api.organizations.roles.create(target.organization!, {
						name: m.new_role(),
						position,
						permissions: 0,
						color: DEFAULT_COLOR
					})
				: await api.communities.roles.create(target.community!, {
						name: m.new_role(),
						position,
						permissions: 0,
						color: DEFAULT_COLOR
					});
			roles = [...roles, role];
			selectedId = role.id;
			draft = draftOf(role);
			tab = 'display';
		});
	}

	const remove = () =>
		run(async () => {
			if (!selected || !(await confirmAction(m.delete_role(), { action: m.delete_role() }))) return;
			await api.communities.roles.delete(target.community!, selected.id);
			roles = roles.filter((role) => role.id !== selectedId);
			const next = sortRoles(roles)[0];
			selectedId = next?.id ?? '';
			draft = next && draftOf(next);
		});

	const toggleMember = (member: Person, add: boolean) =>
		run(async () => {
			// Cargos reservados (0, 254, 255) nunca são dados a membros.
			if (add && locked) return;
			const action = add ? 'addRole' : 'removeRole';
			if (isOrganization) {
				await api.organizations.members[action](target.organization!, member.username, selectedId);
			} else {
				await api.communities.members[action](target.community!, member.username, {
					role_id: selectedId
				});
			}
			member.roles = add
				? [...member.roles, selectedId]
				: member.roles.filter((id) => id !== selectedId);
		});

	void load();
</script>

<div class="roles">
	<div class="list">
		<label class="search">
			<Search size={15} />
			<input bind:value={roleQuery} placeholder={m.role_search()} aria-label={m.role_search()} />
		</label>
		<button class="create" disabled={busy || !loaded} onclick={create}>
			<Plus size={16} />
			{m.new_role()}
		</button>
		<ul>
			{#each shownRoles as role (role.id)}
				{const active = $derived(role.id === selectedId)}
				<li>
					<button
						class={['role', active && 'active']}
						aria-current={active || undefined}
						onclick={() => select(role)}
					>
						<span class="dot" style:background={hex(active && draft ? draft.color : role.color)}
						></span>
						<span class="name">{active ? title : roleName(role, isOrganization)}</span>
						{#if isReserved(role.position, isOrganization)}<Lock
								size={12}
								aria-label={m.role_locked()}
							/>{/if}
						<small title={m.role_members()}>
							<Users size={12} />
							<span class="sr-only">{m.role_members()}: </span>{countOf(role.id)}
						</small>
					</button>
				</li>
			{:else}
				{#if loaded}<li class="muted none">{m.nothing_found()}</li>{/if}
			{/each}
		</ul>
	</div>

	<section class="editor">
		{#if !loaded}
			{#if error}<p class="error" role="alert">{error}</p>{:else}<p role="status" class="loading">
					{m.loading()}
				</p>{/if}
		{:else if !selected || !draft}
			<p class="muted placeholder">{m.pick_role()}</p>
			{#if error}<p class="error" role="alert">{error}</p>{/if}
		{:else}
			<header>
				<h2>
					<span class="dot big" style:background={hex(draft.color)}></span>
					{title}
				</h2>
				{#if !isOrganization}
					<button
						class="ghost danger"
						title={m.delete_role()}
						aria-label={m.delete_role()}
						disabled={busy}
						onclick={remove}
					>
						<Trash size={16} />
					</button>
				{/if}
			</header>
			<div class="tabs" role="tablist" aria-label={title} {@attach tablist}>
				{#each [['display', m.role_display()], ['permissions', m.permissions()], ['members', `${m.role_members()} (${holders.length})`]] as const as [id, text] (id)}
					<button
						role="tab"
						id="role-tab-{id}"
						aria-controls="role-panel"
						aria-selected={tab === id}
						tabindex={tab === id ? 0 : -1}
						onclick={() => (tab = id)}
					>
						{text}
					</button>
				{/each}
			</div>

			<div id="role-panel" role="tabpanel" aria-labelledby="role-tab-{tab}">
				{#if tab === 'display'}
					<div class="stack pane">
						<label class="field">
							<span>{m.role_name()}</span>
							{#if locked}
								<input value={title} disabled />
							{:else}
								<input bind:value={draft.name} maxlength="64" />
							{/if}
						</label>
						<div class="field">
							<span>{m.role_color()}</span>
							<div class="swatches">
								<label
									class={['custom', colorLocked && 'off']}
									style:background={hex(draft.color)}
									title={m.color()}
								>
									<input
										type="color"
										aria-label={m.color()}
										disabled={colorLocked}
										value={hex(draft.color)}
										oninput={(event) =>
											draft && (draft.color = parseInt(event.currentTarget.value.slice(1), 16))}
									/>
								</label>
								{#each swatches as color (color)}
									<button
										class="swatch"
										style:background={hex(color)}
										aria-label={hex(color)}
										aria-pressed={draft.color === color}
										disabled={colorLocked}
										onclick={() => draft && (draft.color = color)}
									>
										{#if draft.color === color}<Check size={14} />{/if}
									</button>
								{/each}
							</div>
						</div>
						<label class="field">
							<span>{m.position()}</span>
							<input
								type="number"
								min={MIN_POSITION}
								max={maxPosition(isOrganization)}
								bind:value={draft.position}
								disabled={locked}
								aria-invalid={badPosition}
							/>
							{#if locked}
								<small class="hint"><Lock size={12} /> {m.role_locked()}</small>
							{:else if badPosition}
								<small class="error">
									{isOrganization ? m.position_range_organization() : m.position_range()}
								</small>
							{:else}
								<small class="hint">{m.role_position_hint()}</small>
							{/if}
						</label>
						{#if !isOrganization}
							<label class="perm">
								<span class="text">
									<strong>{m.role_hoist()}</strong>
									<small class="muted">{m.role_hoist_desc()}</small>
								</span>
								<input
									class="switch"
									type="checkbox"
									role="switch"
									disabled={hoistLocked}
									bind:checked={draft.hoist}
								/>
							</label>
						{/if}
						<div class="field">
							<span>{m.role_preview()}</span>
							<div class="preview">
								<span class="mono avatar" style:--h={hue(owner)}>
									<AvatarContent avatar={ownerAvatar} name={owner} />
								</span>
								<strong style:color={hex(draft.color)}>{title}</strong>
								<span class="pill" style:--c={hex(draft.color)}>
									<span class="dot" style:background={hex(draft.color)}></span>
									{title}
								</span>
							</div>
						</div>
					</div>
				{:else if tab === 'permissions'}
					<div class="stack pane">
						<div class="row">
							<label class="search grow">
								<Search size={15} />
								<input
									bind:value={permQuery}
									placeholder={m.perm_search()}
									aria-label={m.perm_search()}
								/>
							</label>
							<button
								class="ghost"
								disabled={permsLocked}
								onclick={() => draft && (draft.permissions = 0)}
							>
								{m.clear_permissions()}
							</button>
						</div>
						{#each groups as group (group.id)}
							{const names = $derived(group.names.filter(matches))}
							{#if names.length}
								<h3>{group.title()}</h3>
								<ul class="perms">
									{#each names as name (name)}
										{const bit = $derived(bits[name] ?? 0)}
										<li>
											<label class="perm">
												<span class="text">
													<strong>
														{label('perm', name)}
														{#if name === 'Admin'}<ShieldAlert size={14} />{/if}
													</strong>
													<small class="muted">
														{label(isOrganization ? 'orgdesc' : 'permdesc', name)}
													</small>
												</span>
												<input
													class="switch"
													type="checkbox"
													role="switch"
													disabled={permsLocked || modLocked(name)}
													checked={(draft.permissions & bit) !== 0}
													onchange={() => draft && (draft.permissions ^= bit)}
												/>
											</label>
										</li>
									{/each}
								</ul>
							{/if}
						{/each}
						{#if !groups.some((group) => group.names.some(matches))}
							<p class="empty-state">{m.nothing_found()}</p>
						{/if}
					</div>
				{:else}
					<div class="stack pane">
						<div class="row">
							<label class="search grow">
								<Search size={15} />
								<input
									bind:value={memberQuery}
									placeholder={m.member_search()}
									aria-label={m.member_search()}
									onfocus={() => (adding = true)}
								/>
							</label>
							<button class="primary" disabled={locked} onclick={() => (adding = !adding)}>
								<Plus size={16} />
								{m.add_members()}
							</button>
						</div>
						{#if locked}
							<p class="muted hint">
								<Lock size={12} />
								{isOrganization ? m.role_reserved_assign_organization() : m.role_reserved_assign()}
							</p>
						{:else if adding}
							<ul class="people picker">
								{#each candidates as member (member.username)}
									<li>
										<button
											class="person"
											disabled={busy}
											onclick={() => toggleMember(member, true)}
										>
											<span class="mono avatar" style:--h={hue(member.username)}>
												<AvatarContent avatar={member.avatar} name={member.username} />
											</span>
											<span class="grow">
												{member.name || member.username}
												<small class="muted">@{member.username}</small>
											</span>
											<Plus size={16} />
										</button>
									</li>
								{:else}
									<li class="muted none">{m.nothing_found()}</li>
								{/each}
							</ul>
						{/if}
						<ul class="s-list">
							{#each holders as member (member.username)}
								<li>
									<span class="mono avatar" style:--h={hue(member.username)}>
										<AvatarContent avatar={member.avatar} name={member.username} />
									</span>
									<span class="s-main">
										{member.name || member.username}
										<small>@{member.username}</small>
									</span>
									<button
										class="ghost"
										title={m.remove_role()}
										aria-label={`${m.remove_role()}: @${member.username}`}
										disabled={busy}
										onclick={() => toggleMember(member, false)}
									>
										<X size={16} />
									</button>
								</li>
							{:else}
								<li class="s-empty">{m.no_members_role()}</li>
							{/each}
						</ul>
					</div>
				{/if}
			</div>
			{#if error}<p class="error" role="alert">{error}</p>{/if}
		{/if}
	</section>
</div>

<style>
	.roles {
		display: grid;
		grid-template-columns: 13rem minmax(0, 1fr);
		gap: 1.5rem;
		padding-bottom: 4.5rem;
	}
	.list {
		position: sticky;
		top: 0;
		align-self: start;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.create {
		justify-content: flex-start;
		border-style: dashed;
		background: none;
		color: var(--muted);
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 1px;
	}
	.role {
		width: 100%;
		justify-content: flex-start;
		gap: 0.55rem;
		padding: 0.45rem 0.6rem;
		background: none;
		border: 0;
		border-radius: 6px;
		color: var(--muted);
		text-align: left;
	}
	.role:hover:not(:disabled) {
		background: var(--hover);
		color: var(--text);
	}
	.role.active {
		background: var(--card);
		color: var(--text);
	}
	.role .name {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.role :global(svg) {
		flex: none;
		color: var(--faint);
	}
	.role small {
		display: inline-flex;
		align-items: center;
		gap: 0.2rem;
		color: var(--faint);
		font-size: 0.75rem;
	}
	.dot {
		width: 12px;
		height: 12px;
		min-width: 12px;
		min-height: 12px;
		flex: none;
		border-radius: 50%;
	}
	.dot.big {
		width: 16px;
		height: 16px;
		min-width: 16px;
		min-height: 16px;
	}
	.none {
		padding: 0.5rem 0.6rem;
		font-size: 0.85rem;
	}
	.editor {
		min-width: 0;
	}
	.placeholder {
		padding: 3rem 0;
		text-align: center;
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	h2 {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		margin: 0;
		font-size: 1.1rem;
		overflow-wrap: anywhere;
	}
	.danger {
		color: var(--danger);
	}
	.tabs {
		width: 100%;
		max-width: none;
		margin: 0.5rem 0 1.25rem;
	}
	.pane {
		gap: 1.1rem;
	}
	.swatches {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
	}
	.swatch,
	.custom {
		width: 2.1rem;
		height: 2.1rem;
		padding: 0;
		border: 2px solid transparent;
		border-radius: 8px;
		color: #fff;
	}
	.swatch[aria-pressed='true'] {
		border-color: var(--text);
	}
	.custom {
		position: relative;
		width: 3.2rem;
		border-color: var(--line-strong);
		cursor: pointer;
	}
	.custom input {
		position: absolute;
		inset: 0;
		opacity: 0;
		cursor: pointer;
	}
	.hint {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		color: var(--muted);
		font-weight: 400;
	}
	small.error {
		font-weight: 400;
	}
	input[aria-invalid='true'] {
		border-color: var(--danger);
	}
	.swatch:disabled,
	.custom.off {
		opacity: 0.5;
		cursor: not-allowed;
	}
	.perm:has(input:disabled) {
		cursor: not-allowed;
		opacity: 0.6;
	}
	input:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}
	.preview {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		flex-wrap: wrap;
		padding: 0.9rem 1rem;
		background: var(--bg);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		color: var(--text);
	}
	.avatar {
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		font-size: 0.7rem;
	}
	.pill {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.15rem 0.6rem;
		border: 1px solid color-mix(in srgb, var(--c) 45%, transparent);
		background: color-mix(in srgb, var(--c) 14%, transparent);
		border-radius: 99px;
		font-size: 0.8rem;
	}
	h3 {
		margin: 0.5rem 0 -0.4rem;
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--faint);
	}
	.perms li + li {
		border-top: 1px solid var(--line);
	}
	.perm {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 0.85rem 0;
		cursor: pointer;
	}
	.perm .text {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
	}
	.perm strong {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		font-weight: 600;
	}
	.perm strong :global(svg) {
		color: var(--danger);
	}
	.picker {
		max-height: 14rem;
		overflow-y: auto;
		padding: 0.35rem;
		background: var(--bg);
		border: 1px solid var(--line);
		border-radius: var(--radius);
	}
	.person {
		width: 100%;
		justify-content: flex-start;
		gap: 0.65rem;
		padding: 0.45rem 0.6rem;
		background: none;
		border: 0;
		border-radius: 6px;
		text-align: left;
	}
	.person small {
		margin-left: 0.35rem;
	}
	@media (max-width: 1100px) {
		.roles {
			grid-template-columns: 1fr;
		}
		.list {
			position: static;
		}
	}
	.custom:focus-within {
		box-shadow: var(--ring);
	}
</style>
