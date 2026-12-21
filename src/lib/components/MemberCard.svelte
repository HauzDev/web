<script lang="ts">
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import {
		paginate,
		type Community,
		type CommunityMember,
		type CommunityRole,
		type MyRelation,
		type Profile,
		type ProfileView,
		type Xp
	} from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { compact, date, day, hue } from '#lib/text.ts';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { asset } from '$app/paths';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Action from './Action.svelte';
	import FollowList from './FollowList.svelte';
	import PresenceDot from './PresenceDot.svelte';
	import { roleColor, roleName, sortRoles } from '#lib/roles.ts';
	import { href } from '#lib/nav.ts';
	import { goto } from '$app/navigation';
	import { actor, loadCommunities, requireLogin, session } from '#lib/session.svelte.ts';
	import Badges from './Badges.svelte';
	import Form from './Form.svelte';
	import HoldButton from './HoldButton.svelte';
	import Mentions from './Mentions.svelte';
	import Modal from './Modal.svelte';
	import ProfileMenu from './ProfileMenu.svelte';
	import ReportDialog from './ReportDialog.svelte';

	let {
		profile,
		community,
		member: known,
		onclose,
		transferable = false,
		ontransfer
	}: {
		profile: Profile;
		community: string;
		/** Quando quem abre já tem o membro, não é preciso procurá-lo na lista. */
		member?: CommunityMember;
		onclose: () => void;
		/** Oferece passar o cargo de dono a este membro; a API recusa quem não for o dono. */
		transferable?: boolean;
		ontransfer?: () => unknown;
	} = $props();

	/** O botão foi segurado até o fim: falta só a senha. */
	let transferring = $state(false);

	let found = $state<CommunityMember>();
	let member = $derived(known ?? found);
	let info = $state<Community>();
	let view = $state<ProfileView>();
	let relation = $state<MyRelation>();
	/** O que veio de quem abriu vale até o perfil completo chegar. */
	let shown = $derived(view ?? profile);
	let self = $derived(actor()?.username === profile.username);
	const guest = session.status !== 'ready';
	let list = $state<'followers' | 'follows'>();
	let reporting = $state(false);
	let roles = $state<CommunityRole[]>([]);
	let xp = $state<Xp>();

	let mine = $derived(sortRoles(roles).filter((role) => member?.roles?.includes(role.id)));

	// Os botões refletem o que a API responde depois de cada ação.
	async function refresh() {
		const [a, b] = await Promise.allSettled([
			api.profiles.get(profile.username),
			guest || actor()?.username === profile.username
				? undefined
				: api.profiles.myRelation(profile.username)
		]);
		if (a.status === 'fulfilled') view = a.value;
		if (b.status === 'fulfilled') relation = b.value;
	}

	// Cada dado é opcional: o que a API negar simplesmente não aparece.
	async function load() {
		const search = async () => {
			if (known) return;
			const members = paginate(
				(page, limit) => api.communities.members.list(community, { page, limit }),
				{ limit: 50 }
			);
			for await (const entry of members) {
				if (entry.profile.username === profile.username) return entry;
			}
		};
		const [a, b, c, d] = await Promise.allSettled([
			search(),
			api.communities.roles.list(community),
			api.profiles.xp(profile.username),
			api.communities.get(community)
		]);
		if (a.status === 'fulfilled') found = a.value;
		if (b.status === 'fulfilled') roles = b.value;
		if (c.status === 'fulfilled') xp = c.value;
		if (d.status === 'fulfilled') info = d.value;
	}
	void load();
	void refresh();

	const then = (action: Promise<unknown>) => action.then(refresh);
	const openList = (kind: 'followers' | 'follows') => requireLogin() && (list = kind);
</script>

