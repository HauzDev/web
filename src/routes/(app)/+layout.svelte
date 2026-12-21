<script lang="ts">
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { tick } from 'svelte';
	import User from '@lucide/svelte/icons/user';
	import Users from '@lucide/svelte/icons/users';
	import { popover } from '#lib/a11y.ts';
	import Home from '@lucide/svelte/icons/house';
	import Plus from '@lucide/svelte/icons/plus';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import ChevronUp from '@lucide/svelte/icons/chevron-up';
	import Settings from '@lucide/svelte/icons/settings';
	import LogOut from '@lucide/svelte/icons/log-out';
	import { CommunityPermission, hasPermission, type Channel } from '@hauzdev/js';
	import Search from '@lucide/svelte/icons/search';
	import Rss from '@lucide/svelte/icons/rss';
	import Hash from '@lucide/svelte/icons/hash';
	import Load from '#lib/components/Load.svelte';
	import {
		channelDestination,
		channelName,
		groupChannels,
		movedChannels,
		type Destination
	} from '#lib/channels.ts';
	import ChannelActions, { type ChannelRequest } from '#lib/components/ChannelActions.svelte';
	import { scrollsSideways, touchable } from '#lib/touch.ts';
	import Bell from '@lucide/svelte/icons/bell';
	import ShieldCheck from '@lucide/svelte/icons/shield-check';
	import PenLine from '@lucide/svelte/icons/pen-line';
	import X from '@lucide/svelte/icons/x';
	import CheckCheck from '@lucide/svelte/icons/check-check';
	import Link from '@lucide/svelte/icons/link';
	import ExternalLink from '@lucide/svelte/icons/arrow-up-right';
	import { OWNER_POSITION } from '#lib/roles.ts';
	import '../../app.css';
	import Splash from '#lib/components/Splash.svelte';
	import { confirmAction, copyText, toastError } from '#lib/feedback.svelte.ts';
	import { onDestroy, onMount, untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { asset } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';
	import TermsGate from '#lib/components/TermsGate.svelte';
	import { api } from '#lib/api.ts';
	import { acting } from '#lib/acting.ts';
	import { live, subscribeNotifications } from '#lib/notifications.svelte.ts';
	import { href } from '#lib/nav.ts';
	import { announce, trackFocus } from '#lib/browser-notifications.svelte.ts';
	import AccountMenu from '#lib/components/AccountMenu.svelte';
	import { provideCommunityMenu } from '#lib/community-menu.ts';
	import { session, loadSession, loadCommunities, actor } from '#lib/session.svelte.ts';
	import { errorText, hue } from '#lib/text.ts';
	import { track } from '#lib/telemetry.ts';
	import AuthScreen from '#lib/components/AuthScreen.svelte';
	import ProfileForm from '#lib/components/ProfileForm.svelte';
	import Challenges from '#lib/components/Challenges.svelte';
	import StaffDialog from '#lib/components/StaffDialog.svelte';
	import VerificationIcon from '#lib/components/VerificationIcon.svelte';
	import StaffItems from '#lib/components/StaffItems.svelte';
	import { staffDialog } from '#lib/staff.svelte.ts';
	import PostDialog from '#lib/components/PostDialog.svelte';
	import { openPostDialog, postDialog } from '#lib/post-dialog.svelte.ts';
	import CommunityDialog from '#lib/components/CommunityDialog.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	let adding = $state(false);
	/** Barra lateral aberta no celular. */
	let drawer = $state(false);
	const narrow = new MediaQuery('max-width: 900px');
	const coarse = new MediaQuery('pointer: coarse');
	let modal = $derived(drawer && narrow.current);
	let opener = $state<HTMLButtonElement>();
	let closer = $state<HTMLButtonElement>();

	async function toggleDrawer(open: boolean) {
		drawer = open;
		await tick();
		(open ? closer : opener)?.focus();
	}
	// Telas que a API também serve a visitantes.
	const open = [
		'/(app)/app',
		'/(app)/u/[username]',
		'/(app)/p/[id]',
		'/(app)/c/[name]',
		'/(app)/c/[name]/[channel]'
	];
	let visitor = $derived(
		session.status === 'guest' &&
			!session.expired &&
			!session.signingIn &&
			open.includes(page.route.id ?? '')
	);
	// Nome fixo da tela, sem os parâmetros: "feed", "p", "c/channel". Configurações vão por aba.
	let screen = $derived(
		page.route.id
			?.replace('/(app)', '')
			.replace(/^\/app$/, '')
			.replace('[channel]', 'channel')
			.replace(/\/\[[^\]]+\]/g, '')
			.slice(1) || 'feed'
	);
	$effect(() => {
		if (session.status !== 'ready' || !page.route.id || screen === 'settings') return;
		return track({ type: 'page', name: screen });
	});
	$effect(() => {
		void page.url.pathname;
		drawer = false;
		picked = undefined;
		session.signingIn = false;
	});

	$effect(() => {
		// A troca de conta refaz a conexão.
		void session.epoch;
		if (session.status !== 'ready' || session.switching) return;
		return subscribeNotifications(
			{
				onMessage(message) {
					session.unread = message.unread;
					live.version++;
					if (message.type === 'notification')
						// Melhor esforço: o aviso continua na lista.
						void announce(message.notification, session.organization?.profile.username).catch(
							() => {}
						);
				},
				onUnauthorized() {
					// Sessão encerrada ou acesso à organização retirado: a carga decide qual.
					session.expired = true;
					void loadSession();
				}
			},
			acting()?.id
		);
	});

	// O clique numa notificação do navegador chega pelo service worker.
	onMount(() => {
		const off = trackFocus();
		const clicked = async (event: MessageEvent) => {
			const data = event.data as { type?: string; id?: string; path?: string };
			if (data?.type !== 'hauz-notification') return;
			await goto(href(data.path ?? '/notifications'));
			if (!data.id) return;
			try {
				await api.me.readNotifications({ ids: [data.id] });
			} catch {
				// Continua como não lida.
			}
		};
		const listener = (event: MessageEvent) => void clicked(event);
		navigator.serviceWorker?.addEventListener('message', listener);
		navigator.serviceWorker?.startMessages();
		return () => {
			off();
			navigator.serviceWorker?.removeEventListener('message', listener);
		};
	});

	let menu = $derived([
		// No celular a primeira fica na barra de baixo e as demais no menu do avatar.
		{ path: '/notifications', icon: Bell, label: m.notifications(), badge: session.unread },
		// Moderação traz a auditoria, que vale para quem não é da equipe também.
		{ path: '/moderation', icon: ShieldCheck, label: m.moderation() }
	]);

	let dragged = $state('');
	let over = $state('');
	let moving = false;

	/** Solta a comunidade na posição `to`: depois do alvo ao descer, antes dele ao subir. */
	// Meus poderes em cada comunidade, buscados ao abrir o menu pela primeira vez.
	let manageable = $state<Record<string, boolean>>({});
	let owned = $state<Record<string, boolean>>({});
	let verified = $state<Record<string, boolean>>({});
	let banners = $state<Record<string, string | undefined>>({});
	let masks = $state<Record<string, number>>({});
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- nada na tela lê este mapa
	const checking = new Map<string, Promise<void>>();
	/** Quem chega durante uma busca espera a mesma. */
	function checkManage(name: string) {
		if (name in manageable) return Promise.resolve();
		let pending = checking.get(name);
		if (!pending) checking.set(name, (pending = fetchPowers(name)));
		return pending;
	}
	async function fetchPowers(name: string) {
		try {
			const community = await api.communities.get(name);
			verified[name] = !!community.verification;
			banners[name] = community.banner ?? undefined;
			const mine = community.me?.roles ?? [];
			const roles = mine.length ? await api.communities.roles.list(name) : [];
			const held = roles.filter((role) => mine.includes(role.id));
			owned[name] = held.some((role) => role.position === OWNER_POSITION);
			const mask = held.reduce((total, role) => total | role.permissions, 0);
			masks[name] = mask;
			manageable[name] = [
				CommunityPermission.ManageChannels,
				CommunityPermission.ManageRoles,
				CommunityPermission.ManageCommunity,
				CommunityPermission.ManageMembers,
				CommunityPermission.DeletePosts
			].some((permission) => hasPermission(mask, permission));
		} catch {
			// tenta de novo na próxima abertura
		} finally {
			checking.delete(name);
		}
	}

	let communityMenu = $state<{
		name: string;
		x: number;
		y: number;
		/** Aberto pelo nome da comunidade: já se está nela, então sem "Abrir". */
		titled?: boolean;
		onchange?: () => void;
	}>();
	async function openMenu(
		name: string,
		element: Element,
		x: number,
		y: number,
		extra: { titled?: boolean; onchange?: () => void } = {}
	) {
		// Aberto pelo teclado não há ponteiro: usa o próprio elemento.
		if (!x && !y) ({ left: x, bottom: y } = element.getBoundingClientRect());
		communityMenu = undefined;
		await checkManage(name);
		communityMenu = {
			...extra,
			name,
			x: Math.max(8, Math.min(x, window.innerWidth - 230)),
			y: Math.max(8, Math.min(y, window.innerHeight - (session.staff ? 340 : 190)))
		};
	}

	const openTitleMenu = (name: string, element: Element, onchange?: () => void) =>
		void openMenu(name, element, 0, 0, { titled: true, ...(onchange && { onchange }) });
	provideCommunityMenu(openTitleMenu);

	function communityGestures(name: string) {
		const index = (target: string) =>
			session.communities.findIndex((community) => community.name === target);
		return touchable({
			hold: (element, x, y) => void openMenu(name, element, x, y),
			drag: {
				enabled: () => index(name) >= 0,
				over: (target) => (over = target ?? ''),
				drop: (target) => {
					if (target) void move(name, index(target));
				}
			}
		});
	}

	async function copyLink(name: string) {
		const path = href(`/c/${encodeURIComponent(name)}`);
		await copyText(new URL(path, window.location.href).href, m.link_copied(), errorText);
	}

	async function leaveCommunity(name: string) {
		if (!(await confirmAction(m.leave(), { action: m.leave() }))) return;
		try {
			await api.communities.leave(name);
			await loadCommunities();
			if (page.params.name === name) await goto(href('/app'));
		} catch (cause) {
			toastError(errorText(cause));
		}
	}

	async function move(name: string, to: number) {
		const list = [...session.communities];
		const from = list.findIndex((community) => community.name === name);
		const target = list[to]?.name;
		if (moving || from < 0 || !target || from === to) return;
		moving = true;
		// Mostra a nova ordem já; a lista do servidor confirma depois.
		list.splice(to, 0, ...list.splice(from, 1));
		session.communities = list;
		try {
			await api.communities.move(name, to > from ? { after: target } : { before: target });
		} catch (error) {
			toastError(errorText(error));
		}
		await loadCommunities().catch(() => {});
		moving = false;
	}

	const off = [
		api.on('unauthenticated', () => {
			if (session.status === 'ready' && !session.switching) {
				session.expired = true;
				session.status = 'guest';
			}
		}),
		api.on('profileRequired', () => (session.status = 'no-profile'))
	];
	onDestroy(() => off.forEach((remove) => remove()));

	// No celular a gaveta tem as comunidades numa coluna e, ao lado, os canais da escolhida.
	let picked = $state<string>();
	$effect(() => {
		if (narrow.current && selected && session.status === 'ready') void checkManage(selected);
	});
	let openName = $derived(page.params.name ?? session.viewing?.community);
	let openChannel = $derived(page.params.channel ?? session.viewing?.channel);
	/** Categorias recolhidas na gaveta de canais, por id. */
	let folded = $state<Record<string, boolean>>({});
	let selected = $derived(picked ?? openName ?? session.communities[0]?.name);
	/** Aberta por endereço sem ser membro: entra na coluna enquanto estiver aberta. */
	let visiting = $derived(
		page.params.name && !session.communities.some((item) => item.name === page.params.name)
			? page.params.name
			: undefined
	);
	/** Vezes que a gaveta abriu: os canais só são buscados depois da primeira. */
	let opened = $state(0);
	$effect(() => {
		if (drawer) untrack(() => opened++);
	});

	// No celular, os poderes (cargos) da comunidade na tela já ficam prontos para o menu.
	$effect(() => {
		const name = openName;
		if (!narrow.current || !name || session.status !== 'ready') return;
		void session.epoch;
		untrack(() => void checkManage(name));
	});

	/** Os canais da gaveta que estão sendo mexidos, com o que é preciso para recarregá-los. */
	let managing = $state.raw<{
		name: string;
		channels: Channel[];
		reload: () => Promise<void>;
	}>();

	// Os poderes nas comunidades são de cada conta.
	$effect.pre(() => {
		void session.epoch;
		untrack(() => {
			manageable = {};
			owned = {};
			masks = {};
			managing = undefined;
			verified = {};
			picked = undefined;
			communityMenu = undefined;
		});
	});

	let channelRequest = $state<ChannelRequest>();
	/** A ordem nova, mostrada enquanto o servidor não confirma. */
	let reordered = $state.raw<{ name: string; channels: Channel[] }>();
	let overChannel = $state('');
	const can = (name: string, permission: number) => hasPermission(masks[name] ?? 0, permission);

	function channelGestures(
		name: string,
		channel: Channel,
		channels: Channel[],
		reload: () => Promise<void>
	) {
		async function open(x: number, y: number) {
			await checkManage(name);
			managing = { name, channels, reload };
			channelRequest = { channel, x, y };
		}
		const allowed = (id: string) => {
			const target = channels.find((item) => item.id === id);
			if (id !== 'root' && !target) return;
			return channelDestination(channels, channel, target);
		};
		async function reorder(to: Destination) {
			if (reordered) return;
			reordered = { name, channels: movedChannels(channels, channel.id, to) };
			try {
				await api.communities.channels.move(name, { channel_id: channel.id, ...to });
			} catch (cause) {
				toastError(errorText(cause));
			}
			await reload();
			reordered = undefined;
		}
		return touchable({
			hold: (_, x, y) => void open(x, y),
			drag: {
				enabled: () => can(name, CommunityPermission.ManageChannels),
				over: (id) => (overChannel = id && allowed(id) ? id : ''),
				drop: (id) => {
					const to = id ? allowed(id) : undefined;
					if (to) void reorder(to);
				}
			},
			...(channel.type === 2 && {
				swipe: {
					enabled: () =>
						can(name, CommunityPermission.ManageChannels) ||
						can(name, CommunityPermission.ManageRoles),
					run: (element: HTMLElement) => {
						const { left, bottom } = element.getBoundingClientRect();
						void open(left, bottom);
					}
				}
			})
		});
	}

	// Arrastar canais depende dos poderes na comunidade escolhida.
	$effect(() => {
		const name = selected;
		if (!drawer || !name || session.status !== 'ready') return;
		void session.epoch;
		untrack(() => void checkManage(name));
	});

	const communityPath = (name: string, channel?: string) =>
		href(`/c/${encodeURIComponent(name)}${channel ? `/${channel}` : ''}`);

	// Arrastar para o lado abre e fecha a lista de comunidades no celular.
	let sidebar = $state<HTMLElement>();
	/** Deslocamento da barra enquanto o dedo a arrasta. */
	let dragX = $state<number>();
	let swipe: { x: number; y: number; width: number; horizontal?: boolean } | undefined;

	function touchStart(event: TouchEvent) {
		swipe = undefined;
		const touch = event.touches[0];
		if (!narrow.current || event.touches.length !== 1 || !touch || !sidebar) return;
		const target = event.target as Element;
		if (target.closest('.sheet') || scrollsSideways(target)) return;
		swipe = { x: touch.clientX, y: touch.clientY, width: sidebar.offsetWidth };
	}
	function touchMove(event: TouchEvent) {
		const touch = event.touches[0];
		if (!swipe || !touch) return;
		const dx = touch.clientX - swipe.x;
		const dy = touch.clientY - swipe.y;
		if (swipe.horizontal === undefined) {
			if (Math.hypot(dx, dy) < 10) return;
			// Só na direção que faz sentido: para a direita abre, para a esquerda fecha.
			swipe.horizontal = Math.abs(dx) > Math.abs(dy) * 1.5 && (drawer ? dx < 0 : dx > 0);
		}
		if (!swipe.horizontal) return;
		dragX = Math.max(-swipe.width, Math.min(0, (drawer ? 0 : -swipe.width) + dx));
	}
	function touchEnd() {
		if (swipe && dragX !== undefined) {
			const travelled = drawer ? -dragX : dragX + swipe.width;
			if (travelled > Math.min(80, swipe.width / 3)) drawer = !drawer;
		}
		swipe = dragX = undefined;
	}

	onMount(() => document.getElementById('boot')?.remove());

	void loadSession();
