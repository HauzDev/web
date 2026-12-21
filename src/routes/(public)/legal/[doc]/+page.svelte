<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { href } from '#lib/nav.ts';
	import { docs, legal } from '#lib/legal/index.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const content = legal();
	const doc = $derived(content[data.doc]);
</script>

<Seo
	title="{doc.title} · Hauz.dev"
	description={doc.summary}
	path="/legal/{data.doc}"
	type="article"
	crumbs={[{ name: doc.title, path: `/legal/${data.doc}` }]}
/>

<article class="wrap">
	<nav aria-label={content[data.doc].title}>
		{#each docs as slug (slug)}
			<a href={href(`/legal/${slug}`)} aria-current={slug === data.doc ? 'page' : undefined}>
				{content[slug].title}
			</a>
		{/each}
	</nav>

	<h1>{doc.title}</h1>
	<p class="updated">{content.updated}</p>
	<p class="lead">{doc.summary}</p>

	{#each doc.sections as section, index (section.title)}
		<section>
			<h2>{index + 1}. {section.title}</h2>
			{#each section.text ?? [] as paragraph (paragraph)}
				<p>{paragraph}</p>
			{/each}
			{#if section.list}
				<ul>
					{#each section.list as item (item)}
						<li>{item}</li>
					{/each}
				</ul>
			{/if}
		</section>
	{/each}
</article>

<style>
	article {
		max-width: 46rem;
		padding-block: 3rem 5rem;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 2rem;
	}
	nav a {
		padding: 0.35rem 0.75rem;
		border-radius: 8px;
		color: var(--muted);
	}
	nav a:hover {
		background: var(--hover);
		color: var(--text);
	}
	nav a[aria-current] {
		background: var(--accent-soft);
		color: var(--accent-text);
	}
	h1 {
		margin: 0;
		font-size: clamp(2rem, 5vw, 2.8rem);
		letter-spacing: -0.03em;
		line-height: 1.1;
	}
	.updated {
		color: var(--faint);
		font-size: 0.9rem;
	}
	.lead {
		color: var(--muted);
		font-size: 1.15rem;
	}
	section {
		margin-top: 2.5rem;
	}
	h2 {
		font-size: 1.2rem;
	}
	li {
		margin-bottom: 0.5rem;
	}
	li::marker {
		color: var(--accent);
	}
</style>
