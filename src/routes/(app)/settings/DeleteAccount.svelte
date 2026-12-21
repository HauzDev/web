<script lang="ts">
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { session } from '#lib/session.svelte.ts';
	import HoldButton from '#lib/components/HoldButton.svelte';
	import PasswordDialog from '#lib/components/PasswordDialog.svelte';

	let asking = $state(false);
</script>

<section class="s-section danger">
	<h2>{m.danger_zone()}</h2>
	<p class="s-desc">{m.delete_account_desc()}</p>
	<div class="row">
		<HoldButton onhold={() => (asking = true)}>{m.delete_account()}</HoldButton>
	</div>
</section>

{#if asking}
	<PasswordDialog
		label={m.delete_account()}
		onclose={() => (asking = false)}
		onsubmit={async (password) => {
			await api.me.deleteAccount({ password });
			session.status = 'guest';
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
	.danger :global(button.hold) {
		background: var(--danger);
		border-color: var(--danger);
		color: var(--on-danger);
	}
</style>
