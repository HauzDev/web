<script lang="ts">
	import { asset } from '$app/paths';
	import { landing } from '#lib/landing/index.ts';
	import { docs, legal } from '#lib/legal/index.ts';
	import { href } from '#lib/nav.ts';

	const t = landing();
	const content = legal();
</script>

<footer>
	<div>
		<a class="brand" href={href('/')}><img src={asset('logo.svg')} alt="" />Hauz.dev</a>
		<p>{t.footer.tagline}</p>
	</div>
	<nav aria-label="Hauz.dev">
		<a href={href('/')}>{t.footer.home}</a>
		<a href="{href('/')}#nome">{t.footer.features}</a>
		{#each docs as slug (slug)}
			<a href={href(`/legal/${slug}`)}>{content[slug].title}</a>
		{/each}
	</nav>
</footer>

<style>
	footer {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 1rem 2rem;
		width: 100%;
		max-width: 46rem;
		/* Cobre o respiro do fim da rolagem: o rodapé só aparece rolando. */
		margin: 3rem auto 20px;
		padding-bottom: 0.5rem;
		padding-top: 2rem;
		border-top: 1px solid var(--line);
		color: var(--muted);
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		color: var(--text);
		font-weight: 700;
	}
	img {
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 6px;
	}
	p {
		margin: 0.35rem 0 0;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1.25rem;
	}
	a:hover {
		color: var(--text);
	}
</style>
