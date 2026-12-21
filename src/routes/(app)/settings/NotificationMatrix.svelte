<script lang="ts">
	import { untrack } from 'svelte';
	import type { BrowserKind } from '#lib/browser-notifications.svelte.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText } from '#lib/text.ts';
	import { pending } from '#lib/savebar.svelte.ts';

	let {
		groups,
		name,
		browser,
		app,
		off,
		save
	}: {
		groups: { title: () => string; kinds: BrowserKind[] }[];
		name: (kind: BrowserKind) => string;
		/** Mostra a coluna do navegador. */
		browser: boolean;
		/** O que aparece na Hauz; tipo ausente aqui não pode ser desligado. */
		app: Record<string, boolean>;
		/** Tipos desligados no navegador. */
		off: BrowserKind[];
		save: (app: Record<string, boolean>, off: BrowserKind[]) => Promise<void>;
	} = $props();

	let values = $state(untrack(() => ({ app: { ...app }, off: [...off] })));
	let saved = $state(untrack(() => ({ app: { ...app }, off: [...off] })));
	const serialize = (value: typeof values) => JSON.stringify([value.app, [...value.off].sort()]);
	const dirty = $derived(serialize(values) !== serialize(saved));
	let busy = $state(false);
	let error = $state('');

	const kinds = $derived(groups.flatMap((group) => group.kinds));
	const inApp = (kind: BrowserKind) => values.app[kind] ?? true;
	const allApp = $derived(Object.values(values.app).every(Boolean));
	const allBrowser = $derived(values.off.length === 0);

	function setBrowser(kind: BrowserKind, on: boolean) {
		values.off = on ? values.off.filter((item) => item !== kind) : [...values.off, kind];
	}

	pending(
		() =>
			dirty && {
				save: persist,
				reset: () => (values = $state.snapshot(saved)),
				busy,
				error
			}
	);

	function submit(event: SubmitEvent) {
		event.preventDefault();
		void persist();
	}

	async function persist() {
		busy = true;
		error = '';
		try {
			const sent = $state.snapshot(values);
			await save(sent.app, sent.off);
			saved = sent;
		} catch (cause) {
			error = errorText(cause);
		}
		busy = false;
	}
</script>

{#snippet toggle(checked: boolean, label: string, change: (on: boolean) => void, disabled = false)}
	<span class="cell">
		<input
			class="switch"
			type="checkbox"
			role="switch"
			aria-label={label}
			{checked}
			{disabled}
			onchange={(event) => change(event.currentTarget.checked)}
		/>
	</span>
{/snippet}

<form class="stack" onsubmit={submit}>
	<div class="line head">
		<span class="grow"></span>
		<span class="cell">{m.col_app()}</span>
		{#if browser}<span class="cell">{m.col_browser()}</span>{/if}
	</div>
	<div class="line">
		<span class="grow">
			{allApp && (!browser || allBrowser) ? m.disable_all() : m.enable_all()}
		</span>
		{@render toggle(allApp, `${m.col_app()}: ${m.enable_all()}`, (on) => {
			for (const key of Object.keys(values.app)) values.app[key] = on;
		})}
		{#if browser}
			{@render toggle(allBrowser, `${m.col_browser()}: ${m.enable_all()}`, (on) => {
				values.off = on ? [] : [...kinds];
			})}
		{/if}
	</div>
	{#each groups as group (group.title)}
		<!-- A moderação não se desliga na Hauz: sem o navegador, o grupo dela não tem o que mostrar. -->
		{#if browser || group.kinds.some((kind) => kind in values.app)}
			{const shown = $derived(group.kinds.filter((kind) => browser || kind in values.app))}
			<div class="line group">
				<h3 class="grow">{group.title()}</h3>
				{@render toggle(
					shown.filter((kind) => kind in values.app).every((kind) => values.app[kind]),
					`${group.title()}: ${m.col_app()}`,
					(on) => {
						for (const kind of shown) if (kind in values.app) values.app[kind] = on;
					},
					!shown.some((kind) => kind in values.app)
				)}
				{#if browser}
					{@render toggle(
						shown.every((kind) => inApp(kind) && !values.off.includes(kind)),
						`${group.title()}: ${m.col_browser()}`,
						(on) => {
							for (const kind of shown) {
								if (on && kind in values.app) values.app[kind] = true;
								setBrowser(kind, on);
							}
						}
					)}
				{/if}
			</div>
			{#each group.kinds as kind (kind)}
				{#if browser || kind in values.app}
					<div class="line">
						<span class="grow">{name(kind)}</span>
						{@render toggle(
							inApp(kind),
							`${name(kind)}: ${m.col_app()}`,
							(on) => (values.app[kind] = on),
							!(kind in values.app)
						)}
						{#if browser}
							<!-- Sem o aviso na Hauz não há o que mandar ao navegador. -->
							{@render toggle(
								inApp(kind) && !values.off.includes(kind),
								`${name(kind)}: ${m.col_browser()}`,
								(on) => setBrowser(kind, on),
								!inApp(kind)
							)}
						{/if}
					</div>
				{/if}
			{/each}
		{/if}
	{/each}
	{#if error}<p class="error" role="alert">{error}</p>{/if}
</form>

<style>
	.line {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-height: 2.25rem;
		border-bottom: 1px solid var(--line);
	}
	.head {
		min-height: 0;
		font-size: 0.75rem;
		font-weight: 600;
		color: var(--muted);
	}
	.grow {
		flex: 1;
		min-width: 0;
	}
	.cell {
		display: flex;
		justify-content: center;
		width: 4.5rem;
		flex: none;
	}
	.group {
		margin-top: 1rem;
	}
	h3 {
		margin: 0;
		font-size: 0.8rem;
		color: var(--muted);
	}
</style>
