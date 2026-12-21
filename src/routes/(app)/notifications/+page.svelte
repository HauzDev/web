<script lang="ts">
	import AtSign from '@lucide/svelte/icons/at-sign';
	import BadgeCheck from '@lucide/svelte/icons/badge-check';
	import CalendarDays from '@lucide/svelte/icons/calendar-days';
	import ChartColumn from '@lucide/svelte/icons/chart-column';
	import ArrowBigUp from '@lucide/svelte/icons/arrow-big-up';
	import Building from '@lucide/svelte/icons/building-2';
	import Heart from '@lucide/svelte/icons/heart';
	import MessageCircle from '@lucide/svelte/icons/message-circle';
	import Quote from '@lucide/svelte/icons/quote';
	import Repeat from '@lucide/svelte/icons/repeat-2';
	import ShieldAlert from '@lucide/svelte/icons/shield-alert';
	import Ticket from '@lucide/svelte/icons/ticket';
	import UserPlus from '@lucide/svelte/icons/user-plus';
	import Users from '@lucide/svelte/icons/users';
	import { onMount } from 'svelte';
	import { enable, preferences, supported } from '#lib/browser-notifications.svelte.ts';
	import { api } from '#lib/api.ts';
	import { href } from '#lib/nav.ts';
	import { live } from '#lib/notifications.svelte.ts';
	import { describe, type AppNotification } from '#lib/notification-text.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { actor, session } from '#lib/session.svelte.ts';
	import { ago, date, hue } from '#lib/text.ts';
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import Action from '#lib/components/Action.svelte';
	import Load from '#lib/components/Load.svelte';
	import Page from '#lib/components/Page.svelte';

	const icons = {
		FOLLOW: UserPlus,
		FOLLOW_REQUEST: UserPlus,
		FOLLOW_ACCEPTED: UserPlus,
		BEST_FRIEND: Heart,
		COMMENT: MessageCircle,
		MENTION: AtSign,
		LIKE: ArrowBigUp,
		REPOST: Repeat,
		QUOTE: Quote,
		POLL_VOTE: ChartColumn,
		POLL_ENDED: ChartColumn,
		INVITE_USED: Ticket,
		ACKNOWLEDGMENT: BadgeCheck,
		ACKNOWLEDGMENT_APPROVED: BadgeCheck,
		ACKNOWLEDGMENT_COMMENT: BadgeCheck,
		EVENT_REMINDER: CalendarDays,
		EVENT_STARTED: CalendarDays,
		EVENT_UPDATED: CalendarDays,
		EVENT_ATTENDEE: CalendarDays,
		INVITE_RECEIVED: Ticket,
		ORGANIZATION_INVITE: Building,
		ORGANIZATION_MEMBER: Building,
		ORGANIZATION_MEMBERSHIP: Building,
		COMMUNITY_MEMBER: Users,
		COMMUNITY_REQUEST: Users,
		COMMUNITY_ROLE: Users,
		COMMUNITY_MODERATION: ShieldAlert,
		MODERATION: ShieldAlert
	};

	const DISMISSED = 'hauz.notifications-offer-dismissed';
	let offer = $state(false);
	function refreshOffer() {
		offer =
			supported() &&
			!preferences().enabled &&
			Notification.permission !== 'denied' &&
			localStorage.getItem(DISMISSED) !== '1';
	}
	function dismissOffer() {
		localStorage.setItem(DISMISSED, '1');
		offer = false;
	}
	onMount(refreshOffer);

	async function load() {
		const data = await api.me.notifications({ limit: 50 });
		// O número do menu acompanha o que o servidor diz, não o que se supõe após marcar.
		session.unread = data.unread;
		return data;
	}

	/** Abrir qualquer link ou botão do aviso o marca como lido (num agrupado, o grupo todo). */
	async function open(item: AppNotification, event: MouseEvent) {
		if (item.read_at || !(event.target as Element).closest('a, button')) return;
		// auxclick também dispara no botão direito, que não abre nada.
		if (event.button > 1) return;
		// Sem aviso na tela: falhar aqui não pode atrapalhar a navegação.
		try {
			await api.me.readNotifications({ ids: [item.id] });
			session.unread = (await api.me.notifications({ unread: true, limit: 1 })).unread;
		} catch {
			// Continua como não lida.
		}
	}
</script>