<Modal {onclose} title={shown.name || shown.username} bare>
	<div
		class="cover"
		style:--h={hue(shown.username)}
		style:background-image={shown.banner ? `url(${api.media.imageUrl(shown.banner)})` : undefined}
	></div>
	<div class="identity">
		<span class="who">
			<span class="mono avatar" style:--h={hue(shown.username)}>
				<AvatarContent avatar={shown.avatar} name={shown.username} size={256} />
			</span>
			{#if view}<span class="presence"><PresenceDot presence={view.presence} /></span>{/if}
		</span>
		<div class="names">
			<strong>{shown.name || shown.username}</strong>
			<Badges profile={shown} />
			<div class="muted">
				@{shown.username}{#if shown.pronoun}&nbsp;· {shown.pronoun}{/if}
			</div>
		</div>
	</div>
	{#if shown.bio}<p class="bio"><Mentions text={shown.bio} /></p>{/if}
	{#if view}
		<div class="counts">
			<button type="button" class="ghost" onclick={() => openList('follows')}>
				<strong>{compact(view.following_count)}</strong>
				{m.following()}
			</button>
			<button type="button" class="ghost" onclick={() => openList('followers')}>
				<strong>{compact(view.followers_count)}</strong>
				{m.followers()}
			</button>
			<span>
				<strong>{view.reputation.toLocaleString(getLocale())}</strong>
				{m.reputation()}
			</span>
		</div>
	{/if}
	<ul class="facts">
		<li title={m.account_created_on({ date: date(shown.created_at) })}>
			<img class="icon" src={asset('logo.svg')} alt="Hauz" />
			<span class="sr-only">{m.account_created_on({ date: day(shown.created_at) })}</span>
			<span aria-hidden="true">{day(shown.created_at)}</span>
		</li>
		{#if member}
			{const name = $derived(info?.name ?? community)}
			<li title={`${name} · ${m.joined_on({ date: date(member.joined_at) })}`}>
				<span class="mono icon" style:--h={hue(name)}>
					<AvatarContent avatar={info?.avatar} {name} size={64} />
				</span>
				<span class="sr-only">{name}: {m.joined_on({ date: day(member.joined_at) })}</span>
				<span aria-hidden="true">{day(member.joined_at)}</span>
			</li>
		{/if}
		{#if xp}<li>{m.level()} {xp.level} · {xp.xp} XP</li>{/if}
	</ul>
	<div>
		<h3>{m.roles()}</h3>
		{#if mine.length}
			<ul class="roles">
				{#each mine as role (role.id)}
					<li><span class="dot" style:background={roleColor(role)}></span>{roleName(role)}</li>
				{/each}
			</ul>
		{:else}
			<p class="muted">{m.no_roles()}</p>
		{/if}
	</div>
	<div class="row actions">
		{#if guest}
			<button type="button" class="primary" onclick={requireLogin}>{m.follow()}</button>
		{:else if !self && view && relation}
			{#if !view.blocked_by_you && !view.blocks_you}
				{#if relation.you_follow === 'pending'}
					<Action label={m.requested()} run={() => then(api.profiles.unfollow(profile.username))} />
				{:else if !relation.you_follow}
					<Action
						label={m.follow()}
						primary
						run={() => then(api.profiles.follow(profile.username))}
					/>
				{/if}
			{/if}
		{/if}
		<a class="open" href={href(`/u/${profile.username}`)} onclick={onclose}>
			{m.open_profile()}
			<ArrowRight size={16} />
		</a>
		{#if !guest && !self && view && relation}
			<ProfileMenu
				blocked={view.blocked_by_you}
				oncopy={() =>
					navigator.clipboard.writeText(
						new URL(href(`/u/${profile.username}`), window.location.href).href
					)}
				onunfollow={relation.you_follow && relation.you_follow !== 'pending'
					? () => then(api.profiles.unfollow(profile.username))
					: undefined}
				onblock={() =>
					then(
						view!.blocked_by_you
							? api.profiles.unblock(profile.username)
							: api.profiles.block(profile.username)
					)}
				onreport={() => (reporting = true)}
			/>
		{/if}
	</div>
	{#if transferable && actor()?.username !== profile.username}
		{#if transferring}
			<p class="s-desc">{m.transfer_community_desc()}</p>
			<Form
				button={m.transfer_community()}
				fields={[{ name: 'password', label: m.password(), type: 'password', required: true }]}
				submit={async (v) => {
					await api.communities.transfer(community, {
						username: profile.username,
						password: v.password!
					});
					await Promise.all([loadCommunities(), ontransfer?.()]);
					await goto(href(`/c/${encodeURIComponent(community)}`));
				}}
			/>
		{:else}
			<HoldButton
				hint={m.hold_to_transfer()}
				holding={m.holding_to_transfer()}
				onhold={() => (transferring = true)}
			>
				{m.transfer_community()}
			</HoldButton>
		{/if}
	{/if}
</Modal>

{#if reporting}
	<ReportDialog
		subject={`@${profile.username}`}
		excerpt={shown.bio ?? undefined}
		submit={(report) => api.profiles.report(profile.username, report)}
		onclose={() => (reporting = false)}
	/>
{/if}

{#if list}
	<FollowList username={profile.username} kind={list} onclose={() => (list = undefined)} />
{/if}

<style>
	.cover {
		flex: none;
		height: 7rem;
		margin: -1.5rem -1.5rem 0;
		background-color: light-dark(hsl(var(--h) 55% 82%), hsl(var(--h) 45% 22%));
		background-size: cover;
		background-position: center;
	}
	.identity {
		display: flex;
		align-items: flex-start;
		gap: 0.75rem;
		margin-top: -2.75rem;
	}
	.who {
		position: relative;
		display: flex;
		flex: none;
		align-self: flex-start;
	}
	.presence {
		position: absolute;
		right: 0.25rem;
		bottom: 0.25rem;
		display: flex;
		border: 3px solid var(--side);
		border-radius: 50%;
	}
	.presence :global(.dot) {
		width: 1rem;
		height: 1rem;
	}
	.avatar {
		position: relative;
		width: 5rem;
		height: 5rem;
		border-radius: 50%;
		border: 4px solid var(--side);
		font-size: 1.6rem;
	}
	.names {
		min-width: 0;
		padding-top: 2.75rem;
		overflow-wrap: anywhere;
	}
	.names strong {
		font-size: 1.2rem;
	}
	.counts,
	.facts li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.bio {
		margin: 0;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.counts {
		flex-wrap: wrap;
		gap: 1rem;
		font-size: 0.9rem;
	}
	.counts button {
		padding: 0;
		min-height: 0;
	}
	.roles,
	.facts {
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.roles,
	.facts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.facts {
		gap: 1rem;
		font-size: 0.85rem;
	}
	.icon {
		width: 1.25rem;
		height: 1.25rem;
		border-radius: 50%;
		font-size: 0.55rem;
	}
	.roles li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.15rem 0.6rem;
		border: 1px solid currentColor;
		border-radius: 999px;
		font-size: 0.85rem;
	}
	.dot {
		width: 0.65rem;
		height: 0.65rem;
		border-radius: 50%;
	}
	h3 {
		margin: 0 0 0.4rem;
		font-size: 0.9rem;
	}
	.open {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		margin-left: auto;
		min-height: 2.25rem;
		padding: 0.45rem 0.85rem;
		background: var(--surface);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		font-weight: 500;
		font-size: 0.9rem;
	}
	.open:hover {
		background: var(--hover);
	}
</style>
