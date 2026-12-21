<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import '../../app.css';
	import { landing } from '#lib/landing/index.ts';
	import { checkVisitor, visitor } from '#lib/landing/visitor.svelte.ts';
	import { href } from '#lib/nav.ts';
	import { paintAppearance, publicAppearance, savedAppearance } from '#lib/themes.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	const t = landing();

	// Quem rolou a página sem clicar em nada ainda não tem convite: o destaque passa a oferecê-lo.
	let scrolled = $state(false);
	let clicked = $state(false);
	const want = $derived(scrolled && !clicked);

	onMount(() => {
		void checkVisitor();
		// Vindo do app por navegação no navegador; ao voltar, o tema da conta retorna.
		paintAppearance(publicAppearance);
		return () => paintAppearance(savedAppearance());
	});
</script>

<svelte:window onscroll={() => (scrolled = window.scrollY > 200)} />

<div
	class="landing"
	onclickcapture={(event) => {
		if ((event.target as Element).closest('a, button, summary')) clicked = true;
	}}
>
	<a class="skip-link" href="#content">{m.skip_to_content()}</a>
	<header>
		<div class="wrap bar">
			<a class="brand" href={href('/')}>
				<img class="logo" src={asset('logo.svg')} alt="" />Hauz.dev
			</a>
			<nav aria-label={t.nav.label}>
				<a href="{href('/')}#nome">{t.nav.features}</a>
				<a href="{href('/')}#convite">{t.nav.how}</a>
				<a href="{href('/')}#perguntas">{t.nav.faq}</a>
			</nav>
			<div class="buttons">
				{#if visitor.logged}
					<a class="button primary" href={href('/app')}>{t.nav.openApp}</a>
				{:else}
					<a class="button" href={href('/app')}>{t.nav.login}</a>
					<a
						class="button primary"
						href={want ? `${href('/')}#convite` : `${href('/app')}?register`}
					>
						{want ? t.nav.wantInvite : t.nav.haveInvite}
					</a>
				{/if}
			</div>
		</div>
	</header>

	<main id="content" tabindex="-1">{@render children()}</main>
</div>

<style>
	:global(html) {
		scroll-behavior: smooth;
		scroll-padding-top: 5rem;
	}
	@media (prefers-reduced-motion: reduce) {
		:global(html) {
			scroll-behavior: auto;
		}
	}
	.landing {
		min-height: 100dvh;
		overflow-x: clip;
		background:
			radial-gradient(
				60rem 32rem at 50% -8rem,
				color-mix(in srgb, var(--accent) 15%, transparent),
				transparent 70%
			),
			var(--panel-main);
	}
	/* O CSS continua carregado ao entrar no app, que tem seus próprios .wrap. */
	:global(:where(.landing) .wrap) {
		width: min(68rem, 100% - 2.5rem);
		margin-inline: auto;
	}
	header {
		position: sticky;
		top: 0;
		z-index: 10;
		background: color-mix(in srgb, var(--bg) 90%, transparent);
		backdrop-filter: blur(10px);
		border-bottom: 1px solid var(--line);
	}
	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding-block: 0.8rem;
	}
	nav {
		display: flex;
		gap: 1.5rem;
		color: var(--muted);
	}
	nav a:hover {
		color: var(--text);
	}
	.buttons {
		display: flex;
		gap: 0.5rem;
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		font-weight: 700;
		font-size: 1.1rem;
	}
	.logo {
		width: 1.9rem;
		height: 1.9rem;
		border-radius: 8px;
	}
	:global(.button) {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		padding: 0.5rem 1.1rem;
		border: 1px solid var(--line-strong);
		border-radius: 99px;
		font-weight: 600;
		font-size: 0.93rem;
		text-align: center;
	}
	:global(.button:hover) {
		background: var(--hover);
	}
	@media (max-width: 760px) {
		nav {
			display: none;
		}
	}
	@media (max-width: 430px) {
		.brand {
			font-size: 0;
			gap: 0;
		}
		.buttons :global(.button) {
			padding-inline: 0.8rem;
			font-size: 0.85rem;
		}
	}
	main:focus {
		box-shadow: none;
	}
</style>
