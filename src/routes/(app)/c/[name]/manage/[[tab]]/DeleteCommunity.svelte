<script lang="ts">
	import { goto } from '$app/navigation';
	import { api } from '#lib/api.ts';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { loadCommunities } from '#lib/session.svelte.ts';
	import Form from '#lib/components/Form.svelte';
	import Modal from '#lib/components/Modal.svelte';

	let { community }: { community: string } = $props();
	let open = $state(false);
</script>

<section class="s-section danger">
	<h2>{m.danger_zone()}</h2>
	<p class="s-desc">{m.delete_community_desc()}</p>
	<div class="row">
		<button type="button" onclick={() => (open = true)}>{m.delete_community()}</button>
	</div>
</section>

{#if open}
	<Modal onclose={() => (open = false)} title={m.delete_community()}>
		<p class="s-desc">{m.delete_community_desc()}</p>
		<Form
			button={m.delete_community()}
			fields={[{ name: 'password', label: m.password(), type: 'password', required: true }]}
			submit={async (v) => {
				await api.communities.delete(community, { password: v.password! });
				await loadCommunities();
				await goto(href('/app'));
			}}
		/>
	</Modal>
{/if}

<style>
	.danger {
		padding: 1.25rem;
		border: 1px solid color-mix(in srgb, var(--danger) 45%, transparent);
		border-radius: var(--radius-lg);
		background: var(--danger-soft);
	}
	.danger :global(button) {
		background: var(--danger);
		border-color: var(--danger);
		color: var(--on-danger);
		font-weight: 600;
	}
</style>
