<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Award from '@lucide/svelte/icons/award';
	import Bell from '@lucide/svelte/icons/bell';
	import Building2 from '@lucide/svelte/icons/building-2';
	import Calendar from '@lucide/svelte/icons/calendar';
	import CircleUser from '@lucide/svelte/icons/circle-user';
	import KeyRound from '@lucide/svelte/icons/key-round';
	import Shield from '@lucide/svelte/icons/shield';
	import SquarePen from '@lucide/svelte/icons/square-pen';
	import Users from '@lucide/svelte/icons/users';
	import Webhook from '@lucide/svelte/icons/webhook';
	import { href } from '#lib/nav.ts';
	import { features, slugs } from '#lib/features/index.ts';
	import type { Slug } from '#lib/features/types.ts';
	import { landing } from '#lib/landing/index.ts';
	import { m } from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const content = features();
	const t = landing();
	const feature = $derived(content[data.slug]);

	const icons: Record<Slug, typeof Award> = {
		communities: Users,
		posts: SquarePen,
		events: Calendar,
		acknowledgments: Award,
		profile: CircleUser,
		organizations: Building2,
		moderation: Shield,
		security: KeyRound,
		notifications: Bell,
		github: Webhook
	};
	const Icon = $derived(icons[data.slug]);
</script>

<Seo
	title="{feature.name} · Hauz.dev"
	description={feature.summary}
	path="/features/{data.slug}"
	type="article"
	crumbs={[{ name: feature.name, path: `/features/${data.slug}` }]}
/>

<div class="wrap columns">
	<article>
		<header>
			<span class="tile"><Icon size={26} /></span>
			<h1>{feature.name}</h1>
			<p class="lead">{feature.summary}</p>
		</header>

		{#each feature.sections as section (section.title)}
			<section>
				<h2>{section.title}</h2>
				{#if 'text' in section}
					<p>{section.text}</p>
				{:else if 'steps' in section}
					<ol>
						{#each section.steps as step (step)}
							<li>{step}</li>
						{/each}
					</ol>
				{:else}
					<dl>
						{#each section.terms as [term, meaning] (term)}
							<div>
								<dt>{term}</dt>
								<dd>{meaning}</dd>
							</div>
						{/each}
					</dl>
				{/if}
			</section>
		{/each}

		<aside class="cta">
			<h2>{t.final.title}</h2>
			<a class="button primary big" href="{href('/')}#convite">
				{t.final.primary}
				<ArrowRight size={18} />
			</a>
		</aside>
	</article>

	<nav aria-label={m.landing_features()}>
		<strong>{m.landing_features()}</strong>
		{#each slugs as slug (slug)}
			{const Item = $derived(icons[slug])}
			<a href={href(`/features/${slug}`)} aria-current={slug === data.slug ? 'page' : undefined}>
				<Item size={16} />
				{content[slug].name}
			</a>
		{/each}
	</nav>
</div>

<style>
	.columns {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 16rem;
		gap: 4rem;
		align-items: start;
		padding-block: 3.5rem 6rem;
	}
	header {
		margin-bottom: 2.5rem;
		padding-bottom: 2rem;
		border-bottom: 1px solid var(--line);
	}
	.tile {
		display: grid;
		place-items: center;
		width: 3.2rem;
		height: 3.2rem;
		margin-bottom: 1.25rem;
		border-radius: 16px;
		background: linear-gradient(
			135deg,
			var(--accent),
			color-mix(in srgb, var(--accent) 60%, var(--text))
		);
		box-shadow: 0 8px 24px color-mix(in srgb, var(--accent) 35%, transparent);
		color: var(--on-accent);
	}
	h1 {
		margin: 0;
		font-size: clamp(2.2rem, 6vw, 3.4rem);
		letter-spacing: -0.04em;
		line-height: 1.05;
	}
	.lead {
		margin: 1rem 0 0;
		color: var(--muted);
		font-size: 1.2rem;
	}
	section {
		margin-bottom: 1rem;
		padding: 1.5rem 1.6rem;
		border: 1px solid var(--line);
		border-radius: 20px;
		background: var(--surface);
	}
	h2 {
		margin: 0 0 0.75rem;
		font-size: 1.2rem;
		letter-spacing: -0.02em;
	}
	section p {
		margin: 0;
		color: var(--muted);
	}
	ol {
		margin: 0;
		padding-left: 1.3rem;
		color: var(--muted);
	}
	li {
		margin-bottom: 0.5rem;
		padding-left: 0.25rem;
	}
	li::marker {
		color: var(--accent);
		font-weight: 800;
	}
	dl {
		margin: 0;
	}
	dl div {
		display: grid;
		grid-template-columns: 12rem minmax(0, 1fr);
		gap: 1rem;
		padding-block: 0.75rem;
		border-top: 1px solid var(--line);
	}
	dl div:first-child {
		padding-top: 0;
		border-top: 0;
	}
	dl div:last-child {
		padding-bottom: 0;
	}
	dt {
		font-weight: 600;
	}
	dd {
		margin: 0;
		color: var(--muted);
	}
	.cta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 2.5rem;
		padding: 1.75rem;
		border: 1px solid color-mix(in srgb, var(--accent) 40%, var(--line));
		border-radius: 24px;
		background:
			radial-gradient(24rem 12rem at 100% 0, var(--accent-soft), transparent), var(--surface);
	}
	.cta h2 {
		margin: 0;
		font-size: 1.4rem;
	}
	.big {
		padding: 0.8rem 1.5rem;
		border-radius: 99px;
		font-weight: 600;
		box-shadow: 0 8px 24px color-mix(in srgb, var(--accent) 35%, transparent);
	}
	nav {
		position: sticky;
		top: 5.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		padding: 0.75rem;
		border: 1px solid var(--line);
		border-radius: 20px;
		background: var(--surface);
	}
	nav strong {
		padding: 0.25rem 0.6rem 0.5rem;
		color: var(--faint);
		font-size: 0.75rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	nav a {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.45rem 0.6rem;
		border-radius: 10px;
		color: var(--muted);
		transition: background 0.15s;
	}
	nav a:hover {
		background: var(--hover);
		color: var(--text);
	}
	nav a[aria-current] {
		background: var(--accent-soft);
		color: var(--accent-text);
		font-weight: 600;
	}
	@media (max-width: 800px) {
		.columns,
		dl div {
			grid-template-columns: minmax(0, 1fr);
		}
		.columns {
			gap: 2.5rem;
		}
		dl div {
			gap: 0.2rem;
		}
		nav {
			position: static;
		}
	}
</style>
