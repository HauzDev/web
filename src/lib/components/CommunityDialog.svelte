<script lang="ts">
	import Search from '@lucide/svelte/icons/search';
	import Modal from '#lib/components/Modal.svelte';
	import { goto } from '$app/navigation';
	import type { CommunityPreset } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { href } from '#lib/nav.ts';
	import { loadCommunities } from '#lib/session.svelte.ts';
	import { errorText, label } from '#lib/text.ts';

	let { onclose }: { onclose: () => void } = $props();

	const presets: CommunityPreset[] = ['BASIC', 'OPEN_SOURCE', 'STUDY', 'PRODUCT', 'GAMEDEV'];
	let name = $state('');
	let preset = $state<CommunityPreset>('BASIC');
	let error = $state('');

	async function attempt(action: () => Promise<unknown>) {
		error = '';
		try {
			await action();
		} catch (cause) {
			error = errorText(cause);
		}
	}

	async function visit(community: string) {
		onclose();
		await goto(href(`/c/${encodeURIComponent(community)}`));
	}

	function create(event: SubmitEvent) {
		event.preventDefault();
		void attempt(async () => {
			const community = await api.communities.create(name, { preset });
			await loadCommunities();
			await visit(community.name);
		});
	}
</script>

<Modal {onclose} title={m.add_community()}>
	<a class="button find" href={href('/search?tab=communities')} onclick={onclose}>
		<Search size={16} />
		{m.find_communities()}
	</a>
	<form class="stack" onsubmit={create}>
		<h3>{m.create_community()}</h3>
		<input
			bind:value={name}
			placeholder={m.name()}
			aria-label={m.name()}
			pattern={'[A-Za-z0-9]{2,30}'}
			required
		/>
		<select bind:value={preset} aria-label={m.preset()}>
			{#each presets as item (item)}<option value={item}>{label('enum', item)}</option>{/each}
		</select>
		<button class="primary">{m.create()}</button>
	</form>
	{#if error}<p class="error" role="alert">{error}</p>{/if}
</Modal>

<style>
	.find {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		padding: 0.55rem 1rem;
		background: var(--card);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		color: var(--text);
		text-decoration: none;
		font-weight: 500;
	}
	.find:hover {
		background: var(--hover);
	}
</style>
