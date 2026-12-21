<script lang="ts">
	import '../../app.css';
	import type { Snippet } from 'svelte';
	import { asset } from '$app/paths';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';

	/** Tela das páginas abertas pelos links enviados por e-mail. */
	let { title, children }: { title: string; children: Snippet } = $props();
</script>

<svelte:head>
	<title>{title} · Hauz</title>
	<!-- O token está no endereço: não vai para outros sites. -->
	<meta name="referrer" content="no-referrer" />
</svelte:head>

<main>
	<div class="card stack">
		<span class="brand"><img src={asset('logo.svg')} alt="" />Hauz</span>
		<h1>{title}</h1>
		{@render children()}
		<a href={href('/app')}>{m.back()}</a>
	</div>
</main>

<style>
	main {
		min-height: 100dvh;
		display: grid;
		place-items: center;
		padding: 1.25rem;
	}
	.card {
		width: min(23rem, 100%);
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		font-weight: 700;
	}
	.brand img {
		width: 2rem;
		height: 2rem;
		border-radius: 8px;
	}
	h1 {
		margin: 0;
		font-size: 1.5rem;
	}
	a {
		color: var(--accent-text);
	}
</style>
