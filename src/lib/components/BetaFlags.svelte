<script lang="ts">
	import { BETA_FLAGS, type BetaFlag } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { label } from '#lib/text.ts';
	import Action from './Action.svelte';
	import Load from './Load.svelte';

	let affected = $state<number>();

	async function change(flag: BetaFlag, give: boolean, reload: () => unknown) {
		affected = undefined;
		const result = give
			? await api.moderation.grantBetaFlagToAll(flag)
			: await api.moderation.revokeBetaFlagFromAll(flag);
		affected = result.affected;
		await reload();
	}
</script>

<div class="card stack">
	<strong>{m.beta_flags()}</strong>
	<small class="muted">{m.beta_flags_hint()}</small>
	<Load load={() => api.moderation.betaFlags()}>
		{#snippet children(items, reload)}
			{#each BETA_FLAGS as flag (flag)}
				{const count = $derived(items.find((item) => item.flag === flag)?.count ?? 0)}
				<div class="stack">
					<span>
						{label('enum', flag)} · {count === 1
							? m.beta_flag_count_one()
							: m.beta_flag_count({ count })}
					</span>
					<Action label={m.beta_flag_grant_all()} run={() => change(flag, true, reload)} confirm />
					<Action
						label={m.beta_flag_revoke_all()}
						run={() => change(flag, false, reload)}
						confirm
					/>
				</div>
			{/each}
		{/snippet}
	</Load>
	{#if affected !== undefined}
		<small class="muted" role="status">
			{affected === 1 ? m.beta_flag_affected_one() : m.beta_flag_affected({ count: affected })}
		</small>
	{/if}
</div>
