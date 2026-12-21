<script lang="ts" module>
	import type { Component } from 'svelte';

	export interface SettingsItem {
		id: string;
		label: string;
		icon?: Component;
		/** Item vermelho (sair, apagar). */
		danger?: boolean;
		/** Outros nomes (opções dentro da seção) que a pesquisa também encontra. */
		keywords?: string[];
		/** Em vez de abrir uma aba, executa uma ação. */
		run?: () => unknown;
	}
	export interface SettingsGroup {
		title?: string;
		items: SettingsItem[];
	}
</script>

<script lang="ts">
	import { modal } from '#lib/a11y.ts';
	import { onMount, tick, untrack } from 'svelte';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import Search from '@lucide/svelte/icons/search';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import type { Snippet } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import SaveBar from './SaveBar.svelte';
	import { guardPending } from '#lib/savebar.svelte.ts';

	let {
		groups,
		tab = $bindable(),
		onclose,
		header,
		children
	}: {
		groups: SettingsGroup[];
		tab: string;
		onclose: () => void;
		/** Cabeçalho acima do menu (nome da comunidade, conta…). */
		header?: Snippet;
		/** Conteúdo de uma seção, pelo id do item. */
		children: Snippet<[string]>;
	} = $props();

	/** No celular o menu e o conteúdo ocupam a tela um de cada vez. */
	let browsing = $state(true);

	/** Todas as seções ficam numa rolagem só; o menu leva até cada uma. */
	let all = $derived(groups.flatMap((group) => group.items).filter((item) => !item.run));
	/** A seção que está na tela. */
	let active = $state(untrack(() => tab));
	let current = $derived(all.find((item) => item.id === active));
	let query = $state('');
	const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
	/** Menu só com o que bate com a pesquisa, no nome da seção ou de uma opção dela. */
	let filtered = $derived.by(() => {
		const term = plain(query.trim());
		return groups
			.map((group) => ({
				...group,
				items: term
					? group.items.filter((item) =>
							[item.label, ...(item.keywords ?? [])].some((text) => plain(text).includes(term))
						)
					: group.items
			}))
			.filter((group) => group.items.length);
	});

	const id = $props.id();
	let dialog = $state<HTMLDialogElement>();
	let content = $state<HTMLElement>();

	/** Seção presa no topo enquanto o que está acima dela carrega, até a pessoa mexer. */
	let pinned: string | undefined;
	let sent = untrack(() => tab);
	let settle: ReturnType<typeof setTimeout> | undefined;

	/** O voltar some ao rolar para baixo e reaparece ao rolar para cima. */
	let tucked = $state(false);
	let lastTop = 0;

	function tuck() {
		if (!dialog) return;
		// Limitado às pontas: o elástico do iOS não conta como rolar.
		const top = Math.max(0, Math.min(dialog.scrollTop, dialog.scrollHeight - dialog.clientHeight));
		const delta = top - lastTop;
		if (Math.abs(delta) < 4) return;
		lastTop = top;
		// Rolagem do próprio menu (pinned) não esconde.
		tucked = !pinned && delta > 0;
	}

	const sectionOf = (key: string) => content?.querySelector<HTMLElement>(`[data-section="${key}"]`);

	/** Quadro da rolagem animada em andamento (0: nenhuma). */
	let frame = 0;

	const stop = () => {
		cancelAnimationFrame(frame);
		frame = 0;
	};

	/** Onde a rolagem precisa parar para a seção ficar no topo. */
	function offsetOf(key: string) {
		// A primeira volta ao começo da tela, com o cabeçalho.
		const section = key === all[0]?.id ? undefined : sectionOf(key);
		if (!dialog || !section) return 0;
		const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
		const top =
			dialog.scrollTop +
			section.getBoundingClientRect().top -
			dialog.getBoundingClientRect().top -
			margin;
		return Math.max(0, Math.min(top, dialog.scrollHeight - dialog.clientHeight));
	}

	const scrollDialog = (top: number) => dialog?.scrollTo({ top, behavior: 'instant' });

	function jump(key: string, animate = true) {
		clearTimeout(settle);
		stop();
		active = pinned = key;
		tucked = false;
		if (!dialog) return;
		if (!animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
			return scrollDialog(offsetOf(key));
		const from = dialog.scrollTop;
		const start = performance.now();
		const step = (now: number) => {
			const t = Math.min(1, Math.max(0, now - start) / 500);
			const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
			// O destino é medido a cada quadro: o que está acima pode carregar no meio do caminho.
			scrollDialog(from + (offsetOf(key) - from) * eased);
			frame = t < 1 ? requestAnimationFrame(step) : 0;
		};
		frame = requestAnimationFrame(step);
	}

	/** A pessoa mexeu: a rolagem volta a ser dela. */
	const release = () => {
		stop();
		pinned = undefined;
	};

	function spy() {
		tuck();
		if (pinned || !dialog || !content?.offsetParent) return;
		const line = dialog.getBoundingClientRect().top + dialog.clientHeight / 4;
		const atEnd = dialog.scrollTop + dialog.clientHeight >= dialog.scrollHeight - 2;
		let next = all[0]?.id;
		for (const item of all) {
			const top = sectionOf(item.id)?.getBoundingClientRect().top;
			if (top !== undefined && (atEnd || top <= line)) next = item.id;
		}
		if (!next || next === active) return;
		active = next;
		// O endereço só muda quando a rolagem para.
		clearTimeout(settle);
		settle = setTimeout(() => (sent = tab = active), 200);
	}

	// A aba mudou por fora (voltar do navegador, endereço).
	$effect(() => {
		const next = tab;
		untrack(() => {
			if (next !== sent && next !== active) jump(next);
			sent = next;
		});
	});

	onMount(() => {
		jump(active, false);
		const observer = new ResizeObserver(() => {
			if (pinned && !frame) scrollDialog(offsetOf(pinned));
		});
		observer.observe(content!);
		return () => {
			observer.disconnect();
			clearTimeout(settle);
			stop();
		};
	});

	async function choose(item: SettingsItem) {
		if (item.run) return void item.run();
		browsing = false;
		await tick();
		jump(item.id);
		sent = tab = item.id;
		// No celular o menu some: o foco segue para o conteúdo.
		if (window.matchMedia('(max-width: 800px)').matches)
			sectionOf(item.id)?.querySelector('h1')?.focus({ preventScroll: true });
	}

	async function back() {
		browsing = true;
		await tick();
		dialog?.querySelector<HTMLElement>('[aria-current]')?.focus();
	}
</script>

<svelte:head><title>{current?.label} · Hauz</title></svelte:head>

<!-- Esc fecha; um diálogo ou menu aberto por cima trata o seu próprio Esc. -->
<dialog
	bind:this={dialog}
	class={['settings', browsing && 'browsing', tucked && 'tucked']}
	aria-label={current?.label}
	onscroll={spy}
	onwheel={release}
	ontouchstart={release}
	onpointerdown={release}
	onkeydown={release}
	oncancel={(event) => {
		if (event.target !== event.currentTarget) return;
		event.preventDefault();
		if (guardPending()) onclose();
	}}
	{@attach modal}
	{@attach (node) => {
		// Ao abrir, o foco vai para a seção atual do menu, e não para o "Voltar".
		node
			.querySelector<HTMLElement>('.menu [aria-current]')
			?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
	}}
>
	<div class="frame">
		<!-- Solto no quadro, e não num cabeçalho, para ficar preso no topo pela página toda. -->
		<button class={['ghost exit', tucked && 'tucked']} onclick={() => guardPending() && onclose()}>
			<ArrowLeft size={16} />
			{m.back()}
		</button>
		{#if header}<div class="header">{@render header()}</div>{/if}
		<div class="body">
			<div class="menu">
				<label class="search">
					<Search size={16} />
					<input
						type="search"
						bind:value={query}
						placeholder={m.settings_search()}
						aria-label={m.settings_search_label()}
					/>
				</label>
				<nav aria-label={m.sections()}>
					{#each filtered as group, index (group.title ?? index)}
						<section class={[!group.title && 'split']}>
							{#if group.title}<h2>{group.title}</h2>{/if}
							{#each group.items as item (item.id)}
								<button
									class={['item', item.danger && 'danger']}
									aria-current={!item.run && active === item.id ? 'page' : undefined}
									onclick={() => choose(item)}
								>
									{#if item.icon}<item.icon size={16} />{/if}
									<span>{item.label}</span>
								</button>
							{/each}
						</section>
					{:else}
						<p class="muted none">{m.nothing_found()}</p>
					{/each}
				</nav>
			</div>
			<main bind:this={content}>
				<button class={['ghost back', tucked && 'tucked']} onclick={() => void back()}>
					<ChevronLeft size={18} />
					{m.back()}
				</button>
				{#each all as item (item.id)}
					<div
						class="settings-section"
						data-section={item.id}
						role="region"
						aria-labelledby={`${id}-${item.id}`}
					>
						<h1 id={`${id}-${item.id}`} tabindex="-1">{item.label}</h1>
						{@render children(item.id)}
					</div>
				{/each}
			</main>
		</div>
	</div>
	<SaveBar />
</dialog>

<style>
	.settings {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100%;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		color: var(--text);
		overflow-y: auto;
		background: var(--bg-image), var(--bg);
		animation: enter 0.18s ease;
	}
	.frame {
		max-width: 62rem;
		margin: 0 auto;
		padding: 1.25rem 1.25rem 3rem;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		column-gap: 1rem;
	}
	.exit {
		margin: 0 0 1.25rem -0.5rem;
	}
	.header {
		flex: 0 1 20rem;
		min-width: 0;
		margin: 0 0 1.25rem auto;
	}
	.body {
		flex-basis: 100%;
		display: grid;
		grid-template-columns: 14rem minmax(0, 1fr);
		gap: 1.5rem;
		align-items: start;
	}
	.menu {
		position: sticky;
		top: 1rem;
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		max-height: calc(100vh - 2rem);
		overflow-y: auto;
	}
	.menu .search :global(svg) {
		top: 50%;
		translate: 0 -50%;
	}
	nav {
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
	}
	section {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	section.split {
		padding-top: 0.6rem;
		border-top: 1px solid var(--line);
	}
	h2 {
		margin: 0;
		padding: 0 0.7rem 0.25rem;
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--faint);
		overflow-wrap: anywhere;
	}
	.item {
		justify-content: flex-start;
		gap: 0.55rem;
		padding: 0.45rem 0.7rem;
		background: none;
		border: 0;
		border-left: 3px solid transparent;
		border-radius: 0 8px 8px 0;
		color: var(--muted);
		font-size: 0.93rem;
		text-align: left;
	}
	.item:hover:not(:disabled) {
		background: var(--hover);
		color: var(--text);
	}
	.item[aria-current] {
		border-left-color: var(--accent, currentColor);
		background: var(--card);
		color: var(--text);
		font-weight: 600;
	}
	.item.danger {
		color: var(--danger);
	}
	.none {
		padding: 0 0.7rem;
		font-size: 0.85rem;
	}
	main {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.settings-section {
		min-width: 0;
		padding: 1.5rem 1.75rem 2rem;
		background: var(--panel-main);
		border: 1px solid var(--line);
		border-radius: 14px;
		scroll-margin-top: 1rem;
	}
	h1 {
		margin: 0 0 1.5rem;
		font-size: 1.3rem;
	}
	.back {
		display: none;
	}
	@keyframes enter {
		from {
			opacity: 0;
		}
	}
	@media (min-width: 801px) {
		.exit {
			position: sticky;
			top: 0.5rem;
			z-index: 2;
			background: var(--panel-main);
			transition:
				translate 0.2s ease,
				opacity 0.2s ease;
		}
		.exit.tucked:not(:focus-visible) {
			translate: 0 calc(-100% - 0.5rem);
			opacity: 0;
			pointer-events: none;
		}
		/* O menu, também preso, abre espaço para o voltar quando ele está à vista. */
		.menu {
			top: 3.5rem;
			max-height: calc(100vh - 4.5rem);
			transition: top 0.2s ease;
		}
		.settings.tucked .menu {
			top: 1rem;
			max-height: calc(100vh - 2rem);
		}
	}
	@media (max-width: 800px) {
		.frame {
			padding: 0.75rem;
		}
		/* Na linha de baixo, ocupa a largura toda em vez de ficar empurrado para a direita. */
		.header {
			flex-basis: 100%;
			margin-left: 0;
		}
		.body {
			grid-template-columns: minmax(0, 1fr);
		}
		.menu {
			position: static;
			max-height: none;
		}
		.settings-section {
			padding: 1rem;
			scroll-margin-top: 3.25rem;
		}
		.settings.browsing main,
		.settings:not(.browsing) .menu {
			display: none;
		}
		.back {
			display: inline-flex;
			position: sticky;
			top: 0.5rem;
			z-index: 2;
			align-self: flex-start;
			background: var(--panel-main);
			transition:
				translate 0.2s ease,
				opacity 0.2s ease;
		}
		/* Com o foco do teclado ele continua à vista. */
		.back.tucked:not(:focus-visible) {
			translate: 0 calc(-100% - 0.5rem);
			opacity: 0;
			pointer-events: none;
		}
	}
	h1:focus {
		box-shadow: none;
	}
</style>
