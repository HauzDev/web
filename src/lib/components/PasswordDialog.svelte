<script lang="ts">
	import Modal from '#lib/components/Modal.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText } from '#lib/text.ts';

	// Pede a senha e entrega ao `onsubmit`; se ele falhar, mostra o erro e deixa tentar de novo.
	let {
		onsubmit,
		onclose,
		label
	}: {
		onsubmit: (password: string) => Promise<unknown>;
		onclose: () => void;
		label?: string;
	} = $props();

	let password = $state('');
	let error = $state('');
	let busy = $state(false);

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		busy = true;
		error = '';
		try {
			await onsubmit(password);
		} catch (cause) {
			error = errorText(cause);
			password = '';
		}
		busy = false;
	}
</script>

<Modal {onclose} title={m.confirm_password_title()}>
	<form class="stack" onsubmit={submit}>
		<p class="s-desc">{m.confirm_password_desc()}</p>
		<input
			type="password"
			bind:value={password}
			autocomplete="current-password"
			placeholder={m.password()}
			aria-label={m.password()}
			required
		/>
		{#if error}<p class="error" role="alert">{error}</p>{/if}
		<button class="primary" disabled={busy}>{label ?? m.confirm()}</button>
	</form>
</Modal>