<Page title={m.notifications()}>
	<Load {load} refresh={live.version}>
		{#snippet children(data, reload)}
			{#if offer}
				<div class="card offer">
					<p>{m.notifications_offer()}</p>
					<div class="row">
						<Action
							label={m.browser_enable()}
							run={async () => {
								await enable();
								refreshOffer();
							}}
						/>
						<button class="ghost" onclick={dismissOffer}>{m.not_now()}</button>
					</div>
				</div>
			{/if}
			{#if data.unread || data.notifications.some((item) => item.read_at)}
				<div class="row">
					{#if data.unread}
						<Action
							label={m.mark_read()}
							run={async () => {
								await api.me.readNotifications();
								await reload();
							}}
						/>
					{/if}
					{#if data.notifications.some((item) => item.read_at)}
						<Action
							label={m.clear_notifications()}
							run={async () => {
								await api.me.clearReadNotifications();
								await reload();
							}}
						/>
					{/if}
				</div>
			{/if}
			{#each data.notifications as item (item.id)}
				{const info = $derived(describe(item))}
				{const Icon = $derived(icons[item.type] ?? ShieldAlert)}
				<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (o teclado aciona os links e botões de dentro, que geram o clique) -->
				<div
					class={['card item', !item.read_at && 'fresh']}
					onclick={(event) => open(item, event)}
					onauxclick={(event) => open(item, event)}
				>
					<span class="media" aria-hidden="true">
						{#if item.actor && info.who.length}
							<span class="mono avatar" style:--h={hue(item.actor.username)}>
								<AvatarContent avatar={item.actor.avatar} name={item.actor.username} />
							</span>
							<span class="kind"><Icon size={12} /></span>
						{:else}
							<span class="avatar plain"><Icon size={20} /></span>
						{/if}
					</span>
					<div class="stack body">
						<p>
							{#each info.who as part, index (index)}
								{#if part.username}
									<a href={href(`/u/${part.username}`)}><strong>{part.text}</strong></a>
								{:else}{part.text}{/if}
							{/each}
							{info.text}
							{#if info.community}
								<a href={href(`/c/${encodeURIComponent(info.community)}`)}>
									<strong>c/{info.community}</strong>
								</a>
							{/if}
						</p>
						{#if info.detail}<small>{info.detail}</small>{/if}
						{#if info.excerpt}<blockquote>{info.excerpt}</blockquote>{/if}
						<small class="muted meta">
							<time datetime={item.created_at} title={date(item.created_at)}>
								{ago(item.created_at)}
							</time>
							{#if !item.read_at}<span class="new">{m.unread()}</span>{/if}
							{#if info.path && !(item.type === 'INVITE_RECEIVED' && session.organization)}
								<a href={href(info.path)}>
									{item.post_id
										? m.view_post()
										: item.type === 'INVITE_RECEIVED'
											? m.view_invites()
											: m.n_open()}
								</a>
							{/if}
						</small>
						{#if item.type === 'FOLLOW_REQUEST' && item.actor && actor()}
							{const requester = $derived(item.actor.username)}
							<div class="row">
								<Action
									label={m.accept()}
									run={async () => {
										await api.profiles.acceptFollowRequest(actor()!.username, requester);
										await reload();
									}}
								/>
								<Action
									label={m.reject()}
									run={async () => {
										await api.profiles.rejectFollowRequest(actor()!.username, requester);
										await reload();
									}}
								/>
							</div>
						{/if}
					</div>
				</div>
			{:else}
				<p class="empty-state">{m.empty()}</p>
			{/each}
		{/snippet}
	</Load>
</Page>

<style>
	.offer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.9rem 1rem;
	}
	.item {
		display: flex;
		gap: 0.85rem;
		padding: 0.9rem 1rem;
	}
	.item.fresh {
		border-left: 3px solid var(--accent);
		background: var(--accent-soft);
	}
	.media {
		position: relative;
		flex: none;
		align-self: flex-start;
	}
	.avatar {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		overflow: hidden;
		border-radius: 10px;
		font-size: 0.8rem;
	}
	.avatar.plain {
		background: var(--hover);
		color: var(--accent);
	}
	.kind {
		position: absolute;
		right: -0.3rem;
		bottom: -0.3rem;
		display: grid;
		place-items: center;
		width: 1.25rem;
		height: 1.25rem;
		border-radius: 50%;
		background: var(--accent);
		color: var(--on-accent);
		border: 2px solid var(--surface);
	}
	.body {
		flex: 1;
		min-width: 0;
		gap: 0.3rem;
		overflow-wrap: anywhere;
	}
	p,
	blockquote {
		margin: 0;
	}
	blockquote {
		padding-left: 0.6rem;
		border-left: 2px solid var(--line-strong);
		color: var(--muted);
		font-size: 0.9rem;
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}
	.new {
		color: var(--accent-text);
		font-weight: 600;
	}
</style>
