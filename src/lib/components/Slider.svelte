<script lang="ts">
	let {
		label,
		value,
		max,
		step = 1,
		unit = '',
		track = 'var(--line-strong)',
		onchange
	}: {
		label: string;
		value: number;
		max: number;
		step?: number;
		unit?: string;
		/** `background` da trilha. */
		track?: string;
		onchange: (value: number) => void;
	} = $props();

	function set(next: number) {
		const clamped = Math.min(max, Math.max(0, Math.round(next / step) * step));
		if (clamped !== value) onchange(clamped);
	}

	function drag(event: PointerEvent & { currentTarget: HTMLElement }) {
		const { left, width } = event.currentTarget.getBoundingClientRect();
		set(((event.clientX - left) / width) * max);
	}

	function start(event: PointerEvent & { currentTarget: HTMLElement }) {
		if (event.button !== 0) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		event.currentTarget.focus();
		drag(event);
	}

	function keys(event: KeyboardEvent) {
		const moves: Record<string, number> = {
			ArrowLeft: value - step,
			ArrowDown: value - step,
			ArrowRight: value + step,
			ArrowUp: value + step,
			PageDown: value - step * 10,
			PageUp: value + step * 10,
			Home: 0,
			End: max
		};
		if (!(event.key in moves)) return;
		event.preventDefault();
		set(moves[event.key]);
	}
</script>

<div class="slider">
	<span class="name" aria-hidden="true">{label}</span>
	<div
		class="track"
		role="slider"
		tabindex="0"
		aria-label={label}
		aria-valuemin="0"
		aria-valuemax={max}
		aria-valuenow={value}
		aria-valuetext="{value}{unit}"
		style:background={track}
		onpointerdown={start}
		onpointermove={(event) => {
			if (event.currentTarget.hasPointerCapture(event.pointerId)) drag(event);
		}}
		onkeydown={keys}
	>
		<span class="thumb" style:left="{(value / max) * 100}%"></span>
	</div>
</div>

<style>
	.slider {
		display: grid;
		grid-template-columns: 6rem minmax(0, 1fr);
		align-items: center;
		gap: 0.75rem;
		font-size: 0.85rem;
		color: var(--muted);
	}
	.track {
		position: relative;
		height: 0.8rem;
		/* Folga para o botão não sair da área nas pontas. */
		margin: 0.5rem 0.6rem;
		border-radius: 99px;
		cursor: pointer;
		touch-action: none;
	}
	/* O anel de foco usa o destaque do tema; aqui o botão branco já indica o foco. */
	.track:focus-visible {
		box-shadow: none;
	}
	.track:focus-visible .thumb {
		box-shadow: 0 0 0 2px #000a;
	}
	/* Área de toque maior que a trilha. */
	.track::before {
		content: '';
		position: absolute;
		inset: -0.7rem -0.6rem;
	}
	.thumb {
		position: absolute;
		top: 50%;
		width: 1.2rem;
		height: 1.2rem;
		border: 3px solid #fff;
		border-radius: 50%;
		box-shadow: 0 0 0 1px #0006;
		translate: -50% -50%;
		pointer-events: none;
	}
</style>
