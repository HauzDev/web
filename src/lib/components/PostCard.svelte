<script lang="ts">
	import { confirmAction } from '#lib/feedback.svelte.ts';
	import { channelName } from '#lib/channels.ts';
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import ArrowBigUp from '@lucide/svelte/icons/arrow-big-up';
	import ArrowBigDown from '@lucide/svelte/icons/arrow-big-down';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import ChevronUp from '@lucide/svelte/icons/chevron-up';
	import MessageCircle from '@lucide/svelte/icons/message-circle';
	import Share from '@lucide/svelte/icons/share-2';
	import { getContext, untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { ApiError, type Post, type VoteType } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { ago, compact, date, errorText, hue } from '#lib/text.ts';
	import { actor, requireLogin } from '#lib/session.svelte.ts';
	import { href } from '#lib/nav.ts';
	import RepostMenu from './RepostMenu.svelte';
	import { trackSeen } from '#lib/seen.ts';
	import { trackPost } from '#lib/telemetry.ts';
	import PostMenu from './PostMenu.svelte';
	import PostEditor from './PostEditor.svelte';
	import ModerationDialog, { type ModerationAction } from './ModerationDialog.svelte';
	import RepostDialog from './RepostDialog.svelte';
	import { openPostDialog } from '#lib/post-dialog.svelte.ts';
	import Fragment from './Fragment.svelte';
	import LinkEmbed from './LinkEmbed.svelte';
	import PostCard from './PostCard.svelte';
	import Highlight from './Highlight.svelte';
	import QuotedBox from './QuotedBox.svelte';
	import Badges from './Badges.svelte';
	import MemberCard from './MemberCard.svelte';
	import ReportDialog from './ReportDialog.svelte';
	import { communityOnScreen } from '../../routes/(app)/c/[name]/context';

	let {
		post: source,
		full = false,
		community: inherited,
		channel: inheritedChannel,
		hide = []
	}: {
		post: Post;
		/** Na página da própria postagem: texto inteiro e comentários abertos. */
		full?: boolean;
		/** Comunidade da postagem pai: os comentários nem sempre trazem a sua. */
		community?: string;
		/** Canal da postagem pai, pelo mesmo motivo. */
		channel?: string | undefined;
		/** Comentários já mostrados na linha acima, para não repetir. */
		hide?: string[];
	} = $props();

	// Em listas como o histórico, rever uma postagem não conta como nova visita.
	const passive = getContext<boolean>('passive-posts');
	// Vindo de um feed: o menu oferece "não recomendar". No histórico, o X tira do histórico.
	const fromFeed = getContext<boolean>('feed-posts') ?? false;
	const unview = getContext<((id: string) => unknown) | undefined>('unview-post');

	// Na tela da própria comunidade basta dizer o canal.
	const onScreen = communityOnScreen();

	// Fora do feed, "ver mais" alarga o cartão em vez de abrir a página.
	const expands = getContext<boolean>('expand-posts');
	let expanded = $state(false);

	// Depois de uma edição mostra o que a API devolveu.
	let post = $derived(source);
	// Comentário é da postagem onde está: repetir o canal nele não diz nada.
	let channel = $derived(
		post.type === 'POST' && post.parent_id ? undefined : post.community_channel
	);
	let communityName = $derived(post.community?.name ?? inherited);
	let channelId = $derived(post.community_channel?.id ?? inheritedChannel);
	let editing = $state(false);
	let copied = $state(false);

	// Voltam a acompanhar a postagem quando o feed recarrega.
	let vote = $derived(post.my_vote);
	let score = $derived(post.score);
	let reposted = $state(false);
	// A API omite a contagem onde não a calculou; nesse caso nada aparece.
	let commentCount = $derived(post.comment_count);
	let repostCount = $derived(post.repost_count);
	let composing = $state<'repost' | 'quote'>();
	let comments = $state<Post[]>();
	let open = $state(untrack(() => full));
	let error = $state('');
	let reporting = $state(false);
	let deleted = $state(false);
	let moderation = $state<ModerationAction>();
	let showLine = $state(true);
	let card = $state(false);
	/** Texto do último fragmento, se a postagem terminar nele: dali sai a prévia do link. */
	let lastText = $derived.by(() => {
		const last = post.fragments?.at(-1);
		return last?.type === 'TEXT' ? last.content : '';
	});
	/** Pediu para não recomendar: some do feed. */
	let muted = $state(false);
	let postMenu = $state<ReturnType<typeof PostMenu>>();

	// Botão direito (ou clique longo no toque) abre o menu da postagem; links e mídia mantêm o do navegador.
	function staffMenu(event: MouseEvent) {
		const target = event.target as HTMLElement;
		if (target.closest('article') !== event.currentTarget) return;
		if (target.closest('a, img, video, input, textarea') || window.getSelection()?.toString())
			return;
		event.preventDefault();
		postMenu?.openAt(event.clientX, event.clientY);
	}

	let pressTimer: ReturnType<typeof setTimeout> | undefined;
	function pressStart(event: PointerEvent) {
		if (event.pointerType === 'mouse') return;
		const target = event.target as HTMLElement;
		if (target.closest('article') !== event.currentTarget) return;
		if (target.closest('a, button, input, textarea, select, img, video')) return;
		const { clientX, clientY } = event;
		clearTimeout(pressTimer);
		pressTimer = setTimeout(() => postMenu?.openAt(clientX, clientY), 500);
	}
	const pressEnd = () => clearTimeout(pressTimer);

	async function attempt(action: () => Promise<unknown>) {
		error = '';
		try {
			await action();
		} catch (cause) {
			error = errorText(cause);
		}
	}

	// Com um voto a caminho, o que está na tela vale mais que o que a API devolve.
	let voting = false;
	/** O último voto aceito pela API, com o placar correspondente: é para onde se volta. */
	let saved: { vote: typeof vote; score: number };

	const points = (value: typeof vote) => (value === 'UPVOTE' ? 1 : value === 'DOWNVOTE' ? -1 : 0);

	async function sync() {
		const fresh = await api.posts.get(post.id);
		if (!voting) {
			score = fresh.score;
			vote = fresh.my_vote;
		}
		commentCount = fresh.comment_count;
		repostCount = fresh.repost_count;
	}

	async function sendVote(from: typeof vote, to: typeof vote) {
		if (!to) await api.posts.unlike(post.id);
		else if (from) await api.posts.changeLike(post.id, { type: to });
		else {
			// Um voto dado em outra aba faz o like falhar: nesse caso ele é trocado.
			try {
				await api.posts.like(post.id, { type: to });
			} catch (cause) {
				if (!(cause instanceof ApiError)) throw cause;
				await api.posts.changeLike(post.id, { type: to });
			}
		}
	}

	// Um pedido por vez: cliques dados durante o envio são mandados em seguida.
	async function flushVote() {
		voting = true;
		try {
			do {
				while (vote !== saved.vote) {
					const to = vote;
					await sendVote(saved.vote, to);
					saved = { vote: to, score: saved.score + points(to) - points(saved.vote) };
				}
				const fresh = await api.posts.get(post.id);
				commentCount = fresh.comment_count;
				repostCount = fresh.repost_count;
				if (vote === saved.vote) {
					score = fresh.score;
					vote = fresh.my_vote;
					saved = { vote, score };
				}
			} while (vote !== saved.vote);
		} catch (cause) {
			({ vote, score } = saved);
			error = errorText(cause);
		}
		voting = false;
	}

	// O voto aparece na hora; se a API recusar, ele é desfeito.
	function toggleVote(type: VoteType) {
		if (!requireLogin()) return;
		if (!voting) saved = { vote, score };
		const next = vote === type ? undefined : type;
		score += points(next) - points(vote);
		vote = next;
		error = '';
		if (!voting) void flushVote();
	}

	const published = async () => {
		if (composing === 'repost') reposted = true;
		composing = undefined;
		await attempt(sync);
	};

	const postUrl = () => new URL(href(`/p/${post.id}`), window.location.href).href;

	const copyLink = () =>
		attempt(async () => {
			const url = postUrl();
			await navigator.clipboard.writeText(url);
			copied = true;
			setTimeout(() => (copied = false), 2000);
		});

	// Abre o compartilhamento do navegador; onde ele não existe, copia o link.
	async function share() {
		if (!navigator.share) return copyLink();
		await attempt(async () => {
			try {
				await navigator.share({ ...(post.title ? { title: post.title } : {}), url: postUrl() });
			} catch (cause) {
				// A pessoa fechou a janela sem compartilhar.
				if (!(cause instanceof DOMException && cause.name === 'AbortError')) throw cause;
			}
		});
	}

	async function remove() {
		if (!(await confirmAction(m.delete(), { action: m.delete() }))) return;
		await attempt(async () => {
			await api.posts.delete(post.id);
			deleted = true;
		});
	}

	const loadComments = () =>
		attempt(async () => {
			comments = await api.posts.comments(post.id);
		});

	const commented = async () => {
		await loadComments();
		await attempt(sync);
	};

	// Comentários que vêm com a postagem. Com todos abertos abaixo, ela não é repetida.
	let line = $derived(open ? [] : (post.thread ?? []));
	let listed = $derived(comments?.filter((comment) => !hide.includes(comment.id)));
	let lineIds = $derived(showLine ? (post.thread ?? []).map((item) => item.id) : []);

	function toggleComments() {
		open = !open;
		if (open) void loadComments();
	}

	untrack(() => {
		if (full) void loadComments();
	});

	/** Textos que passaram de 8 linhas e estão cortados, pelo id do fragmento. */
	let clipped = $state<Record<string, boolean>>({});
	let short = $derived(!full && !expanded);

	/** Altura até a última linha que cabe inteira no limite, para nunca cortar uma ao meio. */
	function wholeLines(node: HTMLElement, limit: number) {
		const top = node.getBoundingClientRect().top;
		const lines: { start: number; end: number }[] = [];
		const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
		const range = document.createRange();
		while (walker.nextNode()) {
			range.selectNodeContents(walker.currentNode);
			for (const rect of range.getClientRects())
				lines.push({ start: rect.top - top, end: rect.bottom - top });
		}
		lines.sort((a, b) => b.start - a.start);
		let height = limit;
		for (const { start, end } of lines) if (start < height && end > height) height = start;
		return height > 0 ? height : limit;
	}

	const clamp = (id: string) => (node: HTMLElement) => {
		const update = () => {
			// 8 linhas de 1.5 cada.
			const limit = parseFloat(getComputedStyle(node).fontSize) * 12;
			const over = node.scrollHeight > limit + 1;
			node.style.maxHeight = over ? `${wholeLines(node, limit)}px` : '';
			clipped[id] = over;
		};
		const observer = new ResizeObserver(update);
		observer.observe(node);
		for (const child of node.children) observer.observe(child);
		update();
		return () => {
			observer.disconnect();
			node.style.maxHeight = '';
		};
	};

	// Clicar no cartão abre a postagem, menos em controles ou ao selecionar texto.
	function openPost(event: MouseEvent) {
		const target = event.target as HTMLElement;
		if (full || editing || window.getSelection()?.toString()) return;
		if (target.closest('article') !== event.currentTarget) return;
		if (target.closest('a, button, input, textarea, select, label, form')) return;
		// Só a conversa deste cartão: um comentário também está dentro da conversa do pai.
		const thread = target.closest('.thread, .line');
		if (thread && (event.currentTarget as HTMLElement).contains(thread)) return;
		void goto(href(`/p/${post.id}`));
	}
</script>

{#if moderation}
	<ModerationDialog
		{post}
		action={moderation}
		ondone={(action) => {
			if (action === 'remove') deleted = true;
			moderation = undefined;
		}}
		onclose={() => (moderation = undefined)}
	/>
{/if}
{#if post.type === 'REPOST'}
	<div class="repost stack" hidden={deleted}>
		<div class="reposter-row">
			<a class="reposter" href={href(`/u/${post.author.username}`)}>
				<span class="mono avatar small" style:--h={hue(post.author.username)}>
					<AvatarContent avatar={post.author.avatar} name={post.author.username} />
				</span>
				<span>{m.reposted_by({ name: post.author.name || post.author.username })}</span>
			</a>
			{#if !post.parent}
				<PostMenu
					mine={post.author.username === actor()?.username}
					oncopy={copyLink}
					onedit={() => {}}
					ondelete={remove}
					onreport={() => requireLogin() && (reporting = !reporting)}
					onmoderate={(action) => (moderation = action)}
				/>
			{/if}
		</div>
		{#if post.parent}
			<PostCard post={post.parent} {full} />
		{:else}
			<p class="unavailable card">{m.post_unavailable()}</p>
			{#if reporting}
				<ReportDialog
					subject={`@${post.author.username}`}
					excerpt={post.title ?? undefined}
					submit={(report) => api.posts.report(post.id, report)}
					onclose={() => (reporting = false)}
				/>
			{/if}
			{#if error}<p class="error" role="alert">{error}</p>{/if}
		{/if}
	</div>
{:else}
	{#if card && post.community}
		<MemberCard
			profile={post.author}
			community={post.community.name}
			onclose={() => (card = false)}
		/>
	{/if}
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions (pelo teclado, a data é o link) -->
	<article
		aria-label={[post.author.name || post.author.username, post.title].filter(Boolean).join(': ')}
		hidden={deleted || muted}
		class={[!full && 'clickable']}
		onclick={openPost}
		oncontextmenu={staffMenu}
		onpointerdown={pressStart}
		onpointerup={pressEnd}
		onpointercancel={pressEnd}
		onpointermove={pressEnd}
		{@attach passive ? undefined : trackSeen(source.id)}
		{@attach passive ? undefined : trackPost(source.id)}
	>
		<div class="main stack">
			<header>
				{#snippet avatar()}
					<span class="mono avatar" style:--h={hue(post.author.username)}>
						<AvatarContent avatar={post.author.avatar} name={post.author.username} />
					</span>
				{/snippet}
				{#if communityName}
					<button
						type="button"
						class="ghost who"
						tabindex="-1"
						aria-hidden="true"
						onclick={(e) => {
							e.stopPropagation();
							card = true;
						}}
					>
						{@render avatar()}
					</button>
				{:else}
					{@render avatar()}
				{/if}
				<div class="meta">
					<div class="name">
						{#if communityName}
							<button
								type="button"
								class="ghost who"
								onclick={(e) => {
									e.stopPropagation();
									card = true;
								}}
							>
								<strong>{post.author.name || post.author.username}</strong>
								<Badges profile={post.author} size={14} link={false} />
							</button>
						{:else}
							<a href={href(`/u/${post.author.username}`)}>
								<strong>{post.author.name || post.author.username}</strong>
							</a>
							<Badges profile={post.author} size={14} />
						{/if}
					</div>
					<span class="muted">
						@{post.author.username}
						{#if post.community}
							{const local = $derived(post.community.name === onScreen)}
							{#if !local || channel}
								·
								<span>
									{#if !local}
										<a class="where" href={href(`/c/${post.community.name}`)}>
											c/{post.community.name}
										</a>
									{/if}
									{#if channel}
										<a class="where" href={href(`/c/${post.community.name}/${channel.id}`)}>
											#{channelName(channel.name)}
										</a>
									{/if}
								</span>
							{/if}
						{/if}
						·
						<a href={href(`/p/${post.id}`)} title={date(post.created_at)}>
							<time datetime={post.created_at}>{ago(post.created_at)}</time>
						</a>
					</span>
				</div>
				<PostMenu
					bind:this={postMenu}
					{post}
					{fromFeed}
					onmuted={() => (muted = true)}
					oncomment={() => {
						if (!open) toggleComments();
					}}
					onrepost={() => requireLogin() && (composing = 'repost')}
					onquote={() => requireLogin() && (composing = 'quote')}
					onunview={unview ? () => unview(post.id) : undefined}
					mine={post.author.username === actor()?.username}
					oncopy={copyLink}
					onedit={() => (editing = true)}
					ondelete={remove}
					onreport={() => requireLogin() && (reporting = !reporting)}
					onmoderate={(action) => (moderation = action)}
				/>
			</header>
			{#if editing}
				<PostEditor
					{post}
					onsave={(fresh) => {
						post = fresh;
						editing = false;
					}}
					oncancel={() => (editing = false)}
				/>
			{:else}
				{#if post.title}<h2><Highlight text={post.title} /></h2>{/if}
				{#if post.fragments?.length}
					{#key post}
						<div class="body stack">
							{#each post.fragments as fragment (fragment.id)}
								{#if fragment.type === 'TEXT'}
									<div class={[short && 'clamp']} {@attach short ? clamp(fragment.id) : undefined}>
										<Fragment postId={post.id} {fragment} />
									</div>
									{#if short && clipped[fragment.id]}
										{#if expands}
											<button
												type="button"
												class="ghost see-more"
												onclick={() => (expanded = true)}
											>
												{m.see_more()}
											</button>
										{:else}
											<a class="see-more" href={href(`/p/${post.id}`)}>{m.see_more()}</a>
										{/if}
									{/if}
								{:else}
									<Fragment postId={post.id} {fragment} />
								{/if}
							{/each}
							{#if lastText}<LinkEmbed source={lastText} />{/if}
						</div>
					{/key}
				{/if}
			{/if}
			{#if post.type === 'QUOTE'}
				<QuotedBox original={post.parent} />
			{/if}
			<footer>
				<div class="votes">
					<button
						class={['vote', vote === 'UPVOTE' && 'up']}
						aria-pressed={vote === 'UPVOTE'}
						aria-label={m.upvote()}
						onclick={() => toggleVote('UPVOTE')}
					>
						<ArrowBigUp size={20} />
					</button>
					<span class="sr-only">{m.score()}</span>
					<output class={['score', vote === 'UPVOTE' && 'up', vote === 'DOWNVOTE' && 'down']}>
						{#if score < 0}-{/if}{compact(score)}
					</output>
					<button
						class={['vote', vote === 'DOWNVOTE' && 'down']}
						aria-pressed={vote === 'DOWNVOTE'}
						aria-label={m.downvote()}
						onclick={() => toggleVote('DOWNVOTE')}
					>
						<ArrowBigDown size={20} />
					</button>
				</div>
				<button
					class="ghost"
					aria-label={commentCount === undefined
						? m.comments()
						: `${m.comments()}: ${commentCount}`}
					title={m.comments()}
					aria-expanded={open}
					onclick={toggleComments}
				>
					<MessageCircle size={17} />
					{#if commentCount !== undefined}<span class="count">{compact(commentCount)}</span>{/if}
				</button>
				<RepostMenu
					{reposted}
					count={repostCount}
					onrepost={() => requireLogin() && (composing = 'repost')}
					onquote={() => requireLogin() && (composing = 'quote')}
				/>
				<button class="ghost" aria-label={m.share()} title={m.share()} onclick={share}>
					<Share size={17} />
				</button>
				{#if copied}<small class="muted copied" role="status">{m.link_copied()}</small>{/if}
			</footer>
			{#if composing}
				<RepostDialog
					{post}
					mode={composing}
					onpublish={published}
					onclose={() => (composing = undefined)}
				/>
			{/if}
			{#if reporting}
				<ReportDialog
					subject={`@${post.author.username}`}
					excerpt={post.title ?? undefined}
					submit={(report) => api.posts.report(post.id, report)}
					onclose={() => (reporting = false)}
				/>
			{/if}
			{#if error}<p class="error" role="alert">{error}</p>{/if}
			{#if line.length}
				<button
					type="button"
					class="ghost toggle-line"
					aria-label={showLine ? m.hide_comments() : m.show_comments()}
					title={showLine ? m.hide_comments() : m.show_comments()}
					aria-expanded={showLine}
					onclick={() => (showLine = !showLine)}
				>
					{#if showLine}<ChevronUp size={16} />{:else}<ChevronDown size={16} />{/if}
				</button>
				{#if showLine}
					<div class="line stack">
						{#each line as item (item.id)}
							<PostCard post={item} community={communityName} hide={lineIds} />
						{/each}
					</div>
				{/if}
			{/if}
			{#if open}
				<div class="thread stack">
					{#if actor()}
						{const username = $derived(actor()!.username)}
						<button
							type="button"
							class="new-comment"
							onclick={() =>
								openPostDialog({
									parent: post.id,
									onpublish: commented,
									...(communityName
										? {
												rules: {
													community: communityName,
													...(channelId ? { channel: channelId } : {})
												}
											}
										: {})
								})}
						>
							<span class="mono avatar" style:--h={hue(username)}>
								<AvatarContent avatar={actor()!.avatar} name={username} />
							</span>
							<span class="muted">{m.comment_as({ username: `@${username}` })}</span>
						</button>
					{/if}
					{#each listed ?? [] as comment (comment.id)}
						<PostCard post={comment} community={communityName} channel={channelId} />
					{:else}
						{#if !comments}
							<p role="status" class="loading">{m.loading()}</p>
						{:else}
							<p class="empty muted">{m.no_comments()}</p>
						{/if}
					{/each}
				</div>
			{/if}
		</div>
	</article>
{/if}

<style>
	.repost {
		gap: 0.35rem;
	}
	.reposter-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.reposter {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		align-self: flex-start;
		color: var(--muted);
		font-size: 0.85rem;
		font-weight: 600;
	}
	.reposter:hover {
		text-decoration: underline;
	}
	.who,
	.who:hover:not(:disabled) {
		min-height: 0;
		padding: 0;
		border: 0;
		background: none;
		transform: none;
		cursor: pointer;
		font: inherit;
		color: inherit;
		text-align: start;
		justify-content: flex-start;
	}
	.who:hover:not(:disabled) strong {
		text-decoration: underline;
	}
	.avatar.small {
		width: 1.4rem;
		height: 1.4rem;
		font-size: 0.6rem;
	}
	.unavailable {
		margin: 0;
		color: var(--faint);
		text-align: center;
	}
	.repost[hidden],
	article[hidden] {
		display: none;
	}
	article {
		display: flex;
		gap: 0.75rem;
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		padding: 1rem 1.1rem 0.6rem;
		transition: border-color 0.15s;
	}
	article:hover {
		border-color: var(--line-strong);
	}
	.votes {
		display: flex;
		align-items: center;
		gap: 0.1rem;
		flex: none;
	}
	.vote {
		padding: 0.2rem;
		background: none;
		border: 0;
		color: var(--faint);
	}
	.vote :global(svg) {
		fill: none;
	}
	.vote:hover:not(:disabled) {
		background: none;
		color: var(--text);
	}
	.vote:hover:not(:disabled) :global(svg),
	.vote.up :global(svg),
	.vote.down :global(svg) {
		fill: currentColor;
	}
	.vote.up,
	.score.up {
		color: var(--accent);
	}
	.vote.down,
	.score.down {
		color: var(--link);
	}
	.score {
		font-family: ui-monospace, 'JetBrains Mono', monospace;
		font-weight: 700;
		font-size: 0.9rem;
		font-variant-numeric: tabular-nums;
	}
	.main {
		flex: 1;
		min-width: 0;
		gap: 0.6rem;
	}
	header {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}
	.avatar {
		width: 2.1rem;
		height: 2.1rem;
		border-radius: 50%;
		font-size: 0.75rem;
	}
	.meta {
		display: flex;
		flex-direction: column;
		line-height: 1.3;
		min-width: 0;
		font-size: 0.9rem;
	}
	.name {
		display: flex;
		align-items: center;
		gap: 0.3rem;
	}
	.meta a:hover {
		text-decoration: underline;
	}
	.meta .muted {
		font-size: 0.8rem;
	}
	.where {
		color: var(--accent-text);
	}
	h2 {
		font-size: 1.1rem;
		margin: 0;
	}
	article.clickable {
		cursor: pointer;
	}
	.body {
		gap: 0.6rem;
		line-height: 1.5;
	}
	/* 8 linhas de 1.5 cada; o script ajusta para terminar numa linha inteira. */
	.clamp {
		max-height: 12em;
		overflow: hidden;
	}
	.see-more {
		align-self: flex-start;
		color: var(--accent-text);
		font-size: 0.9rem;
		font-weight: 600;
	}
	footer {
		display: flex;
		flex-wrap: wrap;
		gap: 0.15rem;
		margin-left: -0.6rem;
	}
	.copied {
		align-self: center;
		margin-left: auto;
	}
	footer button {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.35rem 0.6rem;
		font-size: 0.85rem;
	}
	.new-comment {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		gap: 0.6rem;
		width: 100%;
		text-align: left;
	}
	.count {
		font-family: ui-monospace, 'JetBrains Mono', monospace;
		font-variant-numeric: tabular-nums;
	}
	.empty {
		margin: 0;
		padding: 0.5rem 0;
		text-align: center;
	}
	.toggle-line {
		align-self: flex-start;
		padding: 0 0.6rem;
		color: var(--faint);
	}
	.thread,
	.line {
		border-left: 2px solid var(--line);
		padding-left: 0.75rem;
	}
	.thread :global(article),
	.line :global(article) {
		background: none;
		border: 0;
		padding-right: 0;
	}
	@media (max-width: 480px) {
		article {
			padding-inline: 0.75rem;
		}
		.thread,
		.line {
			padding-left: 0.4rem;
		}
	}
</style>
