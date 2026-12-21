<script lang="ts">
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import type { Id } from '@hauzdev/js';

	let {
		username,
		current = '',
		organizationId,
		available = $bindable()
	}: {
		username: string;
		/** O username atual: não é conferido. */
		current?: string;
		organizationId?: Id;
		/** false só quando o servidor já disse que não pode; a gravação confere de novo. */
		available?: boolean;
	} = $props();

	let message = $state('');

	$effect(() => {
		const value = username.trim();
		available = undefined;
		message = '';
		if (!value || value === current) return;
		let stale = false;
		// Espera uma pausa na digitação.
		const timer = setTimeout(
			() =>
				void (async () => {
					message = m.username_checking();
					try {
						const result = await api.profile.usernameAvailable(
							value,
							organizationId ? { organization_id: organizationId } : {}
						);
						if (stale) return;
						available = result.available;
						message = result.available
							? m.username_available()
							: {
									invalid: m.username_invalid,
									blocked: m.username_blocked,
									taken: m.username_taken
								}[result.reason ?? 'taken']();
					} catch {
						// Sem resposta, deixa o envio dizer.
						if (!stale) message = '';
					}
				})(),
			500
		);
		return () => {
			stale = true;
			clearTimeout(timer);
		};
	});
</script>

<small class={available === false ? 'error' : 'muted'} role="status">{message}</small>
