<script lang="ts">
	import { confirmAction } from '#lib/feedback.svelte.ts';
	import type { Snippet } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';

	let {
		onhold,
		duration = 10000,
		hint = m.hold_to_delete(),
		holding = m.holding_to_delete(),
		children
	}: {
		onhold: () => void;
		duration?: number;
		hint?: string;
		holding?: string;
		children: Snippet;
	} = $props();

	const id = $props.id();
	let progress = $state(0);
	// Só o desenho da barra é curvo. Cada ponto é [fração do tempo, fração preenchida, velocidade];
	// a velocidade em cada ponto é a mesma nos dois lados, para a barra não mudar de ritmo de repente.
	const CURVE = [
		[0, 0, 6],
		[0.1, 0.5, 2],
		[0.5, 0.8, 0.43],
		[0.9, 0.92, 0.45],
		[1, 1, 0.9]
	];
	const filled = $derived.by(() => {
		const next = CURVE.findIndex(([time]) => time >= progress);
		if (next <= 0) return 0;
		const [fromTime, from, fromSpeed] = CURVE[next - 1];
		const [toTime, to, toSpeed] = CURVE[next];
		const span = toTime - fromTime;
		const t = (progress - fromTime) / span;
		// Interpolação cúbica de Hermite.
		return (
			from +
			(to - from) * t * t * (3 - 2 * t) +
			span * t * (1 - t) * (fromSpeed * (1 - t) - toSpeed * t)
		);
	});
	let frame = 0;
	let start = 0;

	function tick(now: number) {
		progress = Math.min((now - start) / duration, 1);
		if (progress >= 1) {
			frame = 0;
			progress = 0;
			onhold();
			return;
		}
		frame = requestAnimationFrame(tick);
	}

	function press() {
		if (frame) return;
		start = performance.now();
		frame = requestAnimationFrame(tick);
	}

	function release() {
		cancelAnimationFrame(frame);
		frame = 0;
		progress = 0;
	}
</script>

<button
	type="button"
	class="hold"
	title={hint}
	aria-describedby={id}
	onpointerdown={press}
	onpointerup={release}
	onpointerleave={release}
	onpointercancel={release}
	onkeydown={(event) => {
		if (event.key !== ' ' && event.key !== 'Enter') return;
		event.preventDefault();
		if (!event.repeat) press();
	}}
	onkeyup={(event) => {
		event.preventDefault();
		release();
	}}
	onblur={release}
	onclick={(event) => {
		event.preventDefault();
		// Clique sem ponteiro nem tecla vem de tecnologia assistiva, que não consegue segurar.
		if (event.detail !== 0) return;
		const label = event.currentTarget.textContent?.trim() ?? '';
		void confirmAction(label, { action: label }).then((ok) => ok && onhold());
	}}
>
	<span class="fill" style:width="{filled * 100}%"></span>
	<span class="label">{@render children()}</span>
</button>
<small class="hint" {id} aria-live="polite">{progress > 0 ? holding : hint}</small>

<style>
	.hold {
		position: relative;
		overflow: hidden;
		user-select: none;
		touch-action: none;
	}
	.fill {
		position: absolute;
		inset: 0 auto 0 0;
		background: color-mix(in srgb, #000 35%, transparent);
		pointer-events: none;
	}
	.label {
		position: relative;
	}
</style>
