<script lang="ts">
	import {
		CommunityPermission,
		type ChannelOverride,
		type ChannelPermissions,
		type CommunityMember,
		type CommunityRole
	} from '@hauzdev/js';
	import { untrack } from 'svelte';
	import RefreshCw from '@lucide/svelte/icons/refresh-cw';
	import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
	import { api } from '#lib/api.ts';
	import { guardPending, pending } from '#lib/savebar.svelte.ts';
	import { roleName } from '#lib/roles.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText, label } from '#lib/text.ts';

	let {
		community,
		channelId,
		category
	}: {
		community: string;
		channelId: string;
		/** Categoria do canal, quando ele está em uma. */
		category?: { id: string; name: string };
	} = $props();

	// Permissões que fazem sentido em um canal; os demais bits são preservados ao salvar.
	const names = [
		'ViewChannels',
		'ViewPosts',
		'Post',
		'Comment',
		'ShareExternal',
		'DeletePosts',
		'PinPosts',
		'ManageChannels'
	] as const;

	interface Target {
		key: string;
		name: string;
		body: { role_id: string } | { profile_id: string } | null;
		allowed: number;
		denied: number;
	}

	// Permissões já salvas trazem o profile_id; a lista de membros não declara o id do perfil.
	const profileId = (member: CommunityMember) => (member.profile as { id?: string }).id;

	let data = $state.raw<{
		permissions: ChannelPermissions;
		roles: CommunityRole[];
		members: CommunityMember[];
		parent?: ChannelPermissions;
	}>();
	let selected = $state('');
	let added = $state<Target[]>([]);
	let allowed = $state(0);
	let denied = $state(0);
	let busy = $state(false);
	let error = $state('');

	const roleTarget = (role: CommunityRole, override?: ChannelOverride): Target => ({
		key: `role:${role.id}`,
		name: roleName(role),
		body: { role_id: role.id },
		allowed: override?.allowed_perms ?? 0,
		denied: override?.denied_perms ?? 0
	});

	const memberTarget = (member: CommunityMember, override?: ChannelOverride): Target => {
		const id = override?.profile_id ?? profileId(member);
		return {
			key: `member:${member.profile.username}`,
			name: `@${member.profile.username}`,
			body: id ? { profile_id: id } : null,
			allowed: override?.allowed_perms ?? 0,
			denied: override?.denied_perms ?? 0
		};
	};

	// A API pode devolver o item sem dizer de quem é (cargo com id 0, membro sem perfil).
	let knownRoles = $derived(
		(data?.permissions.role_permissions ?? []).filter(
			(item) => item.community_role && Number(item.community_role.id) !== 0
		)
	);
	let knownMembers = $derived(
		(data?.permissions.member_permissions ?? []).filter((item) => item.community_member?.profile)
	);
	let unknown = $derived(
		(data?.permissions.role_permissions.length ?? 0) +
			(data?.permissions.member_permissions.length ?? 0) -
			knownRoles.length -
			knownMembers.length
	);
	let special = $derived([
		...knownRoles.map((item) => roleTarget(item.community_role!, item)),
		...knownMembers.map((item) => memberTarget(item.community_member!, item))
	]);
	let targets = $derived([
		...special,
		...added.filter((item) => !special.some((other) => other.key === item.key))
	]);
	let current = $derived(targets.find((item) => item.key === selected));
	let available = $derived(
		[
			...(data?.roles ?? []).map((role) => roleTarget(role)),
			...(data?.members ?? []).filter(profileId).map((member) => memberTarget(member))
		].filter((item) => !targets.some((other) => other.key === item.key))
	);

	/** Overrides por dono; `null` se algum não diz de quem é (não dá para comparar). */
	function overrides(permissions: ChannelPermissions) {
		const result: Record<string, Pick<Target, 'body' | 'allowed' | 'denied'>> = {};
		const items = [
			...permissions.role_permissions.map((item) => {
				const id = item.community_role?.id ?? item.role_id;
				return { item, body: id && Number(id) !== 0 ? { role_id: id } : null };
			}),
			...permissions.member_permissions.map((item) => {
				const member = item.community_member;
				const id = item.profile_id ?? (member?.profile ? profileId(member) : undefined);
				return { item, body: id ? { profile_id: id } : null };
			})
		];
		for (const { item, body } of items) {
			// Zerado é o mesmo que não ter override.
			if (!item.allowed_perms && !item.denied_perms) continue;
			if (!body) return null;
			result[JSON.stringify(body)] = {
				body,
				allowed: item.allowed_perms,
				denied: item.denied_perms
			};
		}
		return result;
	}

	/** O que gravar no canal para ele ficar igual à categoria; vazio = sincronizado. */
	let changes = $derived.by(() => {
		if (!data?.parent) return;
		const own = overrides(data.permissions);
		const parent = overrides(data.parent);
		if (!own || !parent) return;
		return Object.keys({ ...own, ...parent }).flatMap((key) => {
			const from = own[key];
			const to = parent[key];
			if (from && to && from.allowed === to.allowed && from.denied === to.denied) return [];
			return [
				{ ...(to ?? from)!.body!, allowed_perms: to?.allowed ?? 0, denied_perms: to?.denied ?? 0 }
			];
		});
	});

	async function sync() {
		if (!changes) return;
		busy = true;
		error = '';
		let failure = '';
		try {
			for (const body of changes) {
				await api.communities.channels.setPermissions(community, channelId, body);
			}
			added = [];
		} catch (cause) {
			failure = errorText(cause);
		}
		// Recarrega mesmo após erro: parte das mudanças pode ter sido gravada.
		await load();
		error ||= failure;
		busy = false;
	}

	const dirty = $derived(
		!!current?.body && (allowed !== current.allowed || denied !== current.denied)
	);
	pending(
		() =>
			dirty && {
				save: () => save(allowed, denied),
				reset: () => select(current),
				busy,
				error
			}
	);

	function select(target: Target | undefined) {
		if (target?.key !== selected && dirty && !guardPending()) return;
		selected = target?.key ?? '';
		allowed = target?.allowed ?? 0;
		denied = target?.denied ?? 0;
		error = '';
	}

	async function load() {
		error = '';
		try {
			const [permissions, roles, members, parent] = await Promise.all([
				api.communities.channels.permissions(community, channelId),
				api.communities.roles.list(community),
				api.communities.members.list(community).catch(() => []),
				category
					? api.communities.channels.permissions(community, category.id).catch(() => undefined)
					: undefined
			]);
			data = { permissions, roles, members, parent };
			select(targets.find((item) => item.key === selected) ?? targets[0]);
		} catch (cause) {
			error = errorText(cause);
		}
	}

	/** -1 bloqueado, 0 neutro (herda), 1 permitido. */
	function set(bit: number, value: number) {
		allowed = value > 0 ? allowed | bit : allowed & ~bit;
		denied = value < 0 ? denied | bit : denied & ~bit;
	}

	async function save(allow: number, deny: number) {
		if (!current?.body) return;
		busy = true;
		error = '';
		try {
			await api.communities.channels.setPermissions(community, channelId, {
				...current.body,
				allowed_perms: allow,
				denied_perms: deny
			});
			// Zerado, o override deixa de existir.
			if (!allow && !deny) added = added.filter((item) => item.key !== selected);
			await load();
		} catch (cause) {
			error = errorText(cause);
		}
		busy = false;
	}

	untrack(() => void load());
