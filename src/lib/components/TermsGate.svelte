<script lang="ts">
	import { api } from '#lib/api.ts';
	import LinkCard from '#lib/components/LinkCard.svelte';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { loadSession } from '#lib/session.svelte.ts';
	import { removeAccount } from '#lib/switch.ts';
	import { activeSlot } from '#lib/accounts.ts';
	import { errorText } from '#lib/text.ts';

	let busy = $state(false);
	let error = $state('');
	let oldEnough = $state(false);

	async function accept() {
		busy = true;
		error = '';
		try {
			const me = await api.me.get();
			await api.me.acceptTerms(me.terms_version);
			await loadSession();
		} catch (cause) {
			error = errorText(cause);
		} finally {
			busy = false;
		}
	}
</script>

<LinkCard title={m.terms_updated_title()}>
	<p>{m.terms_updated_body()}</p>
	<p>
		<a href={href('/legal/terms')} target="_blank">{m.terms_link()}</a>
		{m.terms_and()}
		<a href={href('/legal/privacy')} target="_blank">{m.privacy_link()}</a>
	</p>
	<label class="check">
		<input type="checkbox" bind:checked={oldEnough} />
		<span>{m.age_confirm()}</span>
	</label>
	{#if error}<p class="error" role="alert">{error}</p>{/if}
	<div class="row">
		<button class="primary" disabled={busy || !oldEnough} onclick={accept}>
			{m.terms_updated_accept()}
		</button>
		<button disabled={busy} onclick={() => removeAccount(activeSlot())}>{m.logout()}</button>
	</div>
</LinkCard>
