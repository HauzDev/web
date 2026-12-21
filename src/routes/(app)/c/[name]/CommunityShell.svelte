<script lang="ts">
	import Mentions from '#lib/components/Mentions.svelte';
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import { popover } from '#lib/a11y.ts';
	import { communityMenuOpener } from '#lib/community-menu.ts';
	import Modal from '#lib/components/Modal.svelte';
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import Plus from '@lucide/svelte/icons/plus';
	import LogOut from '@lucide/svelte/icons/log-out';
	import FolderPlus from '@lucide/svelte/icons/folder-plus';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import Hash from '@lucide/svelte/icons/hash';
	import CalendarDays from '@lucide/svelte/icons/calendar-days';
	import Rss from '@lucide/svelte/icons/rss';
	import Settings from '@lucide/svelte/icons/settings';
	import Users from '@lucide/svelte/icons/users';
	import ChevronUp from '@lucide/svelte/icons/chevron-up';
	import { untrack, type Component, type Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import {
		CommunityPermission,
		hasPermission,
		type Channel,
		type Community,
		type MemberSidebar as Sidebar
	} from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { href } from '#lib/nav.ts';
	import StaffItems from '#lib/components/StaffItems.svelte';
	import VerificationIcon from '#lib/components/VerificationIcon.svelte';
	import { loadCommunities, requireLogin, session } from '#lib/session.svelte.ts';
	import { acting } from '#lib/acting.ts';
	import { subscribeCommunity, type CommunityChange } from '#lib/notifications.svelte.ts';
	import { compact, errorText, hue } from '#lib/text.ts';
	import CommunityEvents from './CommunityEvents.svelte';
	import {
		channelDestination,
		channelName,
		groupChannels,
		movedChannels,
		type Destination
	} from '#lib/channels.ts';
	import ChannelActions, { type ChannelRequest } from '#lib/components/ChannelActions.svelte';
	import { scrollsSideways, touchable } from '#lib/touch.ts';
	import RulesDialog from '#lib/components/RulesDialog.svelte';
	import MemberSidebar from './MemberSidebar.svelte';
	import { setCommunity } from './context';

	let {
		name,
		channel: postChannel,
		children
	}: {
		name: string;
		/** Na página de uma postagem, o canal onde ela foi publicada. */
		channel?: string | undefined;
		children: Snippet;
	} = $props();

	let current = $derived(page.params.channel ?? postChannel);
	let onFeed = $derived(!current && !!page.params.name);

	// A gaveta fica no layout e não enxerga o canal de uma postagem pelo endereço.
	$effect(() => {
		if (page.params.name) return;
		session.viewing = { community: name, channel: postChannel };
		return () => (session.viewing = undefined);
	});

	let community = $state<Community>();
	let channels = $state<Channel[]>([]);
	let error = $state('');
	let menu = $state(false);
	/** Posição do ponteiro quando o menu abre pelo botão direito. */
	let menuAt = $state<{ x: number; y: number }>();

	function staffMenu(event: MouseEvent) {
		if (!session.staff || !community) return;
		event.preventDefault();
		menuAt = {
			x: Math.max(8, Math.min(event.clientX, window.innerWidth - 250)),
			y: Math.max(8, Math.min(event.clientY, window.innerHeight - 330))
		};
		menu = true;
	}
	let eventsOpen = $state(false);
	const openCommunityMenu = communityMenuOpener();
	// No celular os canais ficam na gaveta; a lista daqui só abre para gerenciá-los.
	const narrow = new MediaQuery('max-width: 900px');
	let arranging = $state(false);
	$effect(() => {
		void page.url.pathname;
		arranging = false;
	});
	let groups = $derived(groupChannels(channels));
	let request = $state<ChannelRequest>();

	function startCreating(type: 1 | 2, parent?: string) {
		menu = false;
		request = { create: type, parent };
	}

	const base = untrack(() => `/c/${encodeURIComponent(name)}`);

	setCommunity({
		get community() {
			return community!;
		},
		get channels() {
			return channels;
		},
		reload: () => load()
	});

	// Permissões somadas dos meus cargos; a API continua sendo quem autoriza de fato.
	let mask = $state(0);
	const can = (permission: number) => hasPermission(mask, permission);
	let canChannels = $derived(can(CommunityPermission.ManageChannels));
	let canRoles = $derived(can(CommunityPermission.ManageRoles));
	let canEvents = $derived(can(CommunityPermission.ManageEvents));
	let canManage = $derived(
		canChannels ||
			canRoles ||
			[
				CommunityPermission.ManageCommunity,
				CommunityPermission.ManageMembers,
				CommunityPermission.DeletePosts
			].some(can)
	);

	async function loadPermissions() {
		const mine = community?.me?.roles ?? [];
		const roles = mine.length ? await api.communities.roles.list(name).catch(() => []) : [];
		mask = roles
			.filter((role) => mine.includes(role.id))
			.reduce((total, role) => total | role.permissions, 0);
	}

	// Arrastar (ou Alt + setas) muda canais e categorias de lugar.
	const coarse = new MediaQuery('pointer: coarse');
	let dragged = $state<Channel>();
	let over = $state('');
	let moving = false;

	/** Canais na ordem em que aparecem. */
	let ordered = $derived([
		...groups.loose,
		...groups.categories.flatMap(({ channels: children }) => children)
	]);
	let onlyCategories = $derived(groups.categories.map(({ category }) => category));
	const destination = (item: Channel, target?: Channel) =>
		channelDestination(channels, item, target);

	async function move(item: Channel, to: Destination | undefined) {
		if (moving || !to) return;
		moving = true;
		// Mostra a nova ordem já; a lista do servidor confirma depois.
		channels = movedChannels(channels, item.id, to);
		let failure = '';
		try {
			await api.communities.channels.move(name, { channel_id: item.id, ...to });
		} catch (cause) {
			failure = errorText(cause);
		}
		await load();
		if (failure) error = failure;
		moving = false;
	}

	function drop() {
		dragged = undefined;
		over = '';
	}

	function draggableProps(channel: Channel) {
		return {
			draggable: canChannels && !coarse.current,
			ondragstart: (event: DragEvent) => {
				dragged = channel;
				event.dataTransfer?.setData('text/plain', channelName(channel.name));
			},
			ondragend: drop,
			onkeydown: (event: KeyboardEvent) => {
				const delta = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
				if (!canChannels || !event.altKey || !delta) return;
				event.preventDefault();
				const siblings =
					channel.type === 2
						? onlyCategories
						: ordered.filter((c) => c.parent_id === channel.parent_id);
				const target = siblings[siblings.findIndex((c) => c.id === channel.id) + delta];
				if (target) void move(channel, destination(channel, target));
			}
		};
	}

	/** Onde se pode soltar; sem canal é o topo, que tira o canal da categoria. */
	function dropProps(target?: Channel) {
		return {
			ondragover: (event: DragEvent) => {
				if (!dragged || !destination(dragged, target)) return;
				event.preventDefault();
				over = target?.id ?? 'root';
			},
			ondragleave: () => (over = ''),
			ondrop: (event: DragEvent) => {
				event.preventDefault();
				const item = dragged;
				drop();
				if (item) void move(item, destination(item, target));
			}
		};
	}

	function openContext(event: MouseEvent, channel: Channel) {
		event.preventDefault();
		menu = false;
		let { clientX: x, clientY: y } = event;
		// Aberto pelo teclado ou por leitor de tela não há ponteiro: usa o próprio elemento.
		if (!x && !y)
			({ left: x, bottom: y } = (event.currentTarget as Element).getBoundingClientRect());
		request = { channel, x, y };
	}

	/** Toque: segurar abre o menu, segurar e mover reordena; na categoria, o lado abre o menu. */
	function gestures(channel: Channel) {
		const open = (x: number, y: number) => {
			menu = false;
			request = { channel, x, y };
		};
		const target = (id: string) => channels.find((item) => item.id === id);
		const allowed = (id: string) =>
			id === 'root' ? destination(channel) : target(id) && destination(channel, target(id));
		return touchable({
			hold: (_, x, y) => open(x, y),
			drag: {
				enabled: () => canChannels,
				over: (id) => (over = id && allowed(id) ? id : ''),
				drop: (id) => {
					if (id) void move(channel, allowed(id));
				}
			},
			...(channel.type === 2 && {
				swipe: {
					enabled: () => canChannels || canRoles,
					run: (element: HTMLElement) => {
						const { left, bottom } = element.getBoundingClientRect();
						open(left, bottom);
					}
				}
			})
		});
	}

	// No celular os membros entram pela direita, arrastando ao contrário da lista de canais.
	let membersDrag = $state<number>();
	let swipe: { x: number; y: number; width: number; horizontal?: boolean } | undefined;
	$effect(() => {
		void page.url.pathname;
		membersOpen = false;
	});

	function touchStart(event: TouchEvent) {
		swipe = undefined;
		const touch = event.touches[0];
		if (!narrow.current || !sidebar || event.touches.length !== 1 || !touch) return;
		if (scrollsSideways(event.target as Element)) return;
		const width = Math.min(288, window.innerWidth * 0.85);
		swipe = { x: touch.clientX, y: touch.clientY, width };
	}
	function touchMove(event: TouchEvent) {
		const touch = event.touches[0];
		if (!swipe || !touch) return;
		const dx = touch.clientX - swipe.x;
		const dy = touch.clientY - swipe.y;
		if (swipe.horizontal === undefined) {
			if (Math.hypot(dx, dy) < 10) return;
			swipe.horizontal = Math.abs(dx) > Math.abs(dy) * 1.5 && (membersOpen ? dx > 0 : dx < 0);
		}
		if (!swipe.horizontal) return;
		membersDrag = Math.max(0, Math.min(swipe.width, (membersOpen ? 0 : swipe.width) + dx));
	}
	function touchEnd() {
		if (swipe && membersDrag !== undefined) {
			const travelled = membersOpen ? membersDrag : swipe.width - membersDrag;
			if (travelled > Math.min(80, swipe.width / 3)) membersOpen = !membersOpen;
		}
		swipe = membersDrag = undefined;
	}

	async function load() {
		error = '';
		try {
			[community, channels] = await Promise.all([
				api.communities.get(name),
				api.communities.channels.list(name)
			]);
			await loadPermissions();
		} catch (cause) {
			error = errorText(cause);
		}
	}

	async function toggleMembership() {
		if (!requireLogin()) return;
		try {
			if (community?.me) {
				await api.communities.leave(name);
				await loadCommunities();
				await goto(href('/app'));
			} else {
				await api.communities.join(name);
				await Promise.all([loadCommunities(), load()]);
			}
		} catch (cause) {
			error = errorText(cause);
		}
	}

	// Sem ver canal nenhum a API recusa: aí não há contadores nem lista.
	let sidebar = $state.raw<Sidebar>();
	let membersOpen = $state(false);
	let rulesOpen = $state(false);
	let descriptionOpen = $state(false);
	let collapsed = $state<Record<string, boolean>>({});
	let channelsWidth = $state(
		Number(typeof localStorage === 'undefined' ? 0 : localStorage.getItem('channels-width')) || 224
	);
	function resize(event: PointerEvent) {
		const handle = event.currentTarget as HTMLElement;
		const left = handle.parentElement!.getBoundingClientRect().left;
		handle.setPointerCapture(event.pointerId);
		const moveTo = (e: PointerEvent) =>
			(channelsWidth = Math.max(160, Math.min(480, Math.round(e.clientX - left))));
		const stop = () => {
			handle.removeEventListener('pointermove', moveTo);
			handle.removeEventListener('pointerup', stop);
			localStorage.setItem('channels-width', String(channelsWidth));
		};
		handle.addEventListener('pointermove', moveTo);
		handle.addEventListener('pointerup', stop);
	}
	const wide = new MediaQuery('min-width: 1200px');
	let ticket = 0;
	async function loadSidebar(channel: string | undefined) {
		const request = ++ticket;
		const result = await api.communities
			.sidebar(name, channel ? { channel_id: channel } : {})
			.catch(() => undefined);
		if (request === ticket) sidebar = result;
	}
	$effect(() => {
		const channel = current;
		if (session.status !== 'ready') return;
		// A participação muda o que se pode ver.
		void community?.me;
		untrack(() => void loadSidebar(channel));
		const timer = setInterval(() => void loadSidebar(channel), 60_000);
		return () => clearInterval(timer);
	});

	/** Alguém mudou a comunidade: busca de novo só o que o aviso pede. */
	async function refresh(kinds: Set<CommunityChange>) {
		if (kinds.size === 1 && kinds.has('presence')) return loadSidebar(current);
		const open = current;
		const listed = channels.some((item) => item.id === open);
		await load();
		void loadSidebar(current);
		if (kinds.has('community')) void loadCommunities().catch(() => {});
		// O canal aberto foi apagado ou deixou de ser visível.
		if (listed && current === open && !channels.some((item) => item.id === open))
			await goto(href(base));
	}
	$effect(() => {
		if (session.status !== 'ready' || session.switching) return;
		return untrack(() =>
			subscribeCommunity(
				name,
				acting()?.id,
				(kinds) => void refresh(kinds),
				() => void load()
			)
		);
	});

	// Abrir o canal apaga a bolinha dele.
	$effect(() => {
		const id = current;
		const open = community?.me && channels.find((item) => item.id === id);
		if (!open) return;
		untrack(() => {
			open.unread = false;
			void api.communities.channels.seen(name, open.id).catch(() => {});
		});
	});

	void load();
</script>

{#snippet options(channel: Channel)}
	{#if canChannels || canRoles}
		<button
			class="ghost add"
			title={m.more_options()}
			aria-label={`${m.more_options()}: ${channelName(channel.name)}`}
			onclick={(event) => openContext(event, channel)}
		>
			<Ellipsis size={14} />
		</button>
	{/if}
{/snippet}

{#snippet link(channel: Channel, Icon: Component, label: string)}
	<div
		class={['channel holdable', over === channel.id && 'over']}
		role="presentation"
		data-drop={channel.id}
		{...dropProps(channel)}
		{@attach gestures(channel)}
	>
		{#if channel.type === 3}
			<a
				class="tab"
				{...draggableProps(channel)}
				oncontextmenu={(event) => openContext(event, channel)}
				href={channel.url}
				target="_blank"
				rel="noopener noreferrer nofollow ugc"
			>
				<ExternalLink size={15} />
				{channelName(label)}
			</a>
		{:else}
			<a
				class={['tab', current === channel.id && 'active', channel.unread && current !== channel.id && 'unread']}
				{...draggableProps(channel)}
				oncontextmenu={(event) => openContext(event, channel)}
				aria-current={current === channel.id ? 'page' : undefined}
				href={href(`${base}/${channel.id}`)}
			>
				<Icon size={15} />
				{channelName(label)}
				{#if channel.unread && current !== channel.id}
					<span class="new" role="img" aria-label={m.new_content()} title={m.new_content()}></span>
				{/if}
			</a>
		{/if}
		{@render options(channel)}
	</div>
{/snippet}

<svelte:head><title>c/{name} · Hauz</title></svelte:head>

<svelte:window
	onkeydown={(event) => {
		if (event.key === 'Escape' && membersOpen && !event.defaultPrevented) membersOpen = false;
	}}
/>

<div
	class="community"
	role="presentation"
	ontouchstart={touchStart}
	ontouchmove={touchMove}
	ontouchend={touchEnd}
	ontouchcancel={touchEnd}
>
	<section
		class={['hero', (community?.banner) && 'pictured']}
		oncontextmenu={staffMenu}
		aria-label={`c/${name}`}
		style:--h={hue(name)}
		style:background={community?.banner
			? `linear-gradient(#0009, #0009), center / cover url(${api.media.imageUrl(community.banner)})`
			: undefined}
	>
		<span class="mono badge" aria-hidden="true" style:--h={hue(name)}>
			<AvatarContent avatar={community?.avatar} {name} />
		</span>
		<div class="info">
			<h1>
				{#if session.status === 'ready'}
					<span class="anchor">
						<button
							class="name"
							aria-haspopup="true"
							aria-expanded={menu}
							onclick={(event) => {
								// O clique na janela fecharia o menu recém-aberto.
								event.stopPropagation();
								if (!community || !(community.me || session.staff)) {
									openCommunityMenu(name, event.currentTarget, () => void load());
									return;
								}
								menuAt = undefined;
								menu = !menu;
							}}
						>
							c/{name}
							{#if community && (community.me || session.staff)}
								<ChevronDown size={18} />
							{/if}
						</button>
						{#if menu}
							<button
								class="backdrop"
								tabindex="-1"
								aria-hidden="true"
								aria-label={m.close()}
								onclick={() => (menu = false)}
							></button>
							<div
								class={['dropdown', menuAt && 'context']}
								style:left={menuAt && `${menuAt.x}px`}
								style:top={menuAt && `${menuAt.y}px`}
								{@attach popover(() => (menu = false))}
							>
								{#if narrow.current && canEvents}
									<button
										onclick={() => {
											menu = false;
											eventsOpen = true;
										}}
									>
										<CalendarDays size={16} />
										{m.community_events()}
									</button>
								{/if}
								{#if canChannels}
									<button onclick={() => startCreating(1)}>
										<Hash size={16} />
										{m.new_channel()}
									</button>
									<button onclick={() => startCreating(2)}>
										<FolderPlus size={16} />
										{m.new_category()}
									</button>
								{/if}
								{#if canManage}
									<a href={href(`${base}/manage`)} onclick={() => (menu = false)}>
										<Settings size={16} />
										{m.manage_community()}
									</a>
								{/if}
								{#if community?.me}
									<button class="error" onclick={toggleMembership}>
										<LogOut size={16} />
										{m.leave()}
									</button>
								{/if}
								{#if session.staff}
									<StaffItems
										target={{ community: name }}
										verified={!!community?.verification}
										onchange={load}
										onchoose={() => (menu = false)}
									/>
								{/if}
							</div>
						{/if}
					</span>
				{:else}
					c/{name}
				{/if}
				{#if community?.verification}
					<VerificationIcon type={community.verification} community size={18} />
				{/if}
			</h1>
			{#if community?.description}
				{#if narrow.current}
					<button class="desc muted" onclick={() => (descriptionOpen = true)}>
						{community.description}
					</button>
				{:else}
					<p class="muted"><Mentions text={community.description} /></p>
				{/if}
			{/if}
			{#if sidebar}
				<div class="counts muted">
					<span>
						{sidebar.total === 1
							? m.members_count_one()
							: m.members_count({ count: compact(sidebar.total) })}
					</span>
					<span class="online">{m.online_count({ count: compact(sidebar.online) })}</span>
				</div>
			{/if}
		</div>
		<div class="tools">
			{#if community && !community.me}
				<button class="primary" onclick={toggleMembership}>{m.join()}</button>
			{/if}
			{#if sidebar && !wide.current}
				<button
					class={['ghost more', narrow.current && coarse.current && 'sr-only']}
					title={m.members()}
					aria-label={m.members()}
					onclick={() => (membersOpen = true)}
				>
					<Users size={18} />
				</button>
			{/if}
		</div>
	</section>
	{#if error}
		<div class="notice">
			<p class="error" role="alert">{error}</p>
			<button onclick={load}>{m.retry()}</button>
		</div>
	{/if}
	<div class={['main', arranging && 'arranging']}>
		{#if community}
			<nav class="channels" aria-label={m.channel()} style:--cw={`${channelsWidth}px`}>
				<a
					class={['tab', onFeed && 'active', over === 'root' && 'over']}
					data-drop="root"
					{...dropProps()}
					aria-current={onFeed ? 'page' : undefined}
					href={href(base)}
				>
					<Rss size={15} />
					{m.community_feed()}
				</a>
				{#if canEvents}
					<button class="tab" onclick={() => (eventsOpen = true)}>
						<CalendarDays size={15} />
						{m.community_events()}
					</button>
				{/if}
				{#each groups.loose as channel (channel.id)}
					{@render link(channel, Hash, channel.name)}
				{/each}
				{#each groups.categories as { category, channels: children } (category.id)}
					<div class="group" role="group" aria-label={channelName(category.name)}>
						<div
							class={['category-row holdable', over === category.id && 'over']}
							data-drop={category.id}
							{@attach gestures(category)}
							oncontextmenu={(event) => openContext(event, category)}
							{...dropProps(category)}
							role="presentation"
						>
							<svelte:element
								this={canChannels ? 'button' : 'span'}
								class="category"
								{...draggableProps(category)}
							>
								{channelName(category.name)}
							</svelte:element>
							<button
								class="ghost add fold"
								title={collapsed[category.id] ? m.show() : m.hide()}
								aria-label={`${collapsed[category.id] ? m.show() : m.hide()}: ${channelName(category.name)}`}
								aria-expanded={!collapsed[category.id]}
								onclick={() => (collapsed[category.id] = !collapsed[category.id])}
							>
								{#if collapsed[category.id]}<ChevronUp size={14} />{:else}<ChevronDown
										size={14}
									/>{/if}
							</button>
							<span class="spacer"></span>
							{#if canChannels}
								<button
									class="ghost add"
									title={m.new_channel()}
									aria-label={`${m.new_channel()}: ${channelName(category.name)}`}
									onclick={() => startCreating(1, category.id)}
								>
									<Plus size={14} />
								</button>
							{/if}
						</div>
						{#if !collapsed[category.id]}
							{#each children as channel (channel.id)}
								{@render link(channel, Hash, channel.name)}
							{/each}
						{/if}
					</div>
				{/each}
			</nav>
			<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
			<div
				class="resizer"
				role="separator"
				aria-orientation="vertical"
				aria-label={m.channels()}
				aria-valuenow={channelsWidth}
				tabindex="0"
				onpointerdown={resize}
				onkeydown={(event) => {
					const d = event.key === 'ArrowLeft' ? -16 : event.key === 'ArrowRight' ? 16 : 0;
					if (!d) return;
					channelsWidth = Math.max(160, Math.min(480, channelsWidth + d));
					localStorage.setItem('channels-width', String(channelsWidth));
				}}
			></div>
		{/if}
		<div class="body">
			{#if community}
				{@render children()}
			{:else if !error}
				<p role="status" class="center loading" style="flex: 1; min-height: 0">{m.loading()}</p>
			{/if}
		</div>
		{#if sidebar && wide.current}
			<aside class="members" aria-label={m.members()}>
				<MemberSidebar {sidebar} community={name} />
			</aside>
		{/if}
	</div>
	{#if narrow.current && sidebar && (membersOpen || membersDrag !== undefined)}
		<button
			class="scrim"
			tabindex="-1"
			aria-hidden="true"
			aria-label={m.close()}
			onclick={() => (membersOpen = false)}
		></button>
		<aside
			class="sheet"
			aria-label={m.members()}
			tabindex="-1"
			style:transform={membersDrag === undefined ? undefined : `translateX(${membersDrag}px)`}
			{@attach (node) => node.focus({ preventScroll: true })}
		>
			<MemberSidebar {sidebar} community={name} />
		</aside>
	{/if}
</div>

{#if membersOpen && sidebar && !narrow.current}
	<Modal title={m.members()} onclose={() => (membersOpen = false)}>
		<MemberSidebar {sidebar} community={name} />
	</Modal>
{/if}

{#if descriptionOpen && community?.description}
	<Modal title={m.description()} onclose={() => (descriptionOpen = false)}>
		<p style="white-space: pre-wrap; overflow-wrap: anywhere">{community.description}</p>
	</Modal>
{/if}

{#if rulesOpen}
	<RulesDialog
		community={name}
		channel={current}
		name={channels.find((item) => item.id === current)?.name}
		onclose={() => (rulesOpen = false)}
	/>
{/if}

<ChannelActions
	community={name}
	{channels}
	{current}
	{canChannels}
	{canRoles}
	bind:request
	onchange={load}
	onerror={(message) => (error = message)}
/>

{#if eventsOpen}
	<CommunityEvents community={name} {channels} onclose={() => (eventsOpen = false)} />
{/if}

<style>
	.community {
		display: flex;
		flex-direction: column;
		min-width: 0;
		height: 100%;
	}
	.hero {
		position: relative;
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 1.5rem 2rem 1.1rem;
		background:
			radial-gradient(ellipse at 0% 0%, hsl(var(--h) 50% 40% / 0.14), transparent 55%), var(--main);
	}
	.pictured,
	.pictured .muted {
		color: #fff;
	}
	.badge {
		width: 3.5rem;
		height: 3.5rem;
		border-radius: 14px;
		font-size: 1.2rem;
	}
	.info {
		flex: 1;
		min-width: 0;
	}
	.name {
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
	}
	h1 {
		margin: 0;
		font-size: 1.4rem;
	}
	.info p {
		margin: 0.15rem 0 0;
		font-size: 0.9rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.tools {
		position: relative;
		display: flex;
		gap: 0.5rem;
	}
	.more {
		border-color: var(--line-strong);
	}
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 3;
		background: none;
		border: 0;
		cursor: default;
	}
	.anchor {
		position: relative;
		display: inline-block;
	}
	.dropdown {
		position: absolute;
		top: calc(100% + 0.4rem);
		left: 0;
		font-weight: normal;
		white-space: normal;
		z-index: 4;
		width: 15rem;
		display: flex;
		flex-direction: column;
		background: var(--surface);
		border: 1px solid var(--line-strong);
		border-radius: 12px;
		padding: 0.35rem;
		box-shadow: var(--shadow);
	}
	.dropdown > * {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		gap: 0.55rem;
		background: none;
		border: 0;
		border-radius: 8px;
		padding: 0.5rem 0.6rem;
		text-align: left;
		font-size: 0.9rem;
	}
	.dropdown > *:hover {
		background: var(--hover);
	}
	.dropdown.context {
		position: fixed;
		right: auto;
		width: 14rem;
		z-index: 5;
	}
	.scrim {
		position: fixed;
		inset: 0 0 var(--tabbar, 0px) 0;
		z-index: 4;
		background: #0008;
		border: 0;
		border-radius: 0;
	}
	.sheet {
		position: fixed;
		inset: 0 0 var(--tabbar, 0px) auto;
		z-index: 5;
		width: min(18rem, 85vw);
		box-sizing: border-box;
		padding: 0.5rem;
		overflow-y: auto;
		background: var(--bg-image), var(--side);
		border-left: 1px solid var(--line);
		box-shadow: var(--shadow);
	}
	.main {
		flex: 1;
		min-height: 0;
		display: flex;
		border-top: 1px solid var(--line);
	}
	.channels {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		width: var(--cw, 14rem);
		flex-shrink: 0;
		padding: 0.75rem 0.5rem;
		border-right: 1px solid var(--line);
		overflow-y: auto;
		scrollbar-width: thin;
	}
	.group {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		margin-top: 0.9rem;
	}
	.category-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 0.25rem 0.2rem 0.6rem;
	}
	.category {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--faint);
		white-space: nowrap;
		cursor: context-menu;
	}
	.tab {
		display: flex;
		justify-content: flex-start;
		background: none;
		border: 0;
		text-align: left;
		align-items: center;
		gap: 0.45rem;
		padding: 0.45rem 0.6rem;
		border-radius: 8px;
		color: var(--muted);
		font-size: 0.9rem;
		font-weight: 500;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		transition:
			color 0.12s,
			background 0.12s;
	}
	.tab :global(svg) {
		flex-shrink: 0;
		color: var(--faint);
	}
	.tab:hover {
		color: var(--text);
		background: var(--hover);
	}
	.tab.active {
		color: var(--text);
		background: var(--hover);
		font-weight: 700;
	}
	.tab.unread {
		color: var(--text);
	}
	.new {
		flex: none;
		width: 0.45rem;
		height: 0.45rem;
		margin-left: auto;
		border-radius: 50%;
		background: var(--text);
		box-shadow: 0 0 0 1px var(--line-strong);
	}
	.counts {
		display: flex;
		gap: 0.9rem;
		margin-top: 0.25rem;
		font-size: 0.8rem;
	}
	.online::before {
		content: '';
		display: inline-block;
		width: 0.5rem;
		height: 0.5rem;
		margin-right: 0.35rem;
		border-radius: 50%;
		background: var(--success);
	}
	.pictured .counts {
		color: #fff;
	}
	.members {
		width: 14rem;
		flex-shrink: 0;
		padding: 0.5rem;
		border-left: 1px solid var(--line);
		overflow-y: auto;
		scrollbar-width: thin;
	}
	.tab.active :global(svg) {
		color: var(--accent);
	}
	.add {
		padding: 0.2rem;
	}
	.notice {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		padding: 0.75rem 2rem 0;
	}
	.body {
		flex: 1;
		min-width: 0;
		min-height: 0;
		display: flex;
	}
	@media (max-width: 800px) {
		.hero {
			padding-inline: 1rem;
		}
		.channels {
			width: 11rem;
		}
		.resizer {
			display: none;
		}
		.badge {
			width: 2.75rem;
			height: 2.75rem;
		}
	}
	.channel {
		display: flex;
		align-items: center;
		min-width: 0;
	}
	.channel .tab {
		flex: 1;
		min-width: 0;
	}
	/* O fundo é da linha toda, com os três pontos dentro. */
	.channel {
		border-radius: 8px;
		transition: background 0.12s;
	}
	.channel:hover,
	.channel:has(.tab.active) {
		background: var(--hover);
	}
	.channel .tab,
	.channel .tab:hover,
	.channel .tab.active {
		background: none;
	}
	.channel:hover .tab {
		color: var(--text);
	}
	.channel .add {
		margin-right: 0.2rem;
	}
	@media (hover: hover) {
		.channel .add {
			opacity: 0;
		}
		.channel:hover .add,
		.channel:focus-within .add,
		.channel:has(.tab.active) .add {
			opacity: 1;
		}
	}
	.resizer {
		flex: none;
		width: 5px;
		margin-left: -3px;
		cursor: col-resize;
		touch-action: none;
		z-index: 1;
	}
	.resizer:hover,
	.resizer:focus-visible {
		background: var(--accent);
		opacity: 0.4;
	}
	.name {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
	}
	.desc {
		display: block;
		max-width: 100%;
		margin: 0.15rem 0 0;
		padding: 0;
		border: 0;
		background: none;
		font-size: 0.9rem;
		text-align: left;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.category-row {
		justify-content: flex-start;
	}
	.category-row .spacer {
		flex: 1;
	}
	.category {
		flex: 0 1 auto !important;
	}
	.dropdown {
		max-width: calc(100vw - 2rem);
	}
	@media (max-width: 900px) {
		/* Visitantes não têm gaveta e ficam com a lista. */
		:global(.shell:not(.guest)) .main:not(.arranging) .channels {
			display: none;
		}
		.main.arranging .body {
			display: none;
		}
	}
	@media (max-width: 700px) {
		.hero {
			gap: 0.75rem;
			padding-block: 0.75rem;
		}
		.info p {
			white-space: normal;
			display: -webkit-box;
			-webkit-line-clamp: 2;
			line-clamp: 2;
			-webkit-box-orient: vertical;
		}
		.main {
			flex-direction: column;
		}
		.resizer {
			display: none;
		}
		.channels {
			flex-direction: row;
			align-items: center;
			width: auto;
			flex-shrink: 0;
			overflow-x: auto;
			overflow-y: hidden;
			padding: 0.4rem 0.5rem;
			border-right: 0;
			border-bottom: 1px solid var(--line);
		}
		.group {
			flex-direction: row;
			align-items: center;
			margin: 0 0 0 0.75rem;
		}
		.channels > *,
		.group > *,
		.channel .tab {
			flex: none;
		}
	}
	@media (max-width: 900px) {
		.main.arranging .channels {
			flex: 1;
			flex-direction: column;
			align-items: stretch;
			width: auto;
			overflow: auto;
		}
		.main.arranging .group {
			flex-direction: column;
			align-items: stretch;
			margin: 0.9rem 0 0;
		}
	}
	.channels .channel.over,
	.channels .category-row.over {
		box-shadow: inset 0 2px 0 var(--accent);
	}
	.channels .tab.over {
		box-shadow: inset 0 -2px 0 var(--accent);
	}
	.channels button.category {
		padding-block: 0;
		border: 0;
		background: none;
		text-align: left;
		cursor: pointer;
	}
</style>
