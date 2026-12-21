<script lang="ts">
	import Mentions from '#lib/components/Mentions.svelte';
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import Award from '@lucide/svelte/icons/award';
	import Lock from '@lucide/svelte/icons/lock';
	import Heart from '@lucide/svelte/icons/heart';
	import MessagesSquare from '@lucide/svelte/icons/messages-square';
	import type { MyRelation, Post, Profile } from '@hauzdev/js';
	import { untrack } from 'svelte';
	import Pencil from '@lucide/svelte/icons/pencil';
	import { goto } from '$app/navigation';
	import { accounts, organizationsOf } from '#lib/accounts.ts';
	import { idOf, type Acting } from '#lib/acting.ts';
	import { switchTo } from '#lib/switch.ts';
	import { api } from '#lib/api.ts';
	import ReportDialog from '#lib/components/ReportDialog.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { actor, requireLogin, session } from '#lib/session.svelte.ts';
	import { ago, compact, date, errorText, hue } from '#lib/text.ts';
	import Badges from '#lib/components/Badges.svelte';
	import SocialLinks from '#lib/components/SocialLinks.svelte';
	import Action from '#lib/components/Action.svelte';
	import FollowList from '#lib/components/FollowList.svelte';
	import Form from '#lib/components/Form.svelte';
	import Modal from '#lib/components/Modal.svelte';
	import ProfileMenu from '#lib/components/ProfileMenu.svelte';
	import Load from '#lib/components/Load.svelte';
	import Page from '#lib/components/Page.svelte';
	import PostCard from '#lib/components/PostCard.svelte';
	import { href } from '#lib/nav.ts';
	import Conversation from '#lib/components/Conversation.svelte';
	import PresenceDot from '#lib/components/PresenceDot.svelte';
	import Achievements from './Achievements.svelte';

	let { username }: { username: string } = $props();
	let mine = $derived(actor()?.username === username);
	// Visitante: a API não lhe serve XP, relação, reconhecimentos nem listas de relações.
	const guest = session.status !== 'ready';

	/** A conta da lista (ou organização dela) que é dona deste perfil, se houver. */
	async function findOwner(): Promise<{ slot: number; acting: Acting | null } | undefined> {
		const list = accounts();
		const own = list.find((account) => account.username === username);
		if (own) return { slot: own.slot, acting: null };
		const lists = await Promise.all(
			list.map(async ({ slot }) => ({
				slot,
				organizations: await organizationsOf(slot).catch(() => [])
			}))
		);
		for (const { slot, organizations } of lists) {
			const found = organizations.find((item) => item.profile.username === username);
			const id = found && idOf(found);
			if (id) return { slot, acting: { id, username } };
		}
	}

	async function editProfile(owner: Awaited<ReturnType<typeof findOwner>>) {
		const path = href('/settings?tab=profile');
		if (mine || !owner) await goto(path);
		else await switchTo(owner.slot, path, owner.acting);
	}

	async function load() {
		const owner = guest || actor()?.username === username ? undefined : await findOwner();
		const [profile, xp, relation] = await Promise.all([
			api.profiles.get(username),
			guest ? null : api.profiles.xp(username).catch(() => null),
			guest || actor()?.username === username ? null : api.profiles.myRelation(username)
		]);
		// Perfil de app: a página dele é /apps/:username.
		if (profile.app_id) void goto(href(`/apps/${profile.username}`), { replaceState: true });
		return { profile, xp, relation, owner };
	}

	/** Quem pode reconhecer: só amigos, e dentro do público que o perfil escolheu. */
	function blockedReason(profile: Profile, relation: MyRelation | null): string {
		if (!relation) return '';
		if (profile.acknowledgments_from === 'NOBODY') return m.ack_closed();
		if (!relation.friends) return m.ack_friends_only();
		if (profile.acknowledgments_from === 'BEST_FRIENDS' && !relation.best_friends)
			return m.ack_best_only();
		return '';
	}

	// Guarda de quem é a lista, para ela fechar ao mudar de perfil.
	let list = $state<{ username: string; kind: 'followers' | 'follows' | 'affiliates' }>();

	type Kind = 'post' | 'comment';
	type Sort = 'new' | 'popular' | 'views' | 'worst' | 'comments';
	const LIMIT = 20;
	let kind = $state<Kind>('post');
	let sort = $state<Sort>('new');
	let items = $state<Post[]>([]);
	let page = $state(0);
	let more = $state(false);
	let busy = $state(false);
	let activityError = $state('');
	let ticket = 0;

	async function fetchActivity(next: number) {
		const mine = ++ticket;
		busy = true;
		activityError = '';
		try {
			const result = await api.profiles.posts(username, {
				type: kind,
				sort,
				page: next,
				limit: LIMIT
			});
			if (mine !== ticket) return;
			items = next === 0 ? result : [...items, ...result];
			page = next;
			more = result.length === LIMIT;
		} catch (cause) {
			if (mine === ticket) activityError = errorText(cause);
		}
		if (mine === ticket) busy = false;
	}

	// Recarrega do começo quando muda o perfil, o filtro ou a ordem.
	$effect(() => {
		void [username, kind, sort];
		untrack(() => void fetchActivity(0));
	});

	// Como a lista: guarda o perfil, para fechar ao mudar de perfil.
	let reporting = $state<string>();
	const ACK_LIMIT = 5;
	let moreAcks = $state(false);
	/** Mais relevantes primeiro: as mais respondidas, depois as mais recentes. */
	const rankAcks = <T extends { comments?: unknown[] | undefined; created_at: string }>(
		list: T[]
	) =>
		list.toSorted(
			(a, b) =>
				(b.comments?.length ?? 0) - (a.comments?.length ?? 0) ||
				b.created_at.localeCompare(a.created_at)
		);
	let viewing = $state<string>();
	let profileMenu = $state<ReturnType<typeof ProfileMenu>>();

	// A equipe modera pelo botão direito no perfil; links mantêm o menu do navegador.
	function staffMenu(event: MouseEvent) {
		if (!session.staff || (event.target as Element).closest('a, input, textarea')) return;
		if (window.getSelection()?.toString()) return;
		event.preventDefault();
		profileMenu?.openAt(event.clientX, event.clientY);
	}

	const copyLink = () =>
		navigator.clipboard.writeText(new URL(href(`/u/${username}`), window.location.href).href);
	let message = $state('');
	let sending = $state(false);
	let sendError = $state('');
	let sent = $state(false);

	async function send(event: SubmitEvent) {
		event.preventDefault();
		sending = true;
		sendError = '';
		try {
			await api.profiles.sendAcknowledgment(username, { message: message.trim() });
			message = '';
			sent = true;
		} catch (cause) {
			sendError = errorText(cause);
		}
		sending = false;
	}
