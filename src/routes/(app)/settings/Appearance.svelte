<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import Moon from '@lucide/svelte/icons/moon';
	import Sun from '@lucide/svelte/icons/sun';
	import ColorSliders from '#lib/components/ColorSliders.svelte';
	import Slider from '#lib/components/Slider.svelte';
	import ThemePreview from '#lib/components/ThemePreview.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import {
		applyAppearance,
		baseOf,
		savedAppearance,
		themes,
		type Appearance,
		type Base,
		type Gradient,
		type Theme
	} from '#lib/themes.ts';

	let current = $state(savedAppearance());

	const base = $derived(baseOf(current.theme));
	const shown = $derived(themes.filter((theme) => baseOf(theme) === base));
	// Último tema usado em cada base, para alternar sem perder a escolha.
	const last: Record<Base, Theme> = { light: 'light', dark: 'dark' };

	function switchBase(next: Base) {
		if (next === base) return;
		last[base] = current.theme;
		change({ theme: last[next] });
	}

	const accents = ['#f74111', '#e5484d', '#e93d82', '#8e4ec6', '#3b82f6', '#12a594', '#46a758'];
	const gradients: [string, string][] = [
		['#f74111', '#d6246e'],
		['#12a37a', '#5b3fd1'],
		['#7b2fd6', '#1f6fd1'],
		['#0891b2', '#1d4ed8'],
		['#e11d48', '#7c3aed'],
		['#ca8a04', '#16a34a']
	];
	const custom = $derived(typeof current.gradient === 'object' ? current.gradient : undefined);

	function change(next: Partial<Appearance>) {
		current = { ...current, ...next };
		applyAppearance(current);
	}

	function blend(next: Partial<Gradient>) {
		change({ gradient: { from: '#f74111', to: '#5b3fd1', angle: 135, ...custom, ...next } });
	}

	/** Qual cor está com os controles abertos. */
	let editing = $state<'accent' | 'from' | 'to'>();
	const toggle = (which: typeof editing) => (editing = editing === which ? undefined : which);

	const names: Record<Theme, () => string> = {
		dark: m.theme_dark,
		light: m.theme_light,
		black: m.theme_black,
		midnight: m.theme_midnight,
		ocean: m.theme_ocean,
		forest: m.theme_forest,
		grape: m.theme_grape,
		wine: m.theme_wine,
		nord: m.theme_nord,
		sepia: m.theme_sepia,
		rose: m.theme_rose,
		sky: m.theme_sky,
		aurora: m.theme_aurora,
		sunset: m.theme_sunset,
		nebula: m.theme_nebula,
		peach: m.theme_peach
	};
</script>

<section class="s-section">
	<p class="s-desc">{m.theme_desc()}</p>
	<div class="row" role="group" aria-label={m.theme_base()}>
		<button aria-pressed={base === 'light'} onclick={() => switchBase('light')}>
			<Sun size={16} />
			{m.theme_light()}
		</button>
		<button aria-pressed={base === 'dark'} onclick={() => switchBase('dark')}>
			<Moon size={16} />
			{m.theme_dark()}
		</button>
	</div>
	<div class="themes" role="radiogroup" aria-label={m.appearance()}>
		{#each shown as theme (theme)}
			<label>
				<input
					class="sr-only"
					type="radio"
					name="theme"
					value={theme}
					checked={current.theme === theme}
					onchange={() => change({ theme })}
				/>
				<ThemePreview {theme} />
				<span class="name">
					{names[theme]()}
					{#if current.theme === theme}<Check size={16} />{/if}
				</span>
			</label>
		{/each}
	</div>
</section>

<section class="s-section">
	<h2>{m.accent_color()}</h2>
	<div class="row">
		<button aria-pressed={!current.accent} onclick={() => change({ accent: undefined })}>
			{m.theme_default()}
		</button>
		{#each accents as color (color)}
			<button
				class="swatch"
				style:background={color}
				aria-label={color}
				aria-pressed={current.accent === color}
				onclick={() => change({ accent: color })}
			></button>
		{/each}
		<button aria-expanded={editing === 'accent'} onclick={() => toggle('accent')}>
			<span class="dot" style:background={current.accent ?? 'var(--accent)'}></span>
			{m.custom_color()}
		</button>
	</div>
	{#if editing === 'accent'}
		<ColorSliders value={current.accent ?? '#f74111'} onchange={(accent) => change({ accent })} />
	{/if}
</section>

<section class="s-section">
	<h2>{m.gradient()}</h2>
	<div class="row">
		<button aria-pressed={!current.gradient} onclick={() => change({ gradient: undefined })}>
			{m.theme_default()}
		</button>
		<button aria-pressed={current.gradient === 'off'} onclick={() => change({ gradient: 'off' })}>
			{m.no_gradient()}
		</button>
		{#each gradients as [from, to] (from + to)}
			<button
				class="swatch"
				style:background="linear-gradient(135deg, {from}, {to})"
				aria-label="{from} {to}"
				aria-pressed={custom?.from === from && custom.to === to}
				onclick={() => blend({ from, to })}
			></button>
		{/each}
	</div>
	<div class="row">
		<button aria-expanded={editing === 'from'} onclick={() => toggle('from')}>
			<span class="dot" style:background={custom?.from ?? '#f74111'}></span>
			{m.gradient_from()}
		</button>
		<button aria-expanded={editing === 'to'} onclick={() => toggle('to')}>
			<span class="dot" style:background={custom?.to ?? '#5b3fd1'}></span>
			{m.gradient_to()}
		</button>
	</div>
	{#if editing === 'from'}
		<ColorSliders value={custom?.from ?? '#f74111'} onchange={(from) => blend({ from })} />
	{:else if editing === 'to'}
		<ColorSliders value={custom?.to ?? '#5b3fd1'} onchange={(to) => blend({ to })} />
	{/if}
	<Slider
		label={m.gradient_angle()}
		value={custom?.angle ?? 135}
		max={360}
		step={15}
		unit="°"
		onchange={(angle) => blend({ angle })}
	/>
</section>

<style>
	.swatch {
		width: 2.25rem;
		padding: 0;
		border: 2px solid var(--line);
	}
	.swatch[aria-pressed='true'] {
		border-color: var(--text);
		box-shadow: 0 0 0 2px var(--bg) inset;
	}
	button:not(.swatch)[aria-pressed='true'] {
		border-color: var(--accent);
	}
	.dot {
		width: 1rem;
		height: 1rem;
		border: 1px solid var(--line-strong);
		border-radius: 50%;
	}
	button[aria-expanded='true'] {
		border-color: var(--accent);
	}
	.themes {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(15rem, 100%), 1fr));
		gap: 0.75rem;
	}
	.themes label {
		overflow: hidden;
		border: 2px solid var(--line);
		border-radius: var(--radius);
		cursor: pointer;
	}
	.themes label:hover {
		border-color: var(--line-strong);
	}
	.themes label:has(:checked) {
		border-color: var(--accent);
	}
	.themes label:has(:focus-visible) {
		box-shadow: var(--ring);
	}
	.name {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 2.25rem;
		padding: 0.35rem 0.6rem;
		border-top: 1px solid var(--line);
		font-size: 0.9rem;
	}
</style>
