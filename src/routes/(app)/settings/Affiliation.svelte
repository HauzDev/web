<script lang="ts">
	import { paginate } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { idOf } from '#lib/acting.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { loadSession, session } from '#lib/session.svelte.ts';
	import Action from '#lib/components/Action.svelte';
	import Load from '#lib/components/Load.svelte';

	// Agindo como organização, a filiação é a do perfil dela.
	const id = $derived(session.organization ? idOf(session.organization) : undefined);
	const as = $derived(id ? { organization_id: id } : {});

	const load = () =>
		Array.fromAsync(
			paginate((page, limit) => api.profile.affiliation.options({ ...as, page, limit }), {
				limit: 50
			})
		);
</script>

<section class="s-section">
	<h2>{m.affiliation()}</h2>
	<p class="s-desc">{m.affiliation_desc()}</p>
	<Load {load}>
		{#snippet children(options, reload)}
			{const affiliated = $derived(options.some((option) => option.current))}
			{const then = $derived(async (action: Promise<unknown>) => {
				await action;
				await loadSession({ quiet: true });
				await reload();
			})}
			<ul class="s-list">
				{#each options as option (option.organization_id)}
					{const username = $derived(option.profile.username)}
					<li>
						<span class="s-main">
							<strong>{option.profile.name || username}</strong>
							<small>@{username}</small>
						</span>
						{#if option.current}
							<Action
								label={m.affiliation_remove()}
								confirm
								run={() => then(api.profile.affiliation.remove(as))}
							/>
						{:else}
							<Action
								label={m.affiliation_use()}
								run={() =>
									then(
										api.profile.affiliation[affiliated ? 'change' : 'create']({ ...as, username })
									)}
							/>
						{/if}
					</li>
				{:else}
					<li class="s-empty">{m.affiliation_empty()}</li>
				{/each}
			</ul>
		{/snippet}
	</Load>
</section>
