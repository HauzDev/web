<script lang="ts">
	import { activeSlot } from '#lib/accounts.ts';
	import { switchTo } from '#lib/switch.ts';
	import { api } from '#lib/api.ts';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import HoldButton from '#lib/components/HoldButton.svelte';
	import PasswordDialog from '#lib/components/PasswordDialog.svelte';

	let { id }: { id: string } = $props();
	let asking = $state(false);
</script>

<section class="s-section danger">
	<h2>{m.danger_zone()}</h2>
	<p class="s-desc">{m.delete_organization_desc()}</p>
	<div class="row">
		<HoldButton onhold={() => (asking = true)}>{m.delete_organization()}</HoldButton>
	</div>
</section>

{#if asking}
	<PasswordDialog
		label={m.delete_organization()}
		onclose={() => (asking = false)}
		onsubmit={async (password) => {
			await api.organizations.delete(id, { password });
			// Volta a agir como a pessoa e remonta, para a organização sumir de todo lugar.
			await switchTo(activeSlot(), href('/app'), null);
		}}
	/>
{/if}

<style>
	.danger {
		padding: 1.25rem;
		border: 1px solid color-mix(in srgb, var(--danger) 45%, transparent);
		border-radius: var(--radius-lg);
		background: var(--danger-soft);
	}
</style>
