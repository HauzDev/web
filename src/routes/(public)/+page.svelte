<script lang="ts">
	import { onMount } from 'svelte';
	import { fromAction } from 'svelte/attachments';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import ArrowBigUp from '@lucide/svelte/icons/arrow-big-up';
	import ArrowBigDown from '@lucide/svelte/icons/arrow-big-down';
	import BadgeCheck from '@lucide/svelte/icons/badge-check';
	import Bell from '@lucide/svelte/icons/bell';
	import Bot from '@lucide/svelte/icons/bot';
	import Building2 from '@lucide/svelte/icons/building-2';
	import Calendar from '@lucide/svelte/icons/calendar';
	import Check from '@lucide/svelte/icons/check';
	import ChartBar from '@lucide/svelte/icons/chart-bar';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import ChevronUp from '@lucide/svelte/icons/chevron-up';
	import Copy from '@lucide/svelte/icons/copy';
	import DoorOpen from '@lucide/svelte/icons/door-open';
	import Fingerprint from '@lucide/svelte/icons/fingerprint';
	import Flag from '@lucide/svelte/icons/flag';
	import GitCommitHorizontal from '@lucide/svelte/icons/git-commit-horizontal';
	import HeartHandshake from '@lucide/svelte/icons/heart-handshake';
	import House from '@lucide/svelte/icons/house';
	import Link from '@lucide/svelte/icons/link';
	import Lock from '@lucide/svelte/icons/lock';
	import MessageCircle from '@lucide/svelte/icons/message-circle';
	import Palette from '@lucide/svelte/icons/palette';
	import Quote from '@lucide/svelte/icons/quote';
	import Repeat2 from '@lucide/svelte/icons/repeat-2';
	import Share from '@lucide/svelte/icons/share-2';
	import Shield from '@lucide/svelte/icons/shield';
	import Terminal from '@lucide/svelte/icons/terminal';
	import Ticket from '@lucide/svelte/icons/ticket';
	import Trophy from '@lucide/svelte/icons/trophy';
	import Volume2 from '@lucide/svelte/icons/volume-2';
	import Webhook from '@lucide/svelte/icons/webhook';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { landing } from '#lib/landing/index.ts';
	import { visitor } from '#lib/landing/visitor.svelte.ts';
	import { legal } from '#lib/legal/index.ts';
	import { href, trim } from '#lib/nav.ts';
	import { baseLocale, getLocale, locales, localizeHref } from '#lib/paraglide/runtime.js';

	const t = landing();
	const legalText = legal();
	const register = `${href('/app')}?register`;
	const repo = 'lanterna/lanterna';

	const absolute = (locale: (typeof locales)[number]) =>
		new URL(trim(localizeHref('/', { locale })), page.url.origin).href;
	const canonical = absolute(getLocale());
	const image = new URL('/logo.png', page.url.origin).href;

	// "<" escapado para o texto nunca fechar o <script>.
	const structured = JSON.stringify({
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'WebSite',
				name: 'Hauz.dev',
				url: canonical,
				description: t.meta.description,
				inLanguage: getLocale()
			},
			{
				'@type': 'FAQPage',
				mainEntity: t.faq.items.map(([name, text]) => ({
					'@type': 'Question',
					name,
					acceptedAnswer: { '@type': 'Answer', text }
				}))
			}
		]
	}).replaceAll('<', '\\u003c');

	/** Partes de um texto com **negrito** ou `código`. */
	const parts = (text: string) =>
		text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part) => ({
			bold: part.startsWith('**'),
			code: part.startsWith('`'),
			text: part.replace(/^(\*\*|`)|(\*\*|`)$/g, '')
		}));

	// Movimento reduzido: tudo começa no estado final.
	let still = $state(false);
	const wait = (ms: number) => new Promise((done) => setTimeout(done, still ? 0 : ms));

	/** Marca a seção como vista uma única vez e roda a cena dela. */
	function scene(node: HTMLElement, play?: () => void) {
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				node.classList.add('seen');
				play?.();
				observer.disconnect();
			},
			{ threshold: 0.25 }
		);
		observer.observe(node);
		return { destroy: () => observer.disconnect() };
	}

	// Seção 1
	let votes = $state(41);
	async function playHero() {
		await wait(2300);
		votes = 42;
	}

	// Link de convite: /?convite=CODIGO
	let code = $state('');
	const start = $derived(code ? href(`/invite/${encodeURIComponent(code)}`) : register);

	// Seção 2
	let pronounce = $state(false);

	// Seção 3: as abas trocam a cada 4 s enquanto a seção está na tela, até alguém clicar.
	let tab = $state(0);
	let cycling = true;
	function feedCycle(node: HTMLElement) {
		let timer: ReturnType<typeof setInterval> | undefined;
		const observer = new IntersectionObserver(([entry]) => {
			clearInterval(timer);
			if (entry.isIntersecting && cycling && !still)
				timer = setInterval(() => (tab = tab ? 0 : 1), 4000);
		});
		observer.observe(node);
		return {
			destroy() {
				clearInterval(timer);
				observer.disconnect();
			}
		};
	}
	function pick(index: number) {
		cycling = false;
		tab = index;
	}

	// Seção 4
	const minutes = (value: number) =>
		new Intl.RelativeTimeFormat(getLocale(), { numeric: 'auto' }).format(-value, 'minute');
	let use = $state(-1);

	// Seção 5
	let going = $state(false);

	// Seção 7
	let pin = $state(false);
	let saved = $state(true);
	async function playGate() {
		await wait(1200);
		pin = true;
		saved = false;
		await wait(1600);
		saved = true;
	}
	let question = $state(0);
	let held = $state(0);
	let holder: ReturnType<typeof setInterval> | undefined;
	function hold() {
		clearInterval(holder);
		const began = Date.now();
		holder = setInterval(() => {
			held = Math.min(1, (Date.now() - began) / 5000);
			if (held === 1) clearInterval(holder);
		}, 50);
	}
	function release() {
		clearInterval(holder);
		if (held < 1) held = 0;
	}

	// Seção 8
	let asOrg = $state(false);

	// Seção 12: o card do meio troca de idioma em sequência.
	const languages = [
		['Português', 'Finalmente arrumaram o cache.'],
		['English', 'They finally fixed the cache.'],
		['Español', 'Por fin arreglaron la caché.'],
		['Français', 'Ils ont enfin réparé le cache.']
	];
	let language = $state(0);

	// Celular: depois do hero, o botão de convite fica fixo no rodapé da tela.
	let past = $state(false);
	function hero(node: HTMLElement) {
		const observer = new IntersectionObserver(([entry]) => (past = !entry.isIntersecting));
		observer.observe(node);
		return { destroy: () => observer.disconnect() };
	}

	let copied = $state(false);
	async function copy() {
		try {
			await navigator.clipboard.writeText(`${t.invite.message} ${canonical}`);
			copied = true;
			setTimeout(() => (copied = false), 2000);
		} catch {
			// Sem acesso à área de transferência: o link continua visível na página.
		}
	}

	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		code = page.url.searchParams.get('convite')?.trim() ?? '';
		const timer = still ? undefined : setInterval(() => (language = (language + 1) % 4), 2500);
		return () => {
			clearInterval(timer);
			clearInterval(holder);
		};
	});
</script>

