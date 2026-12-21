<!-- CSS embutido: o hooks.server.ts renderiza esta tela antes de o app carregar. -->
<svelte:options css="injected" />

<script lang="ts">
	import { asset } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';
</script>

<div class="splash" role="status" aria-label={m.loading()}>
	<svg viewBox="0 0 120 120" aria-hidden="true">
		<circle cx="60" cy="60" r="56" pathLength="100" />
	</svg>
	<img src={asset('logo.svg')} alt="" width="56" height="56" />
</div>

<style>
	.splash {
		position: fixed;
		inset: 0;
		z-index: 100;
		display: grid;
		place-content: center;
		place-items: center;
		background: var(--bg-image, none), var(--bg, #121110);
	}
	svg,
	img {
		grid-area: 1 / 1;
	}
	svg {
		width: 120px;
		height: 120px;
		animation: splash-spin 1.1s linear infinite;
	}
	circle {
		fill: none;
		stroke: var(--accent, #f74111);
		stroke-width: 3;
		stroke-linecap: round;
		stroke-dasharray: 28 72;
	}
	img {
		border-radius: 14px;
	}
	@keyframes splash-spin {
		to {
			transform: rotate(1turn);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		svg {
			animation-duration: 4s;
		}
	}
</style>