</script>

{#if error}<p class="error" role="alert">{error}</p>{/if}
{#if !data}
	{#if error}
		<button onclick={load}>{m.retry()}</button>
	{:else}
		<p role="status" class="loading">{m.loading()}</p>
	{/if}
{:else}
	{#if unknown}
		<p class="error" role="alert">{m.unknown_overrides({ count: unknown })}</p>
	{/if}
	{#if category && changes}
		<div class="sync" role="status">
			{#if changes.length}
				<TriangleAlert size={18} />
				<span>{m.permissions_unsynced({ category: category.name })}</span>
				<button disabled={busy} onclick={sync}>{m.sync_now()}</button>
			{:else}
				<RefreshCw size={18} />
				<span>{m.permissions_synced({ category: category.name })}</span>
			{/if}
		</div>
	{/if}
	<label class="field">
		<span>{m.add_role_member()}</span>
		<select
			value=""
			onchange={(event) => {
				const target = available.find((item) => item.key === event.currentTarget.value);
				if (target) {
					added = [...added, target];
					select(target);
				}
				event.currentTarget.value = '';
			}}
		>
			<option value="" disabled>—</option>
			{#each available as item (item.key)}
				<option value={item.key}>{item.name}</option>
			{/each}
		</select>
	</label>

	<div class="columns">
		<div class="targets">
			<h2>{m.special_permissions()}</h2>
			{#each targets as item (item.key)}
				<button aria-pressed={selected === item.key} onclick={() => select(item)}>
					{item.name}
				</button>
			{:else}
				<p class="empty-state">{m.empty()}</p>
			{/each}
		</div>

		{#if current}
			{const editable = $derived(!!current.body)}
			<div class="stack">
				{#each names as name (name)}
					{const bit = $derived(CommunityPermission[name])}
					{const value = $derived(denied & bit ? -1 : allowed & bit ? 1 : 0)}
					{const state = $derived(
						value < 0 ? m.blocked_state() : value > 0 ? m.allowed_state() : m.neutral()
					)}
					<label class="permission">
						<span>{label('perm', name)}</span>
						<span class={['toggle', value < 0 && 'deny', value > 0 && 'allow']}>
							<small>{state}</small>
							<input
								type="range"
								aria-label={label('perm', name)}
								min="-1"
								max="1"
								step="1"
								{value}
								aria-valuetext={state}
								disabled={!editable}
								oninput={(event) => set(bit, Number(event.currentTarget.value))}
							/>
						</span>
					</label>
				{/each}
				<div class="row">
					<button disabled={busy || !editable} onclick={() => save(0, 0)}>{m.remove()}</button>
				</div>
			</div>
		{/if}
	</div>
{/if}

<style>
	.sync {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 1rem;
		padding: 0.75rem 1rem;
		border: 1px solid var(--line);
		border-radius: 0.5rem;
		background: var(--card);
	}
	.sync span {
		flex: 1;
		min-width: 12rem;
	}
	.columns {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem;
		align-items: flex-start;
	}
	.columns > .stack {
		flex: 1;
		min-width: min(16rem, 100%);
	}
	.targets {
		width: 12rem;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	h2 {
		margin: 0 0 0.4rem;
		font-size: 0.75rem;
		text-transform: uppercase;
		color: var(--muted);
	}
	.targets button {
		text-align: left;
		background: none;
		border: 0;
	}
	.targets button[aria-pressed='true'] {
		background: var(--card);
	}
	.permission {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		border-bottom: 1px solid var(--line);
		padding-bottom: 0.6rem;
	}
	.toggle {
		--state: var(--muted);
		display: flex;
		align-items: center;
		gap: 0.75rem;
		color: var(--state);
	}
	.toggle.deny {
		--state: var(--danger);
	}
	.toggle.allow {
		--state: #4ccf7f;
	}
	input[type='range'] {
		appearance: none;
		width: 4.5rem;
		height: 1.5rem;
		margin: 0;
		padding: 0 3px;
		border: 0;
		border-radius: 1rem;
		background: color-mix(in srgb, var(--state) 45%, var(--rail));
		cursor: pointer;
	}
	input[type='range']::-webkit-slider-thumb {
		appearance: none;
		width: 1.1rem;
		height: 1.1rem;
		border-radius: 50%;
		background: #fff;
	}
	input[type='range']::-moz-range-thumb {
		width: 1.1rem;
		height: 1.1rem;
		border: 0;
		border-radius: 50%;
		background: #fff;
	}
	input[type='range']:disabled {
		opacity: 0.5;
		cursor: default;
	}
	.columns > .stack {
		min-width: min(16rem, 100%);
	}
	@media (max-width: 600px) {
		.targets {
			width: 100%;
		}
	}
</style>
