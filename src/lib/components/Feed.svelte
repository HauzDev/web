<script lang="ts">
	import { scrollsSideways, scrollsVertically } from '#lib/touch.ts';
	import Search from '@lucide/svelte/icons/search';
	import BookOpen from '@lucide/svelte/icons/book-open';
	import PenLine from '@lucide/svelte/icons/pen-line';
	import { onDestroy, setContext, untrack, type Snippet } from 'svelte';
	import { goto } from '$app/navigation';
	import { api } from '#lib/api.ts';
	import { provideHighlight } from '#lib/highlight.ts';
	import { href } from '#lib/nav.ts';
	import { OrganizationPermission, type Post } from '@hauzdev/js';
	import { organizationCan, session } from '#lib/session.svelte.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText } from '#lib/text.ts';
	import type { Target } from '#lib/target.ts';
	import { openPostDialog, postDialog } from '#lib/post-dialog.svelte.ts';
	import PostCard from './PostCard.svelte';
	import SiteFooter from './SiteFooter.svelte';
	import RulesDialog from './RulesDialog.svelte';

	let {
		title,
		load,
		target,
		canPost = true,
		scope,
		tabs
	}: {
		title: string;
		/** page 0 começa do topo; as seguintes continuam sem repetir, e vazia é o fim. */
		load: (signal: AbortSignal, page: number) => Promise<Post[]>;
		/** Destino sugerido ao popup; null esconde o botão de postar. */
		target: Target | null;
		/** Falso onde as permissões do canal não deixam postar. */
		canPost?: boolean;
		/** Comunidade (e canal) pesquisados aqui; sem ela, a busca é a geral. */
		scope?: { community: string; channel?: string };
		/** Substitui o título (no feed geral, os recortes "Para você", "Seguindo"...). */
		tabs?: Snippet;
	} = $props();

	setContext('feed-posts', true);

	// A barra de cima some ao rolar para baixo e volta ao rolar para cima.
	// A barra flutua sobre a lista (o espaço dela fica reservado no topo da rolagem): mostrá-la
	// ou escondê-la não muda a altura de nada, então não mexe na rolagem nem fica pulando.
	let barHidden = $state(false);
	let barHeight = $state(0);
	let lastTop = 0;
	function onscroll(event: Event) {
		const node = event.currentTarget as HTMLElement;
		// Rolagem elástica (iOS) passa do topo e do fim: fora desses limites não conta.
		const top = Math.min(Math.max(node.scrollTop, 0), node.scrollHeight - node.clientHeight);
		if (top <= barHeight) {
			barHidden = false;
			lastTop = top;
			return;
		}
		if (Math.abs(top - lastTop) < 12) return;
		barHidden = top > lastTop;
		lastTop = top;
	}

	// Arrastar para baixo no topo recarrega só o feed (e não a página).
	let pull = $state(0);
	const PULL_AT = 64;
	function pullable(node: HTMLElement) {
		let startY: number | undefined;
		const start = (event: TouchEvent) => {
			startY =
				node.scrollTop <= 0 &&
				event.touches.length === 1 &&
				!scrollsVertically(event.target as Element, node) &&
				!scrollsSideways(event.target as Element)
					? event.touches[0]!.clientY
					: undefined;
		};
		const move = (event: TouchEvent) => {
			if (startY === undefined) return;
			const dy = event.touches[0]!.clientY - startY;
			if (dy <= 0 || node.scrollTop > 0) {
				pull = 0;
				return;
			}
			if (event.cancelable) event.preventDefault();
			pull = Math.min(dy * 0.5, PULL_AT + 16);
		};
		const end = () => {
			const done = pull >= PULL_AT;
			startY = undefined;
			pull = 0;
			if (done && !loading) untrack(() => void refresh());
		};
		node.addEventListener('touchstart', start, { passive: true });
		node.addEventListener('touchmove', move, { passive: false });
		node.addEventListener('touchend', end);
		node.addEventListener('touchcancel', end);
		return () => {
			node.removeEventListener('touchstart', start);
			node.removeEventListener('touchmove', move);
			node.removeEventListener('touchend', end);
			node.removeEventListener('touchcancel', end);
		};
	}

	let posts = $state<Post[]>([]);
	let loading = $state(true);
	let error = $state('');
	let controller: AbortController | undefined;
	let nextPage = $state(1);
	let ended = $state(false);
	let loadingMore = $state(false);
	let moreError = $state('');
	let query = $state('');
	let rulesOpen = $state(false);
	let term = $derived(query.trim());
	// Visitante não usa a busca da API: filtra o que o feed carregou.
	let remote = $derived(!!scope && session.status === 'ready');
	let found = $state.raw<Post[]>();
	let searchError = $state('');

	// No feed geral a busca é a tela de pesquisa: nada é destacado aqui enquanto se digita.
	provideHighlight(() => (scope ? term : ''));

	const textOf = (post: Post): string =>
		[
			post.title,
			post.author.name,
			post.author.username,
			...(post.fragments ?? []).map((item) =>
				item.type === 'TEXT'
					? item.content
					: item.type === 'POLL' || item.type === 'EVENT'
						? item.title
						: item.type === 'FILE'
							? item.attachment.name
							: ''
			),
			...(post.thread ?? []).map(textOf)
		]
			.join(' ')
			.toLocaleLowerCase();
	let shown = $derived(
		remote && term
			? (found ?? [])
			: scope
				? posts.filter((post) => textOf(post).includes(term.toLocaleLowerCase()))
				: posts
	);
	let searching = $derived(remote && !!term && !found && !searchError);

	$effect(() => {
		const q = term;
		found = undefined;
		searchError = '';
		if (!remote || !scope || !q) return;
		const where = { q, ...scope };
		const abort = new AbortController();
		const timer = setTimeout(
			() =>
				void (async () => {
					try {
						const options = { signal: abort.signal };
						const [matches, comments] = await Promise.all([
							api.search.posts(where, options),
							api.search.comments(where, options)
						]);
						if (!abort.signal.aborted)
							found = [...matches, ...comments].sort((a, b) =>
								b.created_at.localeCompare(a.created_at)
							);
					} catch (cause) {
						if (!abort.signal.aborted) searchError = errorText(cause);
					}
				})(),
			300
		);
		return () => {
			clearTimeout(timer);
			abort.abort();
		};
	});

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!scope && term && session.status === 'ready')
			void goto(href(`/search?q=${encodeURIComponent(term)}`));
	}

	async function refresh() {
		controller?.abort();
		const current = (controller = new AbortController());
		loading = true;
		loadingMore = false;
		ended = false;
		error = '';
		moreError = '';
		try {
			const result = await load(current.signal, 0);
			if (!current.signal.aborted) {
				posts = result ?? [];
				nextPage = 1;
				ended = !posts.length;
			}
		} catch (cause) {
			if (!current.signal.aborted) error = errorText(cause);
		}
		if (!current.signal.aborted) loading = false;
	}

	async function more() {
		const current = controller;
		if (!current || loading || loadingMore || ended || error) return;
		loadingMore = true;
		moreError = '';
		try {
			const result = await load(current.signal, nextPage);
			if (current.signal.aborted) return;
			// Outra aba no mesmo feed recomeça a rolagem no servidor: o que já está aqui não repete.
			const known = new Set(posts.map((post) => post.id));
			const fresh = (result ?? []).filter((post) => !known.has(post.id));
			nextPage++;
			if (result?.length) posts = [...posts, ...fresh];
			else ended = true;
		} catch (cause) {
			if (!current.signal.aborted) moreError = errorText(cause);
		}
		if (!current.signal.aborted) loadingMore = false;
	}

	// Pede o próximo lote quando o fim da lista está a cerca de uma tela e meia.
	function nearEnd(node: HTMLElement) {
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry?.isIntersecting) untrack(() => void more());
			},
			{ root: node.closest('.scroll'), rootMargin: '0px 0px 150% 0px' }
		);
		observer.observe(node);
		return () => observer.disconnect();
	}

	untrack(() => void refresh());
	const seen = untrack(() => postDialog.published);
	$effect(() => {
		if (postDialog.published !== seen) untrack(() => void refresh());
	});
	onDestroy(() => controller?.abort());
