<script lang="ts">
	import Modal from '#lib/components/Modal.svelte';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { ApiError } from '@hauzdev/js';
	import { loadSession, session } from '#lib/session.svelte.ts';
	import { idOf } from '#lib/acting.ts';
	import Form from '#lib/components/Form.svelte';

	let { onclose }: { onclose: () => void } = $props();

	// Agindo como organização, troca o username dela (a senha continua sendo a da conta).
	const organization = $derived(session.organization);
	const profile = $derived(organization?.profile ?? session.user!);
	// A senha é pedida antes de abrir o campo e só fica em memória.
	let password = $state('');
</script>

<Modal {onclose} title={m.username()}>
	<p class="s-desc">{m.username_desc()}</p>
	{#if !password}
		<Form
			button={m.confirm()}
			fields={[{ name: 'password', label: m.password(), type: 'password', required: true }]}
			submit={(v) => {
				password = v.password!;
				return Promise.resolve();
			}}
		/>
	{:else}
		<Form
			oncancel={onclose}
			button={m.save()}
			fields={[
				{
					name: 'username',
					label: m.username(),
					value: profile.username,
					prefix: '@',
					availability: { organizationId: organization ? idOf(organization) : undefined },
					required: true
				}
			]}
			submit={async (v) => {
				try {
					await api.profile.changeUsername({ username: v.username!, password });
				} catch (cause) {
					// Senha errada: volta para a confirmação.
					if (cause instanceof ApiError && cause.reason === 'WRONG_PASSWORD') password = '';
					throw cause;
				}
				await loadSession({ quiet: true });
				onclose();
			}}
		/>
	{/if}
</Modal>
