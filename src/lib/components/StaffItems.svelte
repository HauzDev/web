<script lang="ts">
	import BadgeCheck from '@lucide/svelte/icons/badge-check';
	import BadgeX from '@lucide/svelte/icons/badge-x';
	import Flask from '@lucide/svelte/icons/flask-conical';
	import Gavel from '@lucide/svelte/icons/gavel';
	import Pause from '@lucide/svelte/icons/circle-pause';
	import Ticket from '@lucide/svelte/icons/ticket';
	import Trash from '@lucide/svelte/icons/trash';
	import UserCog from '@lucide/svelte/icons/user-cog';
	import { m } from '#lib/paraglide/messages.js';
	import { openStaff } from '#lib/staff.svelte.ts';

	/** Os botões de moderação de um menu suspenso; só a equipe deve recebê-los. */
	let {
		target,
		verified,
		onchange,
		onchoose
	}: {
		target: { username: string } | { community: string };
		verified: boolean;
		onchange?: () => unknown;
		onchoose: () => unknown;
	} = $props();

	function open(action: string) {
		// Lê as props antes de fechar o menu: `target` vem do estado dele e some junto.
		const request = { ...target, action, onchange } as Parameters<typeof openStaff>[0];
		onchoose();
		openStaff(request);
	}
</script>

{#if 'username' in target}
	<button type="button" class="error" onclick={() => open('punish')}>
		<Gavel size={16} />
		{m.punish()}
	</button>
	<button type="button" onclick={() => open('role')}>
		<UserCog size={16} />
		{m.platform_role()}
	</button>
	<button type="button" onclick={() => open('invites')}>
		<Ticket size={16} />
		{m.give_invites()}
	</button>
	<button type="button" onclick={() => open('beta')}>
		<Flask size={16} />
		{m.beta_flag_give()}
	</button>
{/if}
<button type="button" onclick={() => open(verified ? 'unverify' : 'verify')}>
	{#if verified}
		<BadgeX size={16} />
		{m.revoke_verification()}
	{:else}
		<BadgeCheck size={16} />
		{m.grant_verification()}
	{/if}
</button>
{#if 'community' in target}
	<button type="button" class="error" onclick={() => open('suspend')}>
		<Pause size={16} />
		{m.suspend()}
	</button>
	<button type="button" class="error" onclick={() => open('delete')}>
		<Trash size={16} />
		{m.delete_community()}
	</button>
{/if}