</script>

<Page title={m.profile()}>
	<Load {load}>
		{#snippet children({ profile, xp, relation, owner }, reload)}
			{const blocked = $derived(blockedReason(profile, relation))}
			<section
				class="hero"
				role="presentation"
				style:--h={hue(profile.username)}
				oncontextmenu={staffMenu}
			>
				<div
					class="cover"
					style:background={profile.banner
						? `center / cover url(${api.media.imageUrl(profile.banner)})`
						: undefined}
				></div>
				<div class="identity">
					<span class="who">
						{#if profile.avatar}
							<button
								type="button"
								class="mono avatar"
								style:--h={hue(profile.username)}
								aria-label={m.view_avatar()}
								title={m.view_avatar()}
								onclick={() => (viewing = username)}
							>
								<AvatarContent avatar={profile.avatar} name={profile.username} size={256} />
							</button>
							{#if viewing === username}
								<Modal title={m.view_avatar()} bare photo onclose={() => (viewing = undefined)}>
									<img class="full" src={api.media.avatarUrl(profile.avatar, 1024)} alt="" />
								</Modal>
							{/if}
						{:else}
							<span class="mono avatar" style:--h={hue(profile.username)}>
								<AvatarContent avatar={undefined} name={profile.username} />
							</span>
						{/if}
						<span class="presence"><PresenceDot presence={profile.presence} /></span>
					</span>
					<div class="names">
						<h2>
							{profile.name || profile.username}
							<Badges {profile} size={18} />
						</h2>
						<span class="muted">
							@{profile.username}{#if profile.pronoun}&nbsp;· {profile.pronoun}{/if}
						</span>
					</div>
					{#if relation?.friends}
						<span class="chip">
							<Heart size={14} />
							{relation.best_friends ? m.enum_BEST_FRIENDS() : m.enum_FRIENDS()}
						</span>
					{/if}
				</div>
				{#if profile.bio}<p class="bio"><Mentions text={profile.bio} /></p>{/if}
				<SocialLinks {profile} />
				<div class="row counts">
					<span class="muted reputation">
						<strong>{profile.reputation.toLocaleString(getLocale())}</strong>
						{m.reputation()}
					</span>
					<button
						type="button"
						class="ghost"
						onclick={() => requireLogin() && (list = { username, kind: 'followers' })}
					>
						<strong>{compact(profile.followers_count)}</strong>
						{m.followers()}
					</button>
					<button
						type="button"
						class="ghost"
						onclick={() => requireLogin() && (list = { username, kind: 'follows' })}
					>
						<strong>{compact(profile.following_count)}</strong>
						{m.following()}
					</button>
					{#if profile.affiliates_count}
						<button
							type="button"
							class="ghost"
							onclick={() => (list = { username, kind: 'affiliates' })}
						>
							<strong>{compact(profile.affiliates_count)}</strong>
							{m.affiliates()}
						</button>
					{/if}
				</div>
				{#if xp}
					<div class="xp">
						<span>
							<strong>{m.level()} {xp.level}</strong> <span class="muted">{xp.xp} XP</span>
						</span>
					</div>
				{/if}
				<div class="row actions">
					{#if mine || owner}
						<button class="primary" onclick={() => editProfile(owner)}>
							<Pencil size={16} />
							{m.edit_profile()}
						</button>
					{:else if relation}
						{const then = $derived((action: Promise<unknown>) => action.then(reload))}
						{#if relation.you_follow === 'pending'}
							<Action label={m.requested()} run={() => then(api.profiles.unfollow(username))} />
						{:else if !relation.you_follow}
							<Action label={m.follow()} primary run={() => then(api.profiles.follow(username))} />
						{/if}
					{/if}
					{#if guest}
						<button class="primary" onclick={requireLogin}>{m.follow()}</button>
					{/if}
					<ProfileMenu
						bind:this={profileMenu}
						staff={session.staff
							? { username, verified: !!profile.verification, onchange: reload }
							: undefined}
						blocked={profile.blocked_by_you}
						best={relation?.friends && !owner
							? {
									marked: relation.you_marked_best,
									toggle: () =>
										(relation.you_marked_best
											? api.profiles.unsetBestFriend(username)
											: api.profiles.setBestFriend(username)
										).then(reload)
								}
							: undefined}
						oncopy={copyLink}
						onunfollow={relation?.you_follow && relation.you_follow !== 'pending' && !owner
							? () => api.profiles.unfollow(username).then(reload)
							: undefined}
						onblock={relation
							? () =>
									(profile.blocked_by_you
										? api.profiles.unblock(username)
										: api.profiles.block(username)
									).then(reload)
							: undefined}
						onreport={mine || guest ? undefined : () => (reporting = username)}
					/>
				</div>
			</section>

			{#if !guest}
				<section class="stack">
					<h3 class="heading"><Award size={18} /> {m.acknowledgments()}</h3>
					{#if !mine}
						{#if blocked}
							<p class="locked"><Lock size={16} /> {blocked}</p>
						{:else}
							<form class="card compose stack" onsubmit={send}>
								<textarea
									rows="3"
									bind:value={message}
									placeholder={m.ack_placeholder()}
									aria-label={m.message()}
									required></textarea>
								<div class="row end">
									{#if sent}<span class="muted ok">{m.ack_sent()}</span>{/if}
									<button class="primary" disabled={sending || !message.trim()}>
										<Award size={16} />
										{m.ack_send()}
									</button>
								</div>
								{#if sendError}<p class="error" role="alert">{sendError}</p>{/if}
							</form>
						{/if}
					{/if}
					<Load load={() => api.profiles.acknowledgments(username)}>
						{#snippet children(acknowledgments, reloadAcks)}
							{const ranked = $derived(rankAcks(acknowledgments))}
							{#each moreAcks ? ranked : ranked.slice(0, ACK_LIMIT) as ack (ack.id)}
								<article class="ack card stack">
									<header class="row">
										{#if ack.sender}
											{const sender = $derived(ack.sender)}
											{const profileUrl = $derived(href(`/u/${sender.username}`))}
											<a href={profileUrl} tabindex="-1" aria-hidden="true">
												<span class="mono small" style:--h={hue(sender.username)}>
													<AvatarContent avatar={sender.avatar} name={sender.username} size={64} />
												</span>
											</a>
											<span class="author">
												<a href={profileUrl}><strong>{sender.name || sender.username}</strong></a>
												<Badges profile={sender} size={14} />
											</span>
											<small class="muted">
												<a href={profileUrl}>@{sender.username}</a> ·
												<time datetime={ack.created_at} title={date(ack.created_at)}>
													{ago(ack.created_at)}
												</time>
											</small>
										{:else}
											<small class="muted">
												<time datetime={ack.created_at} title={date(ack.created_at)}>
													{ago(ack.created_at)}
												</time>
											</small>
										{/if}
										{#if mine}
											<span class="unapprove">
												<Action
													label={m.ack_unapprove()}
													run={() => api.profile.acknowledgments.unapprove(ack.id).then(reloadAcks)}
												/>
											</span>
										{/if}
									</header>
									<blockquote>{ack.message}</blockquote>
									{#if ack.comments?.length}
										<div class="comments stack">
											{#each ack.comments as comment (comment.id)}
												<small>
													<a href={href(`/u/${comment.author.username}`)}>
														<strong>@{comment.author.username}</strong>
													</a>
													<Badges profile={comment.author} size={12} />
													{comment.content}
												</small>
											{/each}
										</div>
									{/if}
									<details>
										<summary class="muted">{m.reply()}</summary>
										<Form
											button={m.reply()}
											fields={[{ name: 'content', label: m.reply(), required: true }]}
											submit={async (v) => {
												await api.profiles.commentAcknowledgment(username, ack.id, {
													content: v.content!
												});
												await reloadAcks();
											}}
										/>
									</details>
								</article>
							{:else}
								<p class="muted empty">{m.ack_empty()}</p>
							{/each}
							{#if !moreAcks && ranked.length > ACK_LIMIT}
								<button type="button" class="ghost" onclick={() => (moreAcks = true)}>
									{m.open_more({ count: ranked.length - ACK_LIMIT })}
								</button>
							{/if}
						{/snippet}
					</Load>
				</section>
			{/if}

			{#if !guest}
				<Load load={() => api.profiles.achievements(username)}>
					{#snippet children(achievements)}
						<!-- vazia: o dono do perfil escondeu as conquistas -->
						{#if achievements.length}<Achievements {achievements} />{/if}
					{/snippet}
				</Load>
			{/if}

			<section class="stack activity">
				<h3 class="heading"><MessagesSquare size={18} /> {m.profile_activity()}</h3>
				<div class="row filters">
					<div class="row kinds" role="group" aria-label={m.profile_activity()}>
						<button
							type="button"
							class={[kind === 'post' && 'primary']}
							aria-pressed={kind === 'post'}
							onclick={() => (kind = 'post')}
						>
							{m.filter_posts()}
						</button>
						<button
							type="button"
							class={[kind === 'comment' && 'primary']}
							aria-pressed={kind === 'comment'}
							onclick={() => (kind = 'comment')}
						>
							{m.filter_comments()}
						</button>
					</div>
					<select bind:value={sort} aria-label={m.sort_new()}>
						<option value="new">{m.sort_new()}</option>
						<option value="popular">{m.sort_top()}</option>
						<option value="views">{m.sort_views()}</option>
						<option value="worst">{m.sort_worst()}</option>
						<option value="comments">{m.sort_comments()}</option>
					</select>
				</div>
				{#if activityError}
					<p class="error" role="alert">{activityError}</p>
				{:else if busy && !items.length}
					<p class="muted empty">{m.loading()}</p>
				{:else if !items.length}
					<p class="muted empty">{m.activity_empty()}</p>
				{/if}
				{#each items as post (post.id)}
					{#if post.parent && post.type !== 'REPOST' && post.type !== 'QUOTE'}
						<div class="entry"><Conversation {post} inline /></div>
					{:else}
						<PostCard {post} />
					{/if}
				{/each}
				{#if more}
					<button disabled={busy} onclick={() => fetchActivity(page + 1)}>{m.load_more()}</button>
				{/if}
			</section>
		{/snippet}
	</Load>
</Page>

{#if reporting === username}
	<ReportDialog
		subject={`@${username}`}
		submit={(report) => api.profiles.report(username, report)}
		onclose={() => (reporting = undefined)}
	/>
{/if}

{#if list?.username === username}
	<FollowList {...list} onclose={() => (list = undefined)} />
{/if}

<style>
	.activity {
		gap: 1.5rem;
	}
	/* Comentários com a conversa acima precisam de respiro entre si. */
	.entry {
		margin-bottom: 1rem;
	}
	.hero {
		position: relative;
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		padding: 0 1.5rem 1.5rem;
	}
	.cover {
		height: 7rem;
		margin: 0 -1.5rem;
		border-radius: var(--radius-lg) var(--radius-lg) 0 0;
		background:
			radial-gradient(circle at 20% 0%, hsl(var(--h) 70% 45% / 0.55), transparent 60%),
			linear-gradient(
				120deg,
				light-dark(hsl(var(--h) 60% 85%), hsl(var(--h) 45% 18%)),
				color-mix(in srgb, var(--accent) 20%, transparent)
			);
	}
	.identity {
		display: flex;
		align-items: flex-start;
		gap: 1rem;
		margin-top: -2.5rem;
		flex-wrap: wrap;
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
		border: 3px solid var(--surface);
		border-radius: 50%;
	}
	.presence :global(.dot) {
		width: 1.15rem;
		height: 1.15rem;
	}
	.avatar {
		width: 5.5rem;
		height: 5.5rem;
		border-radius: 50%;
		font-size: 1.8rem;
		border: 4px solid var(--surface);
	}
	button.avatar {
		padding: 0;
		cursor: zoom-in;
	}
	.full {
		display: block;
		width: min(64rem, calc(100vw - 2rem), calc(100dvh - 2rem));
		aspect-ratio: 1;
		object-fit: contain;
	}
	.names {
		/* Base no conteúdo: sem espaço, o selo de amizade desce em vez de cortar o nome. */
		flex: 1 1 auto;
		min-width: 0;
		/* Nome enorme quebra ao lado do avatar (5.5rem + gap), não vai para baixo dele. */
		max-width: calc(100% - 6.5rem);
		overflow-wrap: anywhere;
		/* Só o avatar invade a capa; o nome começa abaixo dela. */
		padding-top: 3.1rem;
	}
	h2 {
		margin: 0;
		font-size: 1.5rem;
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.25rem 0.7rem;
		border-radius: 99px;
		background: var(--accent-soft);
		color: var(--accent-text);
		font-size: 0.8rem;
		font-weight: 600;
		align-self: flex-end;
		margin-bottom: 0.4rem;
	}
	.bio {
		margin: 1rem 0 0;
		white-space: pre-wrap;
	}
	.counts {
		margin-top: 0.75rem;
		gap: 0.25rem 1.25rem;
	}
	/* Contadores clicáveis alinhados ao texto, com a área do toque em volta. */
	.counts button {
		min-height: 0;
		padding: 0.25rem 0.45rem;
		margin-inline: -0.45rem;
		font-size: 0.9rem;
		font-weight: 400;
		gap: 0.3rem;
	}
	.counts strong {
		color: var(--text);
	}
	.reputation {
		align-self: center;
		font-size: 0.9rem;
	}
	.xp {
		margin-top: 0.75rem;
		font-size: 0.9rem;
	}
	.actions {
		margin-top: 1.25rem;
	}
	.heading {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 1rem 0 0;
		font-size: 1.1rem;
	}
	.heading :global(svg) {
		color: var(--accent);
	}
	.filters select {
		width: auto;
	}
	.locked {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		margin: 0;
		padding: 0.8rem 1rem;
		border: 1px dashed var(--line-strong);
		border-radius: var(--radius);
		color: var(--muted);
		font-size: 0.9rem;
	}
	.compose {
		padding: 1rem;
	}
	.end {
		justify-content: flex-end;
	}
	.ok {
		margin-right: auto;
		font-size: 0.85rem;
		color: var(--success);
	}
	.ack header {
		gap: 0.5rem;
	}
	.mono.small {
		width: 1.8rem;
		height: 1.8rem;
		border-radius: 50%;
		font-size: 0.7rem;
	}
	.author {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
	}
	.ack header a:hover,
	.comments a:hover {
		text-decoration: underline;
	}
	blockquote {
		margin: 0;
		padding-left: 0.9rem;
		border-left: 3px solid var(--accent);
		white-space: pre-wrap;
	}
	.comments {
		gap: 0.3rem;
		padding: 0.6rem 0.8rem;
		background: var(--bg);
		border-radius: var(--radius);
	}
	summary {
		cursor: pointer;
		font-weight: 500;
	}
	details[open] summary {
		margin-bottom: 0.75rem;
	}
	.unapprove {
		margin-left: auto;
	}
	.empty {
		text-align: center;
		padding: 1.5rem 0;
	}
</style>
