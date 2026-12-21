<script lang="ts">
	import { untrack } from 'svelte';
	import { hexToHsl, hslToHex } from '#lib/color.ts';
	import { m } from '#lib/paraglide/messages.js';
	import Slider from './Slider.svelte';

	let { value, onchange }: { value: string; onchange: (hex: string) => void } = $props();

	let hsl = $state(untrack(() => hexToHsl(value)));

	// Só relê a cor quando ela muda por fora: em cinza ou preto o hex não guarda a matiz.
	$effect(() => {
		const next = value;
		untrack(() => {
			if (hslToHex(hsl) !== next) hsl = hexToHsl(next);
		});
	});

	function set(part: Partial<typeof hsl>) {
		hsl = { ...hsl, ...part };
		onchange(hslToHex(hsl));
	}

	// Rascunho do campo hex: null mostra o hex atual das cores.
	let draft = $state<string | null>(null);

	function applyHex(text: string, commit = true) {
		const match = /^#?([0-9a-f]{6})$/i.exec(text.trim());
		if (commit) draft = null;
		if (!match) return;
		hsl = hexToHsl(`#${match[1].toLowerCase()}`);
		onchange(hslToHex(hsl));
	}

	const hues = Array.from({ length: 7 }, (_, i) => `hsl(${i * 60} 100% 50%)`).join(', ');
</script>

<div class="stack">
	<div class="hex">
		<span>HEX</span>
		<input
			type="text"
			aria-label="HEX"
			spellcheck="false"
			maxlength="7"
			value={draft ?? hslToHex(hsl)}
			oninput={(event) => {
				draft = event.currentTarget.value;
				applyHex(draft, false);
			}}
			onblur={(event) => applyHex(event.currentTarget.value)}
			onkeydown={(event) => {
				if (event.key === 'Enter') applyHex(event.currentTarget.value);
			}}
		/>
		<input
			class="picker"
			type="color"
			aria-label="HEX"
			value={hslToHex(hsl)}
			oninput={(event) => {
				draft = null;
				applyHex(event.currentTarget.value);
			}}
		/>
	</div>
	<Slider
		label={m.hue()}
		value={Math.round(hsl.h)}
		max={360}
		unit="°"
		track="linear-gradient(90deg, {hues})"
		onchange={(h) => set({ h })}
	/>
	<Slider
		label={m.saturation()}
		value={Math.round(hsl.s)}
		max={100}
		unit="%"
		track="linear-gradient(90deg, hsl({hsl.h} 0% {hsl.l}%), hsl({hsl.h} 100% {hsl.l}%))"
		onchange={(s) => set({ s })}
	/>
	<Slider
		label={m.lightness()}
		value={Math.round(hsl.l)}
		max={100}
		unit="%"
		track="linear-gradient(90deg, #000, hsl({hsl.h} {hsl.s}% 50%), #fff)"
		onchange={(l) => set({ l })}
	/>
</div>

<style>
	.hex {
		display: grid;
		grid-template-columns: 6rem 8rem 2rem;
		align-items: center;
		gap: 0.75rem;
		font-size: 0.85rem;
		color: var(--muted);
	}
	.hex input {
		font-family: ui-monospace, monospace;
		font-size: 0.85rem;
		color: inherit;
		background: transparent;
		border: 1px solid var(--line-strong);
		border-radius: 0.4rem;
		padding: 0.3rem 0.5rem;
		width: 8rem;
	}
	.hex input:focus,
	.hex input:focus-visible {
		border-color: var(--line-strong);
		box-shadow: none;
	}
	.hex .picker {
		width: 2rem;
		height: 2rem;
		padding: 0;
		border: 1px solid var(--line-strong);
		border-radius: 0.4rem;
		background: none;
		cursor: pointer;
	}
</style>