</script>

<svelte:head><title>{title} · Hauz</title></svelte:head>

<main>
	<div class={['bar', barHidden && 'hidden']} inert={barHidden} bind:clientHeight={barHeight}>
		<div class="bar-inner">
			<header>
				{#if tabs}{@render tabs()}{:else}<h1>{title}</h1>{/if}
			</header>
			<div class="toolbar">
				<div class="row">
					{#if scope || session.status === 'ready'}
						<form class="grow" role="search" onsubmit={submit}>
							<label class="search">
								<Search size={16} />
								<input
									type="search"
									maxlength="100"
									bind:value={query}
									placeholder={m.search()}
									aria-label={m.search()}
								/>
							</label>
						</form>
					{:else}
						<span class="grow"></span>
					{/if}
					{#if target?.community && canPost}
						<button
							class="post"
							title={m.rules()}
							aria-label={m.rules()}
							onclick={() => (rulesOpen = true)}
						>
							<BookOpen size={16} />
						</button>
					{/if}
					{#if target && canPost && session.status === 'ready' && organizationCan(OrganizationPermission.Post)}
						<button
							class="post primary"
							onclick={() =>
								openPostDialog({ community: target.community, channel: target.channel_id })}
						>
							<PenLine size={16} />
							{m.publish_action()}
						</button>
					{/if}
				</div>
			</div>
		</div>
	</div>
	<div
		class="scroll with-footer"
		style:padding-top="calc({barHeight}px + 1rem)"
		{onscroll}
		{@attach pullable}
	>
		{#if pull > 0}
			<p role="status" class="loading pulling" style:height="{pull}px">
				{pull >= PULL_AT ? m.loading() : ''}
			</p>
		{/if}
		<div class="column stack" style:min-height={ended ? 'auto' : null}>
			{#if searchError}
				<p class="error" role="alert">{searchError}</p>
			{:else if searching}
				<p role="status" class="loading">{m.loading()}</p>
			{:else if error}
				<p class="error" role="alert">{error}</p>
				<button onclick={refresh}>{m.retry()}</button>
			{:else if loading && !posts.length}
				<p role="status" class="loading">{m.loading()}</p>
			{:else if !posts.length && !(remote && term)}
				<p class="empty-state">{m.empty_feed()}</p>
			{:else if !shown.length}
				<p class="empty-state">{m.nothing_found()}</p>
			{/if}
			{#each shown as post (post.id)}
				<PostCard {post} />
			{/each}
			{#if ended && posts.length && !term}
				<p class="end muted">{m.feed_ended()}</p>
			{/if}
			{#if !term && !loading && !error && !ended}
				{#if moreError}
					<p class="error" role="alert">{moreError}</p>
					<button onclick={more}>{m.retry()}</button>
				{:else}
					{#key nextPage}
						<div {@attach nearEnd}></div>
					{/key}
					{#if loadingMore}
						<p role="status" class="loading">{m.loading()}</p>
					{/if}
				{/if}
			{/if}
		</div>
		<SiteFooter />
	</div>
</main>

{#if rulesOpen && target?.community}
	<RulesDialog
		community={target.community}
		channel={target.channel_id}
		onclose={() => (rulesOpen = false)}
	/>
{/if}

<style>
	main {
		position: relative;
		flex: 1;
		min-width: 0;
		min-height: 0;
		display: flex;
		flex-direction: column;
	}
	.bar {
		position: absolute;
		inset: 0 0 auto;
		z-index: 3;
		/* Fundo próprio: a lista passa por baixo dela. */
		background: color-mix(in srgb, var(--bg) 88%, transparent);
		backdrop-filter: blur(10px);
		border-bottom: 1px solid var(--line);
		transition:
			transform 0.22s var(--ease-out),
			visibility 0s;
	}
	.bar.hidden {
		transform: translateY(-100%);
		visibility: hidden;
		transition:
			transform 0.22s var(--ease-out),
			visibility 0s 0.22s;
	}
	.bar-inner {
		padding-inline: 2rem;
		padding-bottom: 0.75rem;
	}
	header,
	.toolbar {
		max-width: 46rem;
		margin: 0 auto;
	}
	header {
		padding: 1.5rem 0 0.25rem;
	}
	.toolbar {
		padding-top: 0.5rem;
	}
	h1 {
		font-size: 1.35rem;
		margin: 0;
	}
	.end {
		text-align: center;
		padding: 1.5rem 0;
	}
	.scroll {
		flex: 1;
		overflow-y: auto;
		padding: 1rem 2rem 3rem;
	}
	.pulling {
		margin: 0;
		overflow: hidden;
		text-align: center;
	}
	.column {
		max-width: 46rem;
		margin: 0 auto;
	}
	.search input {
		border-radius: 99px;
		background: var(--surface);
	}
	.post {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.55rem 1.1rem;
		border-radius: 99px;
	}
	@media (max-width: 600px) {
		.bar-inner {
			padding-inline: 1rem;
		}
		.scroll {
			padding-inline: 1rem;
		}
	}
</style>
