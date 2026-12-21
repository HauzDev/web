<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import { asset } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';
	import { href } from '#lib/nav.ts';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';

	// Sem código nem status na tela: só o que a pessoa pode fazer.
	const missing = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{missing ? m.page_missing() : m.page_error()} · Hauz</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="center">
	<div class="box">
		<img src={asset('logo.svg')} alt="" width="56" height="56" />
		<h1>{missing ? m.page_missing() : m.page_error()}</h1>
		<div class="actions">
			<button type="button" onclick={() => history.back()}>
				<ArrowLeft size={16} />
				{m.back()}
			</button>
			<a class="primary button" href={href('/app')}>{m.go_home()}</a>
		</div>
	</div>
</main>

<style>
	.box {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.25rem;
		max-width: 26rem;
		padding: 1.5rem;
		text-align: center;
	}
	img {
		border-radius: 14px;
	}
	h1 {
		margin: 0;
		font-size: 1.25rem;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
	}
	.button {
		display: inline-flex;
		align-items: center;
		min-height: 2.25rem;
		padding: 0.45rem 0.85rem;
		border-radius: var(--radius);
		font-size: 0.9rem;
	}
</style>