<svelte:head>
	<title>{t.meta.title}</title>
	<meta name="description" content={t.meta.description} />
	<link rel="canonical" href={canonical} />
	{#each locales as locale (locale)}
		<link rel="alternate" hreflang={locale} href={absolute(locale)} />
	{/each}
	<link rel="alternate" hreflang="x-default" href={absolute(baseLocale)} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Hauz.dev" />
	<meta property="og:title" content={t.meta.title} />
	<meta property="og:description" content={t.meta.ogDescription} />
	<meta property="og:url" content={canonical} />
	<meta property="og:locale" content={getLocale()} />
	<meta property="og:image" content={image} />
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content={t.meta.title} />
	<meta name="twitter:description" content={t.meta.ogDescription} />
	<meta name="twitter:image" content={image} />
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- JSON próprio, com "<" escapado -->
	{@html `<script type="application/ld+json">${structured}</` + `script>`}
</svelte:head>

{#snippet rich(text: string)}
	{#each parts(text) as part, index (index)}
		{#if part.bold}<strong>{part.text}</strong>{:else if part.code}<code>
				{part.text}
			</code>{:else}{part.text}{/if}
	{/each}
{/snippet}

{#snippet head(
	Icon: typeof House,
	block: { kicker: string; title: string; text: string },
	id: string
)}
	<p class="kicker"><Icon size={16} /> {block.kicker}</p>
	<h2 {id}>{block.title}</h2>
	{#if block.text}<p class="lead">{block.text}</p>{/if}
{/snippet}

{#snippet avatar(name: string, hue: number)}
	<span class="avatar" style:--hue={hue} aria-hidden="true">{name[0]}</span>
{/snippet}

<!-- Mesma aparência do PostCard dentro de uma conversa. -->
{#snippet message(name: string, hue: number, ago: number, text: string, counts: number[])}
	<header>
		{@render avatar(name, hue)}
		<span class="who"><strong>{name}</strong><small>@{name} · {minutes(ago)}</small></span>
	</header>
	<p>{@render rich(text)}</p>
	<footer>
		<span><ArrowBigUp size={20} /><b>{counts[0]}</b><ArrowBigDown size={20} /></span>
		<span><MessageCircle size={17} />{counts[1]}</span>
		<span><Repeat2 size={17} />{counts[2]}</span>
		<span><Share size={17} /></span>
	</footer>
{/snippet}

{#snippet github(label: string)}
	<p class="repo"><GitCommitHorizontal size={18} /> <code>{repo}</code> {label}</p>
{/snippet}

<a class="skip-link" href={start}>{t.nav.skip}</a>

<!-- 1 · A porta -->
<section class="hero wrap" {@attach fromAction(hero)} {@attach fromAction(scene, () => playHero)} aria-labelledby="hero">
	<div class="hero-copy">
		<p class="eyebrow">{t.hero.eyebrow}</p>
		<h1 id="hero">{code ? t.hero.invited.title : t.hero.title}</h1>
		<p class="lead">{code ? t.hero.invited.text : t.hero.text}</p>
		<div class="actions">
			{#if visitor.logged}
				<a class="button primary big" href={href('/app')}>
					{t.nav.openApp}
					<ArrowRight size={18} />
				</a>
			{:else}
				<a class="button primary big" href={start} title={code ? undefined : t.hero.primaryHint}>
					{code ? t.hero.invited.primary : t.hero.primary}
					<ArrowRight size={18} />
				</a>
				<a class="button big" href="#nome">{t.hero.secondary}</a>
			{/if}
		</div>
		{#if !visitor.logged}
			<p class="small">
				{#if code}{t.hero.invited.note}{:else}<a class="inline" href="#convite">
						{t.hero.noInvite}
					</a>{/if}
			</p>
		{/if}
	</div>

	<figure class="demo">
		<figcaption class="sr-only">{t.hero.demo.alt}</figcaption>
		<div class="post" aria-hidden="true">
			<header>
				<span class="avatar app"><GitCommitHorizontal size={16} /></span>
				<span><strong>Lanterna</strong> <small>· {t.hero.demo.minutes}</small></span>
			</header>
			<p class="repo d1">
				<GitCommitHorizontal size={18} />
				<code>{repo}</code>
				{t.hero.demo.commits} <code>{t.hero.demo.branch}</code>
			</p>
			<ul class="commits d1">
				<li><code>a1f3c9e</code> fix: cache invalidation</li>
				<li><code>7be02d4</code> test: cache keys</li>
				<li><code>c90d11a</code> docs: changelog</li>
			</ul>
			<div class="comment d2">{@render avatar('ceci', 300)} {t.hero.demo.comment}</div>
			<footer>
				<span class="votes d3"><ArrowBigUp size={18} /> {votes}</span>
				<span class="thanks d4"><HeartHandshake size={14} /> {t.hero.demo.thanks}</span>
			</footer>
		</div>
	</figure>
</section>

<!-- 2 · A placa -->
<section class="wrap sign pause" id="nome" {@attach fromAction(scene)} aria-labelledby="name">
	<h2 class="word" id="name" aria-label="Hauz.dev">
		<span aria-hidden="true">
			<span class="hau">Hau</span><span class="s">s</span><span class="z">z</span><span class="dev">
				.dev
			</span>
		</span>
	</h2>
	<p class="sr-only">{t.name.alt}</p>
	<p class="line s1">
		<strong>{t.name.line}</strong>
		<span class="pronounce">
			<button
				type="button"
				class="icon"
				aria-label={t.name.pronounce}
				aria-expanded={pronounce}
				aria-controls="pronunciation"
				onclick={() => (pronounce = !pronounce)}
			>
				<Volume2 size={18} />
			</button>
			<span id="pronunciation" class="tip" role="note" hidden={!pronounce}>
				{t.name.pronunciation}
			</span>
		</span>
	</p>
	<p class="lead s2">{t.name.text}</p>
	<p class="close s3">{t.name.close}</p>
</section>

<!-- 3 · A sala -->
<section class="wrap room" {@attach fromAction(scene)} aria-labelledby="feed">
	<div class="copy">
		{@render head(House, t.feed, 'feed')}
		<ul class="points">
			{#each t.feed.points as [title, text] (title)}
				<li><strong>{title}</strong> {text}</li>
			{/each}
		</ul>
		<p class="after">{t.feed.close}</p>
	</div>
	<figure class="visual" {@attach fromAction(feedCycle)}>
		<figcaption class="sr-only">{t.feed.alt}</figcaption>
		<div class="feed" aria-hidden="true">
			<div class="tabs">
				{#each t.feed.tabs as label, index (label)}
					<button type="button" tabindex="-1" class={[tab === index && 'on']} onclick={() => pick(index)}>
						{label}
					</button>
				{/each}
				<span class="sort">{t.feed.sorts[0]} <ChevronDown size={14} /></span>
			</div>
			<div class="post">
				<header>{@render avatar('davi', 200)} <strong>davi</strong></header>
				<p>{t.feed.posts.text}</p>
			</div>
			{#if tab === 0}
				<div class="post">
					<header>{@render avatar('fê', 30)} <strong>fê</strong></header>
					<p>{t.feed.posts.poll}</p>
					{#each t.feed.posts.options as option, index (option)}
						<div class="bar" style:--w="{[52, 31, 17][index]}%">
							<span>{option}</span><b>{[52, 31, 17][index]}%</b>
						</div>
					{/each}
				</div>
			{/if}
			<div class="post">
				<header>
					<span class="avatar app"><GitCommitHorizontal size={16} /></span>
					<strong>Lanterna</strong>
				</header>
				{@render github(t.feed.posts.github.replace(/ main$/, ''))}
			</div>
		</div>
		<ul class="actions-strip">
			{#each [ArrowBigUp, ArrowBigDown, MessageCircle, Repeat2, Quote, Link, Flag] as Icon, index (index)}
				<li><Icon size={16} /> {t.feed.actions[index]}</li>
			{/each}
		</ul>
	</figure>
</section>

<!-- 4 · Os quartos -->
<section class="wrap room flip" {@attach fromAction(scene)} aria-labelledby="communities">
	<div class="copy">
		{@render head(DoorOpen, t.communities, 'communities')}
		<ul class="uses">
			{#each t.communities.uses as [title, text], index (title)}
				<li>
					<button
						type="button"
						class={[use === index && 'on']}
						onmouseenter={() => (use = index)}
						onmouseleave={() => (use = -1)}
						onfocus={() => (use = index)}
						onblur={() => (use = -1)}
					>
						<strong>{title}</strong>
						<span>{text}</span>
					</button>
				</li>
			{/each}
		</ul>
		<ul class="points">
			{#each t.communities.points as [title, text] (title)}
				<li><strong>{title}</strong> {text}</li>
			{/each}
		</ul>
		<p class="after">{t.communities.close}</p>
	</div>
	<figure class="visual">
		<figcaption class="sr-only">{t.communities.alt}</figcaption>
		<div class="community" aria-hidden="true">
			<aside class="channels">
				<p class="name">Lanterna <BadgeCheck size={16} /><small>{t.communities.official}</small></p>
				{#if use >= 0}
					{#each t.communities.uses[use][2] as channel (channel)}<span># {channel}</span>{/each}
				{:else}
					{#each t.communities.categories as [category, list], index (category)}
						<b class="cat" style:--i={index}>{category}</b>
						{#each list as channel, c (channel)}
							<span class={[index === 1 && c === 1 && 'on']} style:--i={index}># {channel}</span>
						{/each}
					{/each}
				{/if}
			</aside>
			<div class="thread">
				<p class="channel-title"># {t.communities.categories[1][1][1]}</p>
				<div class="msg">
					{@render message('bruno', 120, 12, t.communities.question, [8, 2, 1])}
					<span class="fold"><ChevronUp size={16} /></span>
					<div class="replies">
						<div class="msg r1">
							{@render message('ceci', 300, 9, t.communities.answers[0], [14, 1, 0])}
						</div>
						<div class="msg r2">
							{@render message('edu', 160, 5, t.communities.answers[1], [6, 0, 0])}
						</div>
					</div>
				</div>
				<p class="members-title">{t.communities.members}</p>
				<ul class="members">
					{#each ['ana', 'bruno', 'ceci', 'davi'] as name, index (name)}
						<li>
							{@render avatar(name, [30, 120, 300, 200][index])}
							<i class="presence p{index}"></i>
							{name} <small>{t.communities.presence[index]}</small>
						</li>
					{/each}
				</ul>
			</div>
		</div>
	</figure>
</section>

<!-- 5 · A mesa -->
<section class="wrap table" {@attach fromAction(scene)} aria-labelledby="table">
	<div class="center">{@render head(ChartBar, t.table, 'table')}</div>
	<div class="columns">
		<article>
			<h3><ChartBar size={18} /> {t.table.poll.kicker}</h3>
			<p class="open">{t.table.poll.open}</p>
			<p>{t.table.poll.text}</p>
			<figure class="card">
				<figcaption class="sr-only">{t.table.pollAlt}</figcaption>
				<div aria-hidden="true">
					<p><strong>{t.table.poll.question}</strong></p>
					{#each t.table.poll.options as [label, share], index (index)}
						<div class={['bar grow', share === 34 && 'win']} style:--w="{share}%">
							<span>{label}</span><b>{share}%</b>
						</div>
					{/each}
					<p class="small">{t.table.poll.ends}</p>
				</div>
			</figure>
		</article>
		<article>
			<h3><Calendar size={18} /> {t.table.event.kicker}</h3>
			<p class="open">{t.table.event.open}</p>
			<p>{t.table.event.text}</p>
			<figure class="card event">
				<figcaption class="sr-only">{t.table.alt}</figcaption>
				<p><strong>{t.table.event.title}</strong></p>
				<p class="small"><Calendar size={14} /> {t.table.event.when}</p>
				<p class="small" aria-live="polite">{going ? 24 : 23} {t.table.event.people}</p>
				<button
					type="button"
					class={['button', !going && 'primary']}
					onclick={() => (going = !going)}
				>
					{going ? t.table.event.cancel : t.table.event.going}
				</button>
			</figure>
		</article>
	</div>
	<p class="after center">{t.table.close}</p>
</section>

<!-- 6 · A parede -->
<section class="wall pause" {@attach fromAction(scene)} aria-labelledby="wall">
	<div class="wrap">
		<div class="center">{@render head(HeartHandshake, t.wall, 'wall')}</div>
		<div class="frames-block">
			<div>
				<h3>{t.wall.recognition[0]}</h3>
				<p>{t.wall.recognition[1]}</p>
				<p class="small">{t.wall.recognition[2]}</p>
			</div>
			<ul class="frames" aria-label={t.wall.alt}>
				{#each t.wall.quotes as [quote, by, approved], index (quote)}
					<li style:--i={index}>
						<blockquote>{quote}</blockquote>
						<small>{t.wall.tooltip.replace('{by}', by).replace('{approved}', approved)}</small>
					</li>
				{/each}
			</ul>
		</div>
		<div class="wall-grid">
			<article>
				<h3><Trophy size={18} /> {t.wall.achievements[0]}</h3>
				<p>{t.wall.achievements[1]}</p>
				<figure class="shelf">
					<figcaption class="sr-only">{t.wall.achievementsAlt}</figcaption>
					<div aria-hidden="true">
						{#each Array.from({ length: 30 }, (_, i) => i) as index (index)}
							<i class={[index < 12 && 'lit']} style:--i={index}></i>
						{/each}
					</div>
					<p class="small" aria-hidden="true">{t.wall.achievements[2]}</p>
				</figure>
			</article>
			<article>
				<h3><BadgeCheck size={18} /> {t.wall.verified[0]}</h3>
				<p>{t.wall.verified[1]}</p>
				<h3>{t.wall.profile[0]}</h3>
				<p>{t.wall.profile[1]}</p>
				<div class="profile" aria-hidden="true">
					<div class="cover"></div>
					{@render avatar('ana', 30)}
					<p>
						<strong>{t.wall.profileDemo.name}</strong>
						<BadgeCheck size={16} aria-label={t.wall.verifiedLabel} />
						<small>{t.wall.profileDemo.pronouns}</small>
					</p>
					<p class="small">{t.wall.profileDemo.bio}</p>
					<p class="small"><Building2 size={14} /> {t.wall.profileDemo.org} · github · mastodon</p>
				</div>
			</article>
		</div>
		<p class="after center big-close">{t.wall.close}</p>
	</div>
</section>

<!-- 7 · A portaria -->
<section class="wrap room" {@attach fromAction(scene, () => playGate)} aria-labelledby="gate">
	<div class="copy">
		{@render head(Shield, t.gate, 'gate')}
		<div class="questions">
			{#each t.gate.questions as [ask, answer], index (ask)}
				<details
					open={question === index}
					ontoggle={(event) => event.currentTarget.open && (question = index)}
				>
					<summary>{ask} <ChevronDown size={16} /></summary>
					<p>{answer}</p>
					{#if index === t.gate.questions.length - 1}
						<button
							type="button"
							class="hold"
							style:--held={held}
							onpointerdown={hold}
							onpointerup={release}
							onpointerleave={release}
							onkeydown={(event) => event.key === ' ' && !event.repeat && hold()}
							onkeyup={(event) => event.key === ' ' && release()}
						>
							{#if held === 1}<Check size={16} />{/if}
							{held > 0 && held < 1 ? t.gate.holding : t.gate.hold}
						</button>
					{/if}
				</details>
			{/each}
		</div>
		<p class="after">{t.gate.close}</p>
	</div>
	<figure class="visual">
		<figcaption class="sr-only">{t.gate.alt}</figcaption>
		<div class="roles" aria-hidden="true">
			<ul>
				{#each t.gate.roles as role, index (role)}
					<li class={[index === 2 && 'on']} style:--hue={[30, 160, 260, 0][index]}><i></i>{role}</li>
				{/each}
			</ul>
			<div class="perms">
				{#each t.gate.groups as group, index (group)}
					<b>{group}</b>
					{#each t.gate.permissions.slice(index ? index + 1 : 0, index ? index + 2 : 2) as permission (permission)}
						<span class="perm">
							{permission}
							<i
								class={['switch', (permission === t.gate.permissions[2]
									? pin
									: permission !== t.gate.permissions[3]) && 'on']}
							></i>
						</span>
					{/each}
				{/each}
				<div class={['unsaved', !saved && 'show']}>
					{t.gate.unsaved} <span class="button primary">{t.gate.save}</span>
				</div>
			</div>
		</div>
	</figure>
</section>

<!-- 8 · O escritório -->
<section class="wrap room flip" {@attach fromAction(scene)} aria-labelledby="office">
	<div class="copy">
		{@render head(Building2, t.office, 'office')}
		<ul class="points">
			{#each t.office.points as text (text)}<li>{text}</li>{/each}
		</ul>
	</div>
	<figure class="visual">
		<figcaption class="sr-only">{t.office.alt}</figcaption>
		<div class="org" aria-hidden="true">
			<div class="cover"></div>
			<p class="org-name">
				<span class="avatar square" style:--hue="50">V</span>
				<strong>{t.office.org}</strong>
				<BadgeCheck size={16} />
			</p>
			<div class="team">
				{#each ['ana', 'bruno', 'ceci'] as name, index (name)}{@render avatar(
						name,
						[30, 120, 300][index]
					)}{/each}
			</div>
			<div class="post">
				<header>
					<span class="avatar square" style:--hue="50">V</span> <strong>{t.office.org}</strong>
					<small>{t.office.by}</small>
				</header>
				<p>{t.office.post}</p>
			</div>
		</div>
		<div class="switcher" aria-hidden="true">
			{#each t.office.switcher as account, index (account)}
				<button
					type="button"
					tabindex="-1"
					class={[asOrg === !!index && 'on']}
					onclick={() => (asOrg = !!index)}
				>
					{#if index}<span class="avatar square" style:--hue="50">V</span>{:else}{@render avatar(
							'ana',
							30
						)}{/if}
					{account}
				</button>
			{/each}
		</div>
	</figure>
</section>

<!-- 9 · A oficina -->
<section class="wrap room" {@attach fromAction(scene)} aria-labelledby="workshop">
	<div class="copy">
		{@render head(Webhook, t.workshop, 'workshop')}
		<h3>{t.workshop.github}</h3>
		<ol class="steps">
			{#each t.workshop.steps as step (step)}<li>{step}</li>{/each}
		</ol>
		<h3>{t.workshop.apps}</h3>
		<ul class="points">
			{#each t.workshop.appPoints as text (text)}<li>{text}</li>{/each}
		</ul>
		<p class="after">{t.workshop.close}</p>
	</div>
	<div class="visual">
		<figure>
			<figcaption class="sr-only">{t.workshop.alt}</figcaption>
			<div aria-hidden="true">
				<pre class="terminal"><Terminal size={14} /> <span>$ git push origin main</span>
<span class="t1">To github.com:{repo}.git</span>
<span class="t2">   4e1b2a0..c90d11a  main -> main</span></pre>
				<div class="wire"></div>
				<div class="post pushed">
					<header>
						<span class="avatar app"><GitCommitHorizontal size={16} /></span>
						<strong>Lanterna</strong> <small>· {t.workshop.push}</small>
					</header>
					{@render github(t.feed.posts.github.replace(/ main$/, ''))}
				</div>
			</div>
		</figure>
		<figure class="app-card">
			<figcaption class="sr-only">{t.workshop.appAlt}</figcaption>
			<div aria-hidden="true">
				<p>
					<span class="avatar app"><Bot size={16} /></span> <strong>{t.workshop.bots[0][0]}</strong>
					<span class="tag">APP</span>
					<BadgeCheck size={16} />
				</p>
				<ul class="bots">
					{#each t.workshop.bots as [name, what] (name)}
						<li><Bot size={14} /> <strong>{name}</strong> <small>{what}</small></li>
					{/each}
				</ul>
			</div>
			<p class="small">{t.workshop.botsNote}</p>
		</figure>
	</div>
</section>

<!-- 10 · A fechadura -->
<section class="wrap lock" {@attach fromAction(scene)} aria-labelledby="lock">
	<div class="center">{@render head(Lock, t.lock, 'lock')}</div>
	<div class="halves">
		<article>
			<h3><Fingerprint size={18} /> {t.lock.security}</h3>
			<ul class="points">
				{#each t.lock.left as text (text)}<li>{@render rich(text)}</li>{/each}
			</ul>
		</article>
		<article>
			<h3><Shield size={18} /> {t.lock.privacy}</h3>
			<ul class="points">
				{#each t.lock.right as text (text)}<li>{@render rich(text)}</li>{/each}
			</ul>
		</article>
	</div>
	<p class="small center">{t.lock.extra}</p>
	<p class="after center">{t.lock.close}</p>
</section>

<!-- 11 · A campainha -->
<section class="wrap room flip" {@attach fromAction(scene)} aria-labelledby="bell">
	<div class="copy">
		{@render head(Bell, t.bell, 'bell')}
		<ul class="points">
			{#each t.bell.details as text (text)}<li>{text}</li>{/each}
		</ul>
		<p>{t.bell.presence}</p>
	</div>
	<figure class="visual">
		<figcaption class="sr-only">{t.bell.alt}</figcaption>
		<table class="matrix" aria-hidden="true">
			<thead>
				<tr>
					<th></th>{#each t.bell.columns as column (column)}<th>{column}</th>{/each}
				</tr>
			</thead>
			<tbody>
				{#each t.bell.rows as row, r (row)}
					<tr>
						<th>{row}</th>
						{#each t.bell.columns as column, c (column)}
							<td>
								<i
									class={['switch', (c === 0 || (r + c) % 2 === 1) && 'on', c > 0 && (r + c) % 2 === 1 && 'late']}
									style:--i={r + c}
								></i>
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</figure>
</section>

<!-- 12 · As janelas -->
<section class="wrap windows" {@attach fromAction(scene)} aria-labelledby="windows">
	<div class="center">{@render head(Palette, t.windows, 'windows')}</div>
	<figure>
		<figcaption class="sr-only">{t.windows.alt}</figcaption>
		<div class="themes" aria-hidden="true">
			{#each ['light', 'dark', 'sepia'] as theme, index (theme)}
				<div class="post themed" data-theme={theme}>
					<header>
						{@render avatar('ceci', 300)} <strong>ceci</strong>
						<small>{t.windows.themes[index]}</small>
					</header>
					<p>{index === 1 ? languages[language][1] : t.hero.demo.comment}</p>
					<footer>
						<span class="votes"><ArrowBigUp size={16} /> 42</span>
						{#if index === 1}<small>{languages[language][0]}</small>{/if}
					</footer>
				</div>
			{/each}
		</div>
	</figure>
</section>

<!-- 13 · A chave -->
<section class="wrap invite" id="convite" {@attach fromAction(scene)} aria-labelledby="invite">
	<p class="kicker"><Ticket size={16} /> {t.nav.how}</p>
	<h2 id="invite">{t.invite.title}</h2>
	<p class="lead">{t.invite.text}</p>
	<div class="paths">
		<div class="path">
			<h3>{t.invite.haveCode[0]}</h3>
			<p>{t.invite.haveCode[1]}</p>
			<a class="button big" href={start}>{t.invite.haveCode[2]}</a>
		</div>
		<div class="path">
			<h3>{t.invite.noCode[0]}</h3>
			<p>{t.invite.noCode[1]}</p>
			<button type="button" class="button big" onclick={copy}>
				{#if copied}<Check size={18} />{:else}<Copy size={18} />{/if}
				{t.invite.noCode[2]}
			</button>
		</div>
	</div>
	<p class="status" role="status">{copied ? t.invite.copied : ''}</p>
	<ol class="timeline">
		{#each t.invite.steps as step, index (step)}
			<li><span>{index + 1}</span> {step}</li>
		{/each}
	</ol>
	<p class="small">{t.invite.hint}</p>
</section>

<!-- 14 · FAQ: uma resposta aberta por vez -->
<section class="wrap narrow" id="perguntas" {@attach fromAction(scene)} aria-labelledby="faq">
	<h2 id="faq" class="center">{t.faq.title}</h2>
	<div class="faq">
		{#each t.faq.items as [ask, answer], index (ask)}
			<details name="faq">
				<summary>
					<h3>{ask}</h3>
					<ChevronDown size={18} />
				</summary>
				<p>
					{answer}
					{#if index === 4}<a class="inline" href="#convite">{t.faq.getCode}</a>.{/if}
				</p>
			</details>
		{/each}
	</div>
</section>

<!-- 15 · A saída -->
<section class="wrap final" {@attach fromAction(scene)} aria-labelledby="final">
	<span class="ghost" aria-hidden="true">Haus</span>
	<h2 id="final">{t.final.title}</h2>
	<p class="lead">{t.final.text}</p>
	<div class="actions">
		{#if visitor.logged}
			<a class="button primary big" href={href('/app')}>{t.nav.openApp}</a>
		{:else}
			<a class="button primary big" href={start}>{t.final.primary} <ArrowRight size={18} /></a>
			<a class="inline" href={href('/app')}>{t.final.secondary}</a>
		{/if}
	</div>
</section>

<footer class="wrap site">
	<p><strong>Hauz.dev</strong> · {t.footer.tagline}</p>
	<nav aria-label="Hauz.dev">
		<a href={href('/legal/terms')}>{legalText.terms.title}</a>
		<a href={href('/legal/privacy')}>{legalText.privacy.title}</a>
		<a href={href('/credits')}>{m.credits()}</a>
		{#each locales as locale (locale)}
			<a
				href={localizeHref('/', { locale })}
				hreflang={locale}
				aria-current={locale === getLocale() ? 'true' : undefined}
			>
				{locale.toUpperCase()}
			</a>
		{/each}
		<a href={href('/app')}>{t.footer.login}</a>
	</nav>
</footer>

{#if !visitor.logged}
	<a class={['button primary sticky', past && 'show']} href={start} tabindex={past ? 0 : -1}>
		{code ? t.hero.invited.primary : t.sticky}
	</a>
{/if}

<style>
	section {
		margin-block: clamp(4.5rem, 11vw, 8rem);
	}
	.pause {
		margin-block: clamp(6.5rem, 16vw, 11rem);
	}
	h2 {
		margin: 0 0 1rem;
		font-size: clamp(1.7rem, 4.2vw, 2.6rem);
		letter-spacing: -0.035em;
		line-height: 1.1;
	}
	h3 {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 1.5rem 0 0.5rem;
		font-size: 1.1rem;
	}
	p {
		margin: 0 0 1rem;
	}
	code {
		font-family: var(--font-code, ui-monospace, monospace);
		font-size: 0.9em;
	}
	.lead {
		color: var(--muted);
		font-size: 1.15rem;
	}
	.small {
		color: var(--muted);
		font-size: 0.93rem;
	}
	.center {
		text-align: center;
	}
	.center .lead {
		max-width: 56ch;
		margin-inline: auto;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.skip-link {
		position: absolute;
		top: 0.5rem;
		left: 0.5rem;
		z-index: 30;
		padding: 0.5rem 1rem;
		border-radius: 99px;
		background: var(--accent);
		color: var(--on-accent);
		translate: 0 -200%;
	}
	.skip-link:focus {
		translate: 0;
	}
	.kicker {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		margin-bottom: 0.75rem;
		padding: 0.25rem 0.7rem;
		border-radius: 99px;
		background: var(--accent-soft);
		color: var(--accent-text);
		font-weight: 700;
		font-size: 0.78rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
		margin-block: 1rem;
	}
	.big {
		padding: 0.85rem 1.6rem;
		font-size: 1rem;
	}
	.inline {
		color: var(--accent-text);
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.after {
		margin-top: 1.5rem;
		font-size: 1.15rem;
		font-weight: 700;
		letter-spacing: -0.015em;
	}
	.big-close {
		font-size: clamp(1.3rem, 3vw, 1.8rem);
	}
	.avatar {
		display: inline-grid;
		flex: none;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: linear-gradient(
			135deg,
			hsl(var(--hue) 70% 60%),
			hsl(calc(var(--hue) + 50) 70% 45%)
		);
		color: #fff;
		font-weight: 700;
		font-size: 0.85rem;
		text-transform: uppercase;
	}
	.avatar.square {
		border-radius: 8px;
	}
	.avatar.app {
		background: var(--accent-soft);
		color: var(--accent-text);
	}

	/* Cartão de postagem, reaproveitado nas seções */
	.post {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		padding: 1rem 1.1rem;
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: var(--surface);
		color: var(--text);
		text-align: left;
	}
	.post header,
	.post footer {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.post footer {
		justify-content: space-between;
		color: var(--muted);
	}
	.post small {
		color: var(--muted);
	}
	.post p {
		margin: 0;
	}
	.repo {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		margin: 0;
		font-weight: 600;
	}
	.bar {
		position: relative;
		display: flex;
		justify-content: space-between;
		margin-top: 0.4rem;
		padding: 0.45rem 0.7rem;
		border-radius: var(--radius-md);
		background: var(--bg);
		overflow: hidden;
		font-size: 0.92rem;
	}
	.bar::before {
		content: '';
		position: absolute;
		inset: 0 auto 0 0;
		width: var(--w);
		background: var(--accent-soft);
	}
	.bar.win::before {
		background: color-mix(in srgb, var(--accent) 35%, transparent);
	}
	.bar > * {
		position: relative;
	}
	.switch {
		display: inline-block;
		width: 2.1rem;
		height: 1.2rem;
		border-radius: 99px;
		background: var(--line-strong);
		position: relative;
		transition: background 0.3s;
	}
	.switch::after {
		content: '';
		position: absolute;
		top: 0.15rem;
		left: 0.15rem;
		width: 0.9rem;
		height: 0.9rem;
		border-radius: 50%;
		background: #fff;
		transition: translate 0.3s;
	}
	.switch.on {
		background: var(--accent);
	}
	.switch.on::after {
		translate: 0.9rem;
	}

	/* 1 · Hero */
	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		gap: clamp(2rem, 5vw, 4rem);
		align-items: center;
		margin-top: 0;
		padding-top: clamp(3rem, 10vh, 6rem);
	}
	.eyebrow {
		margin-bottom: 1rem;
		color: var(--accent-text);
		font-family: var(--font-code, ui-monospace, monospace);
		font-size: 0.88rem;
	}
	h1 {
		margin: 0 0 1.25rem;
		font-size: clamp(2.6rem, 7vw, 4.8rem);
		letter-spacing: -0.045em;
		line-height: 1;
	}
	.demo {
		margin: 0;
	}
	.demo .post {
		box-shadow: var(--shadow);
		border-color: var(--line-strong);
	}
	.commits {
		margin: 0;
		padding: 0.6rem 0.8rem;
		border-radius: var(--radius-md);
		background: var(--bg);
		color: var(--muted);
		font-size: 0.85rem;
		list-style: none;
	}
	.comment {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		color: var(--muted);
	}
	.votes {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		font-weight: 700;
	}
	.thanks {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.25rem 0.7rem;
		border-radius: 99px;
		background: var(--accent-soft);
		color: var(--accent-text);
		font-size: 0.85rem;
	}

	/* 2 · A placa */
	.sign {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
	}
	.word {
		margin: 0 0 1.5rem;
		font-size: clamp(3.5rem, 14vw, 8rem);
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 1;
	}
	.word .s {
		display: none;
	}
	.word .z,
	.word .dev {
		color: var(--accent);
	}
	.word .dev {
		color: var(--accent-text);
	}
	.line {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 1.3rem;
	}
	.pronounce {
		position: relative;
	}
	.icon {
		display: inline-grid;
		place-items: center;
		padding: 0.3rem;
		border-radius: 50%;
		color: var(--muted);
	}
	.icon:hover {
		background: var(--hover);
	}
	.tip {
		position: absolute;
		top: calc(100% + 0.4rem);
		left: 50%;
		z-index: 2;
		width: max-content;
		max-width: 18rem;
		padding: 0.5rem 0.8rem;
		border: 1px solid var(--line);
		border-radius: var(--radius-md);
		background: var(--surface);
		box-shadow: var(--shadow);
		font-size: 0.9rem;
		translate: -50%;
	}
	.sign .lead {
		max-width: 56ch;
	}
	.close {
		font-size: 1.3rem;
		font-weight: 600;
	}

	/* Cômodos alternados */
	.room {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(2rem, 5vw, 5rem);
		align-items: start;
	}
	.room.flip .copy {
		order: 2;
	}
	.visual {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		margin: 0;
		position: sticky;
		top: 6rem;
	}
	.visual figure {
		margin: 0;
	}
	.points {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin: 1rem 0;
		padding: 0;
		list-style: none;
		color: var(--muted);
	}
	.points li {
		padding-left: 1.3rem;
		position: relative;
	}
	.points li::before {
		content: '';
		position: absolute;
		left: 0.2rem;
		top: 0.6em;
		width: 0.45rem;
		height: 0.45rem;
		border-radius: 50%;
		background: var(--accent);
	}
	.points strong {
		color: var(--text);
	}

	/* 3 · Feed */
	.feed {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.tabs {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.tabs button,
	.switcher button {
		padding: 0.4rem 0.9rem;
		border-radius: 99px;
		color: var(--muted);
		font-weight: 600;
	}
	.tabs button.on,
	.switcher button.on {
		background: var(--accent-soft);
		color: var(--accent-text);
	}
	.sort {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		margin-left: auto;
		color: var(--muted);
		font-size: 0.85rem;
	}
	.actions-strip {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.actions-strip li {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		padding: 0.3rem 0.65rem;
		border: 1px solid var(--line);
		border-radius: 99px;
		color: var(--muted);
		font-size: 0.82rem;
	}

	/* 4 · Comunidades */
	.uses {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.6rem;
		margin: 1.25rem 0;
		padding: 0;
		list-style: none;
	}
	.uses button {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		width: 100%;
		height: 100%;
		padding: 0.9rem;
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: var(--surface);
		color: var(--muted);
		font-size: 0.9rem;
		text-align: left;
		transition: border-color 0.2s;
	}
	.uses button.on {
		border-color: var(--accent);
	}
	.uses strong {
		color: var(--text);
	}
	.community {
		display: grid;
		grid-template-columns: 11rem minmax(0, 1fr);
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: var(--surface);
		overflow: hidden;
		font-size: 0.9rem;
	}
	.channels {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		padding: 0.9rem;
		background: var(--bg);
		color: var(--muted);
	}
	.channels .name {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.3rem;
		margin-bottom: 0.4rem;
		color: var(--text);
		font-weight: 700;
	}
	.channels .name small {
		width: 100%;
		color: var(--accent-text);
		font-size: 0.72rem;
		font-weight: 600;
	}
	.cat {
		margin-top: 0.5rem;
		color: var(--faint);
		font-size: 0.7rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.channels span {
		padding: 0.15rem 0.4rem;
		border-radius: var(--radius-sm);
	}
	.channels span.on {
		background: var(--accent-soft);
		color: var(--accent-text);
	}
	.thread {
		padding: 0.9rem;
	}
	.channel-title {
		font-weight: 700;
	}
	.msg {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}
	.msg header {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}
	.msg .who {
		display: flex;
		flex-direction: column;
		min-width: 0;
		line-height: 1.3;
	}
	.msg small {
		color: var(--muted);
		font-size: 0.8rem;
	}
	.msg p {
		margin: 0;
	}
	.msg footer {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem 1.1rem;
		color: var(--muted);
		font-size: 0.85rem;
	}
	.msg footer span {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		font-family: var(--font-code);
	}
	.msg footer span:first-child {
		color: var(--faint);
	}
	.msg footer b {
		color: var(--text);
	}
	.fold {
		display: flex;
		color: var(--faint);
	}
	.replies {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		padding: 0.5rem 0 0.25rem 0.9rem;
		border-left: 2px solid var(--line);
	}
	.members-title {
		margin: 1rem 0 0.4rem;
		color: var(--faint);
		font-size: 0.72rem;
		text-transform: uppercase;
	}
	.members {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.4rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.members li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		position: relative;
	}
	.members small {
		color: var(--muted);
		font-size: 0.75rem;
	}
	.members .avatar {
		width: 1.6rem;
		height: 1.6rem;
	}
	.presence {
		position: absolute;
		left: 1.1rem;
		top: 1.05rem;
		width: 0.6rem;
		height: 0.6rem;
		border: 2px solid var(--surface);
		border-radius: 50%;
	}
	.p0 {
		background: var(--success);
	}
	.p1 {
		background: var(--danger);
	}
	.p2 {
		background: #e0a526;
	}
	.p3 {
		background: var(--faint);
	}

	/* 5 · A mesa */
	.columns,
	.halves,
	.wall-grid,
	.frames-block {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(1.5rem, 4vw, 3rem);
		margin-top: 2rem;
	}
	.open {
		font-style: italic;
		color: var(--muted);
	}
	.card {
		margin: 0;
		padding: 1.1rem;
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: var(--surface);
	}
	.event p {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		margin-bottom: 0.5rem;
	}

	/* 6 · A parede */
	.wall {
		padding-block: clamp(3rem, 8vw, 6rem);
		background: color-mix(in srgb, var(--accent) 6%, transparent);
		border-block: 1px solid var(--line);
	}
	.frames {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.frames li {
		padding: 1rem 1.2rem;
		border: 6px solid var(--surface);
		outline: 1px solid var(--line-strong);
		border-radius: 4px;
		background: var(--bg);
		box-shadow: var(--shadow);
		rotate: calc((var(--i) - 1) * 2deg + 1deg);
		transition: rotate 0.25s;
	}
	.frames li:hover {
		rotate: 0deg;
	}
	.frames blockquote {
		margin: 0;
		font-style: italic;
	}
	.frames small {
		display: block;
		margin-top: 0.4rem;
		color: var(--muted);
		opacity: 0;
		transition: opacity 0.2s;
	}
	.frames li:hover small {
		opacity: 1;
	}
	.shelf {
		margin: 0;
	}
	.shelf div {
		display: grid;
		grid-template-columns: repeat(10, 1fr);
		gap: 0.35rem;
		margin-bottom: 0.6rem;
	}
	.shelf i {
		aspect-ratio: 1;
		border-radius: 6px;
		background: var(--line);
	}
	.shelf i.lit {
		background: linear-gradient(135deg, var(--accent), color-mix(in srgb, var(--accent) 50%, #fc6));
	}
	.profile {
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: var(--surface);
		overflow: hidden;
		padding: 0 1rem 1rem;
	}
	.profile .cover,
	.org .cover {
		height: 4rem;
		margin-inline: -1rem;
		background: linear-gradient(120deg, hsl(30 80% 60%), hsl(300 60% 55%));
	}
	.profile .avatar {
		width: 3rem;
		height: 3rem;
		margin-top: -1.5rem;
		border: 3px solid var(--surface);
	}
	.profile p {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		margin: 0.4rem 0 0;
	}

	/* 7 · A portaria */
	.questions details,
	.faq details {
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: var(--surface);
		margin-bottom: 0.5rem;
	}
	.questions summary,
	.faq summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.8rem 1rem;
		cursor: pointer;
		list-style: none;
		font-weight: 600;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary :global(svg) {
		flex: none;
		color: var(--muted);
		transition: rotate 0.2s;
	}
	details[open] summary :global(svg) {
		rotate: 180deg;
	}
	details > p {
		margin: 0;
		padding: 0 1rem 1rem;
		color: var(--muted);
	}
	.hold {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		margin: 0 1rem 1rem;
		padding: 0.5rem 1rem;
		border: 1px solid var(--danger);
		border-radius: 99px;
		background: linear-gradient(90deg, var(--danger-soft) calc(var(--held) * 100%), transparent 0);
		color: var(--danger);
		font-weight: 600;
		user-select: none;
	}
	.roles {
		display: grid;
		grid-template-columns: 10rem minmax(0, 1fr);
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: var(--surface);
		overflow: hidden;
		font-size: 0.9rem;
	}
	.roles ul {
		margin: 0;
		padding: 0.7rem;
		background: var(--bg);
		list-style: none;
	}
	.roles li {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.4rem 0.5rem;
		border-radius: var(--radius-sm);
	}
	.roles li.on {
		background: var(--accent-soft);
	}
	.roles li i {
		width: 0.7rem;
		height: 0.7rem;
		border-radius: 50%;
		background: hsl(var(--hue) 70% 55%);
	}
	.perms {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		padding: 0.9rem;
	}
	.perms b {
		margin-top: 0.4rem;
		color: var(--faint);
		font-size: 0.72rem;
		text-transform: uppercase;
	}
	.perm {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}
	.unsaved {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		margin-top: 0.6rem;
		padding: 0.5rem 0.7rem;
		border-radius: var(--radius-md);
		background: var(--bg);
		font-size: 0.85rem;
		opacity: 0;
		transition: opacity 0.3s;
	}
	.unsaved.show {
		opacity: 1;
	}

	/* 8 · O escritório */
	.org {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 0 1rem 1rem;
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: var(--surface);
		overflow: hidden;
	}
	.org .cover {
		background: linear-gradient(120deg, hsl(50 80% 55%), hsl(20 80% 50%));
	}
	.org-name {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0;
	}
	.team {
		display: flex;
	}
	.team .avatar + .avatar {
		margin-left: -0.5rem;
		border: 2px solid var(--surface);
	}
	.org .post {
		background: var(--bg);
	}
	.switcher {
		display: flex;
		gap: 0.4rem;
	}
	.switcher button {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
	}
	.switcher .avatar {
		width: 1.4rem;
		height: 1.4rem;
		font-size: 0.7rem;
	}

	/* 9 · A oficina */
	.steps {
		padding-left: 1.3rem;
		color: var(--muted);
	}
	.steps li {
		margin-bottom: 0.5rem;
	}
	.terminal {
		margin: 0;
		padding: 1rem;
		border-radius: var(--radius-lg);
		background: #0d1117;
		color: #c9d1d9;
		font-family: var(--font-code, ui-monospace, monospace);
		font-size: 0.82rem;
		white-space: pre-wrap;
	}
	.wire {
		width: 2px;
		height: 1.5rem;
		margin: 0 auto;
		background: var(--accent);
	}
	.app-card p {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.tag {
		padding: 0.05rem 0.4rem;
		border-radius: 4px;
		background: var(--accent);
		color: var(--on-accent);
		font-size: 0.68rem;
		font-weight: 800;
	}
	.bots {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem;
		margin: 0.5rem 0;
		padding: 0;
		list-style: none;
		font-size: 0.88rem;
	}
	.bots li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.3rem;
		padding: 0.6rem;
		border: 1px solid var(--line);
		border-radius: var(--radius-md);
	}
	.bots small {
		width: 100%;
		color: var(--muted);
	}

	/* 10 · A fechadura */
	.halves article {
		padding: 1.25rem;
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: var(--surface);
	}
	.halves h3 {
		margin-top: 0;
	}
	.lock .small {
		margin-top: 1.5rem;
	}

	/* 11 · A campainha */
	.matrix {
		width: 100%;
		border-collapse: collapse;
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: var(--surface);
		font-size: 0.9rem;
	}
	.matrix th,
	.matrix td {
		padding: 0.6rem 0.8rem;
		border-bottom: 1px solid var(--line);
		text-align: center;
	}
	.matrix tbody th {
		text-align: left;
		font-weight: 500;
	}
	.matrix thead th {
		color: var(--muted);
		font-size: 0.8rem;
	}

	/* 12 · As janelas */
	.themes {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1rem;
		margin-top: 2rem;
	}
	.themed {
		background: var(--bg);
		color: var(--text);
		border-color: var(--line-strong);
	}
	.themed:nth-child(2) {
		scale: 1.05;
		box-shadow: var(--shadow);
	}

	/* 13 · A chave */
	.invite {
		max-width: 52rem;
		text-align: center;
		padding: clamp(1.5rem, 5vw, 3rem);
		border: 1px solid color-mix(in srgb, var(--accent) 45%, var(--line));
		border-radius: 28px;
		background:
			radial-gradient(30rem 16rem at 100% 0, var(--accent-soft), transparent), var(--surface);
	}
	.paths {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
		margin-block: 2rem 0.5rem;
		text-align: left;
	}
	.path {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding: 1.4rem;
		border: 1px solid var(--line);
		border-radius: 20px;
		background: var(--bg);
	}
	.path h3 {
		margin: 0 0 0.5rem;
	}
	.path p {
		color: var(--muted);
	}
	.path .button {
		margin-top: auto;
	}
	.status {
		min-height: 1.5rem;
		color: var(--success);
	}
	.timeline {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem 1.5rem;
		margin: 0 0 1rem;
		padding: 0;
		list-style: none;
	}
	.timeline li {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.timeline span {
		display: grid;
		place-items: center;
		width: 1.6rem;
		height: 1.6rem;
		border-radius: 50%;
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 800;
		font-size: 0.85rem;
	}

	/* 14 · FAQ */
	.narrow {
		max-width: 46rem;
	}
	.faq {
		margin-top: 2rem;
	}
	.faq summary h3 {
		margin: 0;
		font-size: 1.02rem;
	}

	/* 15 · A saída */
	.final {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		overflow: hidden;
		padding: clamp(2.5rem, 8vw, 5rem) 1.5rem;
		border: 1px solid color-mix(in srgb, var(--accent) 35%, var(--line));
		border-radius: 32px;
		background:
			radial-gradient(
				36rem 18rem at 50% 0,
				color-mix(in srgb, var(--accent) 25%, transparent),
				transparent
			),
			var(--surface);
		text-align: center;
	}
	.final h2 {
		font-size: clamp(2rem, 6vw, 3.4rem);
	}
	.final .actions {
		justify-content: center;
	}
	.ghost {
		position: absolute;
		inset: auto 0 -0.2em;
		font-family: Georgia, 'Times New Roman', serif;
		font-size: clamp(8rem, 30vw, 22rem);
		line-height: 1;
		opacity: 0.05;
		pointer-events: none;
		user-select: none;
	}
	.final > :not(.ghost) {
		position: relative;
	}
	.site {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.5rem 2rem;
		padding-block: 2rem 5rem;
		border-top: 1px solid var(--line);
		color: var(--muted);
	}
	.site nav {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
	}
	.site a:hover,
	.site a[aria-current] {
		color: var(--text);
	}
	.sticky {
		display: none;
	}

	/* Movimento: uma vez, quando a seção entra na tela. Sem preferência, nada se mexe. */
	@media (prefers-reduced-motion: no-preference) {
		section:not(.hero) {
			transition:
				opacity 0.6s var(--ease-out, ease),
				translate 0.6s var(--ease-out, ease);
		}
		section:not(.hero, :global(.seen)) {
			opacity: 0;
			translate: 0 2rem;
		}
		.hero-copy > * {
			animation: rise 0.6s both;
		}
		.hero-copy > :nth-child(2) {
			animation-delay: 0.15s;
		}
		.hero-copy > :nth-child(3) {
			animation-delay: 0.3s;
		}
		.hero-copy > :nth-child(n + 4) {
			animation-delay: 0.45s;
		}
		.demo {
			animation: rise 0.7s 0.4s both;
		}
		.d1 {
			animation: pop 0.3s 1s both;
		}
		.d2 {
			animation: pop 0.4s 1.8s both;
		}
		.d3 {
			animation: pulse 0.4s 2.3s both;
		}
		.d4 {
			animation: pop 0.4s 2.8s both;
		}
		/* Haus → Hauz.dev */
		:global(.seen) .word .hau {
			animation: serif 1.6s step-end both;
		}
		:global(.seen) .word .s {
			display: inline-block;
			animation: drop 0.6s 1s both;
		}
		:global(.seen) .word .z {
			display: inline-block;
			animation: enter 0.5s 1.5s both;
		}
		:global(.seen) .word .dev {
			display: inline-block;
			animation: slide 0.6s 1.9s both;
		}
		:global(.seen) .s1 {
			animation: rise 0.5s 2.6s both;
		}
		:global(.seen) .s2 {
			animation: rise 0.5s 3s both;
		}
		:global(.seen) .s3 {
			animation: rise 0.5s 3.4s both;
		}
		:global(.seen) .cat,
		:global(.seen) .channels span {
			animation: pop 0.3s calc(0.3s + var(--i) * 0.3s) both;
		}
		:global(.seen) .r1 {
			animation: pop 0.4s 1.4s both;
		}
		:global(.seen) .r2 {
			animation: pop 0.4s 1.9s both;
		}
		:global(.seen) .grow::before {
			animation: grow 1.2s 0.4s both;
		}
		:global(.seen) .frames li {
			animation: hang 0.5s calc(0.3s + var(--i) * 0.35s) both;
		}
		:global(.seen) .shelf i.lit {
			animation: pop 0.3s calc(0.4s + var(--i) * 0.1s) both;
		}
		:global(.seen) .t1 {
			animation: pop 0.2s 0.8s both;
		}
		:global(.seen) .t2 {
			animation: pop 0.2s 1.1s both;
		}
		:global(.seen) .wire {
			animation: wire 0.4s 1.4s both;
		}
		:global(.seen) .pushed {
			animation: pop 0.4s 1.8s both;
		}
		:global(.seen) .switch.late {
			animation: flip 0.3s calc(0.6s + var(--i) * 0.25s) both;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			translate: 0 1rem;
		}
	}
	@keyframes pop {
		from {
			opacity: 0;
			scale: 0.96;
		}
	}
	@keyframes pulse {
		50% {
			scale: 1.2;
			color: var(--accent);
		}
	}
	@keyframes serif {
		from {
			font-family: Georgia, 'Times New Roman', serif;
			font-weight: 400;
		}
	}
	@keyframes drop {
		from {
			font-family: Georgia, 'Times New Roman', serif;
			font-weight: 400;
		}
		to {
			opacity: 0;
			translate: 0 0.6em;
			rotate: 20deg;
			width: 0;
		}
	}
	@keyframes enter {
		from {
			opacity: 0;
			translate: 0 -0.5em;
		}
	}
	@keyframes slide {
		from {
			opacity: 0;
			translate: 1em;
		}
	}
	@keyframes grow {
		from {
			width: 0;
		}
	}
	@keyframes hang {
		from {
			opacity: 0;
			translate: 0 -1rem;
			rotate: 0deg;
		}
	}
	@keyframes wire {
		from {
			scale: 1 0;
		}
	}
	@keyframes flip {
		from {
			background: var(--line-strong);
		}
	}

	@media (max-width: 800px) {
		.hero,
		.room,
		.columns,
		.halves,
		.wall-grid,
		.frames-block,
		.paths {
			grid-template-columns: minmax(0, 1fr);
		}
		.room.flip .copy {
			order: 0;
		}
		.visual {
			position: static;
		}
		.community,
		.roles {
			grid-template-columns: minmax(0, 1fr);
		}
		.frames {
			flex-direction: row;
			overflow-x: auto;
			scroll-snap-type: x mandatory;
			padding: 0.5rem;
		}
		.frames li {
			flex: 0 0 80%;
			scroll-snap-align: center;
		}
		.themes {
			grid-template-columns: minmax(0, 1fr);
		}
		.themed:nth-child(2) {
			scale: 1;
		}
		.sticky {
			display: inline-flex;
			position: fixed;
			inset: auto 1rem 1rem;
			z-index: 20;
			padding-block: 0.85rem;
			box-shadow: var(--shadow);
			translate: 0 200%;
			transition: translate 0.3s;
		}
		.sticky.show {
			translate: 0;
		}
	}
</style>
