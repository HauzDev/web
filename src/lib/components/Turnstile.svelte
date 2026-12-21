<script lang="ts" module>
	interface TurnstileApi {
		render(node: HTMLElement, options: Record<string, unknown>): string;
		remove(widget: string): void;
	}
	type TurnstileWindow = Window & { turnstile?: TurnstileApi };

	let script: Promise<TurnstileApi> | undefined;

	function loadTurnstile() {
		return (script ??= new Promise<TurnstileApi>((done, fail) => {
			const element = document.createElement('script');
			element.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
			element.onload = () => {
				const { turnstile } = window as TurnstileWindow;
				if (turnstile) done(turnstile);
				else fail(new Error('Turnstile'));
			};
			element.onerror = () => {
				script = undefined;
				element.remove();
				fail(new Error('Turnstile'));
			};
			document.head.append(element);
		}));
	}
</script>

<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';

	let { ontoken }: { ontoken: (token: string) => void } = $props();
	const sitekey: string | undefined = import.meta.env.VITE_TURNSTILE_SITE_KEY;
	let failed = $state('');

	function widget(node: HTMLElement) {
		let id: string | undefined;
		let gone = false;
		loadTurnstile().then(
			(turnstile) => {
				if (!gone) id = turnstile.render(node, { sitekey, callback: ontoken });
			},
			() => (failed = m.err_network())
		);
		return () => {
			gone = true;
			if (id) (window as TurnstileWindow).turnstile?.remove(id);
		};
	}
</script>

{#if !sitekey}
	<p class="error" role="alert">{m.captcha_missing()}</p>
{:else}
	<div {@attach widget}></div>
	{#if failed}<p class="error" role="alert">{failed}</p>{/if}
{/if}