</script>

{#snippet channelLink(
	community: string,
	channel: Channel,
	channels: Channel[],
	reload: () => Promise<void>
)}
	<div
		class={['holdable', overChannel === channel.id && 'over']}
		role="presentation"
		data-drop={channel.id}
		oncontextmenu={(event) => {
			event.preventDefault();
			managing = { name: community, channels, reload };
			channelRequest = { channel, x: event.clientX, y: event.clientY };
		}}
		{@attach channelGestures(community, channel, channels, reload)}
	>
		{#if channel.type === 3}
			<a
				class="item"
				draggable="false"
				href={channel.url}
				target="_blank"
				rel="noopener noreferrer nofollow ugc"
				onclick={() => (drawer = false)}
			>
				<ExternalLink size={16} />
				<span>{channelName(channel.name)}</span>
			</a>
		{:else}
			{@render forumLink(community, channel)}
		{/if}
	</div>
{/snippet}

{#snippet forumLink(community: string, channel: Channel)}
	<a
		class={['item', openChannel === channel.id && 'active', channel.unread && openChannel !== channel.id && 'unread']}
		draggable="false"
		aria-current={openChannel === channel.id ? 'page' : undefined}
		href={communityPath(community, channel.id)}
		onclick={() => (drawer = false)}
	>
		<Hash size={16} />
		<span>{channelName(channel.name)}</span>
		{#if channel.unread && openChannel !== channel.id}
			<span class="new" role="img" aria-label={m.new_content()}></span>
		{/if}
	</a>
{/snippet}

{#snippet communityRow(community: (typeof session.communities)[number], index: number)}
	<div
		class="row holdable"
		role="presentation"
		data-drop={community.name}
		oncontextmenu={(event) => {
			event.preventDefault();
			const { currentTarget, clientX, clientY } = event;
			void openMenu(community.name, currentTarget, clientX, clientY);
		}}
		{@attach communityGestures(community.name)}
	>
		<a
			class={['item', ((narrow.current ? selected : page.params.name) === community.name) && 'active', over === community.name && dragged !== community.name && 'over']}
			aria-current={page.params.name === community.name ? 'page' : undefined}
			aria-describedby="reorder-hint"
			aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
			draggable={!coarse.current}
			ondragstart={(event) => {
				dragged = community.name;
				event.dataTransfer?.setData('text/plain', community.name);
			}}
			ondragover={(event) => {
				if (!dragged) return;
				event.preventDefault();
				over = community.name;
			}}
			ondragleave={() => (over = '')}
			ondrop={(event) => {
				event.preventDefault();
				void move(dragged, index);
			}}
			ondragend={() => (dragged = over = '')}
			onkeydown={(event) => {
				const delta = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
				if (!event.altKey || !delta) return;
				event.preventDefault();
				void move(community.name, index + delta);
			}}
			onclick={(event) => {
				// Na gaveta, tocar mostra os canais sem sair da tela.
				if (!narrow.current) return;
				event.preventDefault();
				picked = community.name;
			}}
			href={href(`/c/${encodeURIComponent(community.name)}`)}
			title={`c/${community.name}`}
		>
			<span class="mono" aria-hidden="true" style:--h={hue(community.name)}>
				<AvatarContent avatar={community.avatar} name={community.name} />
			</span>
			<span class="label">c/{community.name}</span>
			{#if community.unread && page.params.name !== community.name}
				<span class="new" role="img" aria-label={m.new_content()}></span>
			{/if}
		</a>
	</div>
{/snippet}

{#snippet top()}
	<div class="top">
		<a class="brand" href={href('/app')}>
			<img class="logo" src={asset('logo.svg')} alt="" />Hauz
		</a>
		<button
			bind:this={closer}
			class="ghost close"
			aria-label={m.close()}
			onclick={() => void toggleDrawer(false)}
		>
			<X size={20} />
		</button>
	</div>
{/snippet}

<svelte:window
	onclick={() => (communityMenu = undefined)}
	onkeydown={(event) => {
		if (event.key === 'Escape' && modal && !event.defaultPrevented) void toggleDrawer(false);
	}}
/>

<Challenges />

{#if session.status === 'loading'}
	<Splash />
{:else if visitor}
	<div class="shell guest">
		<a class="skip-link" href="#content">{m.skip_to_content()}</a>
		<header class="guestbar">
			<a class="brand" href={href('/app')}>
				<img class="logo" src={asset('logo.svg')} alt="" />Hauz
			</a>
			<button class="primary" onclick={() => (session.signingIn = true)}>{m.login()}</button>
		</header>
		<div class="content" id="content" tabindex="-1">{@render children()}</div>
	</div>
{:else if session.status === 'guest'}
	<AuthScreen />
{:else if session.status === 'terms'}
	<TermsGate />
{:else if session.status === 'no-profile'}
	<ProfileForm />
{:else if session.status === 'error'}
	<main class="center">
		<p class="error" role="alert">{session.error}</p>
		<button onclick={() => loadSession()}>{m.retry()}</button>
	</main>
{:else}
	{#key session.epoch}
		<div
			class={['shell', drawer && 'drawer']}
			role="presentation"
			inert={session.switching}
			aria-busy={session.switching}
			ontouchstart={touchStart}
			ontouchmove={touchMove}
			ontouchend={touchEnd}
			ontouchcancel={touchEnd}
		>
			<a class="skip-link" href="#content">{m.skip_to_content()}</a>
			<header class="mobilebar" inert={modal}>
				<a class="brand" href={href('/app')}>
					<img class="logo" src={asset('logo.svg')} alt="" />Hauz
				</a>
			</header>
			<button
				class="scrim"
				aria-hidden="true"
				tabindex="-1"
				onclick={() => void toggleDrawer(false)}
			></button>
			<nav
				bind:this={sidebar}
				class={['sidebar', dragX !== undefined && 'dragging']}
				style:transform={dragX === undefined ? undefined : `translateX(${dragX}px)`}
				aria-label={m.communities()}
			>
				{#if narrow.current}
					<div class="rail">
						<a
							class="item"
							aria-label={m.home()}
							href={href('/app')}
							onclick={() => (drawer = false)}
						>
							<Home size={22} />
						</a>
						<span class="sr-only" id="reorder-hint">{m.reorder_hint()}</span>
						{#each session.communities as community, index (community.name)}
							{@render communityRow(community, index)}
						{/each}
						{#if visiting}
							<button
								class={['item', selected === visiting && 'active']}
								aria-label={`c/${visiting}`}
								onclick={() => (picked = visiting)}
							>
								<span class="mono" aria-hidden="true" style:--h={hue(visiting)}>
									<AvatarContent avatar={undefined} name={visiting} />
								</span>
							</button>
						{/if}
						<button class="item" aria-label={m.add_community()} onclick={() => (adding = true)}>
							<Plus size={22} />
						</button>
					</div>
					<div class="panel">
						{@render top()}
						{#if selected}
							{const name = $derived(selected)}
							{const seal = $derived(
								session.communities.find((item) => item.name === name)?.verification
							)}
							{#if banners[name]}
								<div
									class="banner"
									role="img"
									aria-label={`c/${name}`}
									style:background-image={`url(${api.media.imageUrl(banners[name])})`}
								></div>
							{/if}
							<h2 class="title">
								<button
									aria-haspopup="true"
									onclick={(event) => {
										// O clique na janela fecharia o menu recém-aberto.
										event.stopPropagation();
										openTitleMenu(name, event.currentTarget);
									}}
								>
									c/{name}
								</button>
								{#if seal}<VerificationIcon type={seal} community size={18} />{/if}
							</h2>
							<div class="channellist">
								<a
									class={['item', overChannel === 'root' && 'over', openName === name && !openChannel && 'active']}
									data-drop="root"
									href={communityPath(name)}
									onclick={() => (drawer = false)}
								>
									<Rss size={16} />
									<span>{m.community_feed()}</span>
								</a>
								<!-- Na tela de uma comunidade ou postagem já chegam prontos. -->
								{#if opened || dragX !== undefined || openName === name}
									{#key name}
										<Load load={() => api.communities.channels.list(name)} refresh={opened}>
											{#snippet children(loaded, reload)}
												{const channels = $derived(
													reordered?.name === name ? reordered.channels : loaded
												)}
												{const groups = $derived(groupChannels(channels))}
												{#each groups.loose as channel (channel.id)}
													{@render channelLink(name, channel, channels, reload)}
												{/each}
												{#each groups.categories as { category, channels: inside } (category.id)}
													<div
														class={['category holdable', overChannel === category.id && 'over']}
														role="presentation"
														data-drop={category.id}
														oncontextmenu={(event) => {
															event.preventDefault();
															managing = { name, channels, reload };
															channelRequest = {
																channel: category,
																x: event.clientX,
																y: event.clientY
															};
														}}
														{@attach channelGestures(name, category, channels, reload)}
													>
														<span class="grow">{channelName(category.name)}</span>
														<button
															class="ghost fold"
															title={folded[category.id] ? m.show() : m.hide()}
															aria-label={`${folded[category.id] ? m.show() : m.hide()}: ${channelName(category.name)}`}
															aria-expanded={!folded[category.id]}
															onclick={() => (folded[category.id] = !folded[category.id])}
														>
															{#if folded[category.id]}<ChevronUp size={14} />{:else}<ChevronDown
																	size={14}
																/>{/if}
														</button>
													</div>
													{#if !folded[category.id]}
														{#each inside as channel (channel.id)}
															{@render channelLink(name, channel, channels, reload)}
														{/each}
													{/if}
												{/each}
												{#if !groups.loose.length && !groups.categories.length}
													<span class="category">{m.no_channels()}</span>
												{/if}
											{/snippet}
										</Load>
									{/key}
								{/if}
							</div>
						{/if}
					</div>
				{:else}
					{@render top()}
					<AccountMenu />
					<div class="links">
						<a
							class={['item', page.route.id === '/(app)/app' && 'active']}
							aria-current={page.route.id === '/(app)/app' ? 'page' : undefined}
							href={href('/app')}
						>
							<Home size={18} />
							<span>{m.home()}</span>
						</a>
						<a
							class={['item', page.route.id === '/(app)/search' && 'active']}
							aria-current={page.route.id === '/(app)/search' ? 'page' : undefined}
							href={href('/search')}
						>
							<Search size={18} />
							<span>{m.find()}</span>
						</a>
						{#each menu as item (item.path)}
							<a
								class={['item', page.url.pathname.endsWith(item.path) && 'active']}
								aria-current={page.url.pathname.endsWith(item.path) ? 'page' : undefined}
								href={href(item.path)}
							>
								<item.icon size={18} />
								<span>{item.label}</span>
								{#if item.badge}<b class="badge">{item.badge}</b>{/if}
							</a>
						{/each}
					</div>
					<button
						class="newpost"
						onclick={() => {
							drawer = false;
							openPostDialog();
						}}
					>
						<PenLine size={18} />
						<span>{m.new_post()}</span>
					</button>
					<div class="section">
						<span>{m.communities()}</span>
						<button
							class="ghost add"
							title={m.add_community()}
							aria-label={m.add_community()}
							onclick={() => (adding = true)}
						>
							<Plus size={16} />
						</button>
					</div>
					<span class="sr-only" id="reorder-hint">{m.reorder_hint()}</span>
					<div class="links communities">
						{#each session.communities as community, index (community.name)}
							{@render communityRow(community, index)}
						{/each}
					</div>
				{/if}
			</nav>
			<div class="content" id="content" tabindex="-1" inert={modal}>{@render children()}</div>
			<nav class="tabbar" aria-label={m.menu()}>
				<a
					href={href('/app')}
					aria-label={m.home()}
					aria-current={!drawer && page.route.id === '/(app)/app' ? 'page' : undefined}
					onclick={() => (drawer = false)}
				>
					<Home size={24} />
				</a>
				<a
					href={href('/search')}
					aria-label={m.find()}
					aria-current={!drawer && page.route.id === '/(app)/search' ? 'page' : undefined}
					onclick={() => (drawer = false)}
				>
					<Search size={24} />
				</a>
				<button
					bind:this={opener}
					aria-label={m.communities()}
					aria-expanded={drawer}
					onclick={() => void toggleDrawer(!drawer)}
				>
					<Users size={24} />
				</button>
				<button
					aria-label={m.new_post()}
					onclick={() => {
						drawer = false;
						openPostDialog();
					}}
				>
					<Plus size={26} />
				</button>
				<a
					href={href('/notifications')}
					aria-label={m.notifications()}
					aria-current={!drawer && page.route.id === '/(app)/notifications' ? 'page' : undefined}
					onclick={() => (drawer = false)}
				>
					<Bell size={24} />
					{#if session.unread}<b class="badge">{session.unread}</b>{/if}
				</a>
				{#if actor()}
					<AccountMenu
						compact
						links={menu.slice(1)}
						active={!drawer && page.params.username === actor()?.username}
						onopen={() => (drawer = false)}
					/>
				{:else}
					<a href={href('/settings')} aria-label={m.settings()}><User size={24} /></a>
				{/if}
			</nav>
		</div>
	{/key}
	{#if postDialog.request}
		{#key postDialog.request}
			<PostDialog request={postDialog.request} />
		{/key}
	{/if}
	{#if staffDialog.request}
		{#key staffDialog.request}
			<StaffDialog
				request={staffDialog.request}
				onclose={() => (staffDialog.request = undefined)}
			/>
		{/key}
	{/if}
	{#if communityMenu}
		{const { name, x, y, titled, onchange } = $derived(communityMenu)}
		{const joined = $derived(session.communities.find((item) => item.name === name))}
		<div
			class="communityMenu"
			style:left={`${x}px`}
			style:top={`${y}px`}
			{@attach popover(() => (communityMenu = undefined))}
		>
			{#if !titled}
				<a href={href(`/c/${encodeURIComponent(name)}`)}>
					<ExternalLink size={16} />
					{m.open_community()}
				</a>
			{/if}
			<button onclick={() => void copyLink(name)}>
				<Link size={16} />
				{m.copy_link()}
			</button>
			{#if joined}
				<button
					onclick={async () => {
						communityMenu = undefined;
						await api.communities.seen(name).catch(() => {});
						await loadCommunities().catch(() => {});
					}}
				>
					<CheckCheck size={16} />
					{m.mark_as_seen()}
				</button>
			{/if}
			{#if manageable[name]}
				<a href={href(`/c/${encodeURIComponent(name)}/manage`)}>
					<Settings size={16} />
					{m.manage_community()}
				</a>
			{/if}
			{#if joined && !owned[name]}
				<button class="danger" onclick={() => void leaveCommunity(name)}>
					<LogOut size={16} />
					{m.leave()}
				</button>
			{/if}
			{#if session.staff}
				<hr />
				<StaffItems
					target={{ community: name }}
					verified={verified[name] ?? !!joined?.verification}
					onchange={async () => {
						delete manageable[name];
						delete verified[name];
						await loadCommunities();
						onchange?.();
					}}
					onchoose={() => (communityMenu = undefined)}
				/>
			{/if}
		</div>
	{/if}
	{#if managing}
		{const { name, channels, reload } = $derived(managing)}
		<ChannelActions
			community={name}
			{channels}
			current={openChannel}
			canChannels={can(name, CommunityPermission.ManageChannels)}
			canRoles={can(name, CommunityPermission.ManageRoles)}
			bind:request={channelRequest}
			onchange={async () => {
				await reload();
				managing = { name, channels: await api.communities.channels.list(name), reload };
			}}
			onerror={toastError}
		/>
	{/if}
	{#if adding}
		<CommunityDialog onclose={() => (adding = false)} />
	{/if}
{/if}

<style>
	.shell {
		--tabbar: calc(3.5rem + env(safe-area-inset-bottom));
		display: flex;
		height: 100dvh;
	}
	.shell.guest {
		flex-direction: column;
	}
	.guest .content {
		min-height: 0;
	}
	.guestbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.5rem 0.75rem;
		border-bottom: 1px solid var(--line);
		background: var(--panel-side);
	}
	.sidebar {
		/* Como no .scroll: o .sr-only não pode escapar e esticar o documento. */
		position: relative;
		width: 16.5rem;
		flex: none;
		background: var(--panel-side);
		border-right: 1px solid var(--line);
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: 0.9rem 0.75rem 1rem;
		overflow-y: auto;
	}
	.top {
		padding: 0.1rem 0.5rem 0.6rem;
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		font-weight: 700;
		font-size: 1.05rem;
		letter-spacing: -0.02em;
	}
	.logo {
		width: 1.75rem;
		height: 1.75rem;
		border-radius: 8px;
	}
	.links {
		display: flex;
		flex-direction: column;
		gap: 1px;
		margin-top: 0.5rem;
	}
	.item {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.65rem;
		padding: 0.42rem 0.6rem;
		border-radius: 8px;
		color: var(--muted);
		font-size: 0.92rem;
		font-weight: 500;
		transition:
			background 0.12s,
			color 0.12s;
	}
	button.newpost {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		align-self: center;
		margin: 0.75rem auto;
		padding: 0.5rem 1.25rem;
		border: 0;
		border-radius: 20px;
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 600;
	}
	button.newpost:hover {
		background: var(--accent);
		filter: brightness(1.1);
	}
	button.item {
		justify-content: flex-start;
		background: none;
		border: 0;
	}
	.item span:last-of-type {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.item:hover {
		background: var(--hover);
		color: var(--text);
	}
	.item.active {
		background: var(--accent-soft);
		color: var(--accent-text);
	}
	.item.active :global(svg) {
		color: var(--accent);
	}
	.item .mono {
		width: 1.5rem;
		height: 1.5rem;
		font-size: 0.65rem;
		border-radius: 6px;
	}
	/* Bolinha de conteúdo novo na lista de comunidades (PC e gaveta). */
	.row .item .new {
		flex: none;
		width: 0.5rem;
		height: 0.5rem;
		margin-left: auto;
		overflow: visible;
		border-radius: 50%;
		background: var(--accent);
		box-shadow: 0 0 0 2px var(--surface);
	}
	.row {
		position: relative;
		display: block;
		width: 100%;
		min-width: 0;
	}
	.row .item {
		width: 100%;
		box-sizing: border-box;
		/* Sem a prévia de link do iOS sobre o nosso menu. */
		-webkit-touch-callout: none;
		user-select: none;
	}
	.communityMenu {
		position: fixed;
		z-index: 50;
		min-width: 13rem;
		padding: 0.35rem;
		background: var(--surface);
		border: 1px solid var(--line-strong);
		border-radius: 12px;
		box-shadow: var(--shadow-pop);
	}
	.communityMenu a,
	.communityMenu button {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 0.6rem;
		border-radius: 8px;
		font-size: 0.9rem;
	}
	.communityMenu button {
		width: 100%;
		background: none;
		border: 0;
		justify-content: flex-start;
		cursor: pointer;
	}
	.communityMenu hr {
		border: 0;
		border-top: 1px solid var(--line);
		margin: 0.25rem 0;
	}
	.communityMenu :global(button) {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		width: 100%;
		padding: 0.4rem 0.6rem;
		background: none;
		border: 0;
		border-radius: 6px;
		font-size: 0.9rem;
		justify-content: flex-start;
	}
	.communityMenu :global(button:hover) {
		background: var(--hover);
	}
	.communityMenu button.danger {
		color: var(--danger);
	}
	.communityMenu a:hover,
	.communityMenu button:hover {
		background: var(--hover);
	}
	.item.over,
	.channellist .over {
		box-shadow: inset 0 2px 0 var(--accent);
	}
	.badge {
		margin-left: auto;
		min-width: 1.3rem;
		padding: 0 0.35rem;
		border-radius: 1rem;
		background: var(--accent);
		color: var(--on-accent);
		font-size: 0.7rem;
		line-height: 1.3rem;
		text-align: center;
	}
	.section {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 1.25rem;
		padding: 0 0.25rem 0 0.6rem;
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--faint);
	}
	.add {
		padding: 0.25rem;
	}
	.content {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		background: var(--panel-main);
	}
	.content > :global(*) {
		flex: 1;
		min-height: 0;
	}
	.mobilebar,
	.tabbar,
	.scrim {
		display: none;
	}
	.close {
		display: none;
	}
	@media (max-width: 900px) {
		.shell {
			flex-direction: column;
		}
		/* A barra de baixo é fixa: o conteúdo termina acima dela. */
		.shell:not(.guest) {
			padding-bottom: var(--tabbar);
			box-sizing: border-box;
		}
		.mobilebar {
			display: flex;
			align-items: center;
			gap: 0.5rem;
			padding: 0.5rem 0.75rem;
			border-bottom: 1px solid var(--line);
			background: var(--side);
		}
		.top .brand {
			display: none;
		}
		.rail,
		.panel {
			display: flex;
			flex-direction: column;
			min-height: 0;
			overflow-y: auto;
			padding: 0.75rem 0.5rem;
		}
		.rail {
			flex: none;
			align-items: center;
			gap: 0.4rem;
			width: 4.25rem;
			box-sizing: border-box;
			border-right: 1px solid var(--line);
			scrollbar-width: none;
		}
		.rail .row {
			width: auto;
			flex: none;
		}
		.rail .item {
			flex: none;
			justify-content: center;
			width: 3rem;
			height: 3rem;
			padding: 0;
			border: 0;
			border-radius: 12px;
			background: none;
		}
		.rail .item.active {
			background: var(--accent-soft);
			box-shadow: 0 0 0 2px var(--accent);
		}
		.rail .item .mono {
			width: 2.5rem;
			height: 2.5rem;
			font-size: 0.8rem;
			border-radius: 10px;
		}
		/* Só o avatar; o nome continua para o leitor de tela. */
		.rail .row .item > span.new {
			position: absolute;
			top: 0.15rem;
			right: 0.15rem;
			margin: 0;
			clip-path: none;
		}
		.rail .row .item > span.label {
			position: absolute;
			overflow: hidden;
			white-space: nowrap;
			width: 1px;
			height: 1px;
			clip-path: inset(50%);
		}
		.panel {
			flex: 1;
			min-width: 0;
			gap: 0.5rem;
		}
		.panel > :global(*) {
			flex: none;
		}
		.banner {
			height: 5rem;
			margin: 0.5rem 0.6rem 0;
			border-radius: 10px;
			background: center / cover var(--hover);
		}
		.title {
			display: flex;
			align-items: center;
			gap: 0.35rem;
			margin: 0.5rem 0.6rem 0;
			white-space: nowrap;
			font-size: 1rem;
		}
		.title button {
			min-width: 0;
			overflow: hidden;
			text-overflow: ellipsis;
			padding: 0;
			border: 0;
			background: none;
			font: inherit;
		}
		.channellist {
			display: flex;
			flex-direction: column;
		}
		div.category {
			display: flex;
			align-items: center;
		}
		.category .grow {
			flex: 1;
		}
		.category .fold {
			min-height: 0;
			padding: 0.2rem;
			color: var(--faint);
		}
		.category {
			padding: 0.5rem 0.6rem 0.2rem;
			font-size: 0.72rem;
			font-weight: 600;
			text-transform: uppercase;
			color: var(--faint);
		}
		/* A barra de baixo fica sempre à mão, inclusive com a lista aberta. */
		.shell .tabbar {
			display: flex;
			position: fixed;
			inset: auto 0 0;
			box-sizing: border-box;
			z-index: 6;
			height: var(--tabbar);
			padding-bottom: env(safe-area-inset-bottom);
			border-top: 1px solid var(--line);
			background: var(--side);
		}
		.tabbar a,
		.tabbar button {
			position: relative;
			flex: 1;
			display: flex;
			align-items: center;
			justify-content: center;
			padding: 0;
			border: 0;
			border-radius: 0;
			background: none;
			color: var(--muted);
		}
		.tabbar [aria-current],
		.tabbar [aria-expanded='true'] {
			color: var(--accent);
		}
		.tabbar .badge {
			position: absolute;
			top: 0.45rem;
			left: calc(50% + 0.35rem);
			margin: 0;
		}
		.sidebar.dragging {
			visibility: visible;
			transition: none;
			box-shadow: var(--shadow);
		}
		.sidebar {
			position: fixed;
			/* Cobre o conteúdo: aqui não pode ser translúcida. */
			background: var(--bg-image), var(--side);
			inset: 0 auto var(--tabbar) 0;
			z-index: 5;
			width: min(20rem, 88vw);
			flex-direction: row;
			padding: 0;
			overflow: hidden;
			transform: translateX(-100%);
			/* Fechada, sai também da árvore de acessibilidade e da ordem do Tab. */
			visibility: hidden;
			transition:
				transform 0.2s ease,
				visibility 0.2s;
		}
		.drawer .sidebar {
			transform: none;
			visibility: visible;
			transition: transform 0.2s ease;
			box-shadow: var(--shadow);
		}
		.drawer .scrim {
			display: block;
			position: fixed;
			inset: 0 0 var(--tabbar) 0;
			z-index: 4;
			background: #0008;
			border: 0;
			border-radius: 0;
		}
	}
	.content:focus {
		box-shadow: none;
	}
	@media (max-width: 900px) {
		.top {
			display: flex;
			align-items: center;
			justify-content: flex-end;
		}
		.close {
			display: inline-flex;
		}
	}
	@media (pointer: coarse) {
		.item {
			min-height: 2.75rem;
		}
	}
	.channellist .item.active {
		font-weight: 700;
	}
	.channellist .item.unread {
		color: var(--text);
	}
	.channellist .new {
		flex: none;
		width: 0.45rem;
		height: 0.45rem;
		margin-left: auto;
		border-radius: 50%;
		background: var(--text);
		box-shadow: 0 0 0 1px var(--line-strong);
	}
</style>
