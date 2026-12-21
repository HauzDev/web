<script lang="ts">
	import type { Invite, Punishment } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { date, label } from '#lib/text.ts';
	import Action from '#lib/components/Action.svelte';
	import Form from '#lib/components/Form.svelte';

	let username = $state('');
	let punishments = $state<Punishment[]>();
	let invites = $state<Invite[]>([]);

	async function load(name: string) {
		username = name;
		punishments = await api.moderation.punishments(name);
		// A lista de convites é só para administradores.
		invites = await api.moderation.invites(name).catch(() => []);
	}
</script>

<div class="card stack">
	<Form
		title={m.punishments()}
		button={m.search()}
		fields={[{ name: 'user', label: m.username(), required: true }]}
		submit={(v) => load(v.user!)}
	/>
	{#each punishments ?? [] as item (item.id)}
		<div class="row">
			<span class="grow">{label('enum', item.type)} · {item.reason} · {date(item.created_at)}</span>
			{#if !item.revoked_at}
				<Action
					label={m.revoke()}
					confirm
					run={() => api.moderation.revokePunishment(item.id).then(() => load(username))}
				/>
			{/if}
		</div>
	{:else}
		{#if punishments}<p class="empty-state">{m.empty()}</p>{/if}
	{/each}
	{#each invites as invite (invite.id)}
		<div class="row">
			<span class="grow">{m.invites()} · {label('enum', invite.status)}</span>
			{#if invite.status === 'AVAILABLE' || invite.status === 'PENDING'}
				<Action
					label={m.revoke()}
					confirm
					run={() => api.moderation.revokeInvite(username, invite.id).then(() => load(username))}
				/>
			{/if}
		</div>
	{/each}
</div>
