<script lang="ts">
	import Search from '@lucide/svelte/icons/search';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, locales, setLocale } from '#lib/paraglide/runtime.js';
	import { session } from '#lib/session.svelte.ts';
	import { errorText } from '#lib/text.ts';

	// Nome no próprio idioma e em inglês: dá para achar sem ler o idioma atual.
	const names = {
		pt: ['Português', 'Portuguese'],
		en: ['English', 'English'],
		es: ['Español', 'Spanish'],
		fr: ['Français', 'French']
	};
	let query = $state('');
	// Sem acentos e sem maiúsculas: "frances" acha "Français".
	const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
	const found = $derived(
		locales.filter((locale) =>
			names[locale].some((name) => plain(name).includes(plain(query.trim())))
		)
	);
	let current = $state(getLocale());
	let saving = $state(false);
	let error = $state('');

	async function choose(language: (typeof locales)[number]) {
		saving = true;
		error = '';
		try {
			await api.me.language({ language });
			// Sem recarregar: a tela é remontada já no idioma escolhido.
			await setLocale(language, { reload: false });
			current = language;
			session.epoch++;
			saving = false;
		} catch (cause) {
			error = errorText(cause);
			saving = false;
		}
	}
</script>

<section class="s-section">
	<label class="search">
		<Search size={16} />
		<input type="search" bind:value={query} placeholder={m.search()} aria-label={m.search()} />
	</label>
	<div class="list" role="radiogroup" aria-label={m.language()}>
		{#each found as locale (locale)}
			<label>
				<input
					class="sr-only"
					type="radio"
					name="language"
					value={locale}
					checked={current === locale}
					disabled={saving}
					onchange={() => choose(locale)}
				/>
				<span lang={locale}>{names[locale][0]}</span>
				<span class="muted" lang="en">{names[locale][1]}</span>
			</label>
		{:else}
			<p class="muted">{m.nothing_found()}</p>
		{/each}
	</div>
	{#if error}<p class="error" role="alert">{error}</p>{/if}
</section>

<style>
	.list {
		display: flex;
		flex-direction: column;
		gap: 2px;
		max-height: 20rem;
		overflow-y: auto;
		padding: 0.35rem;
		border: 1px solid var(--line);
		border-radius: var(--radius);
	}
	.list label {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0.45rem;
		border: 2px solid transparent;
		border-radius: 8px;
		cursor: pointer;
	}
	.list label:hover {
		border-color: var(--line-strong);
	}
	.list label:has(:checked) {
		border-color: var(--accent);
	}
	.list label:has(:focus-visible) {
		box-shadow: var(--ring);
	}
	.search :global(svg) {
		top: 50%;
		translate: 0 -50%;
	}
	.search input {
		height: 2.5rem;
		box-sizing: border-box;
	}
	.muted {
		font-size: 0.85rem;
	}
</style>
