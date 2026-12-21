<script lang="ts">
	import Monitor from '@lucide/svelte/icons/monitor';
	import LogOut from '@lucide/svelte/icons/log-out';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { date } from '#lib/text.ts';
	import Action from '#lib/components/Action.svelte';
	import Load from '#lib/components/Load.svelte';
	import IconAction from '#lib/components/IconAction.svelte';
</script>

<section class="s-section">
	<p class="s-desc">{m.sessions_desc()}</p>
	<Load load={() => api.sessions.list()}>
		{#snippet children(sessions, reload)}
			<ul class="s-list">
				{#each sessions.toSorted((a, b) => Number(b.current ?? false) - Number(a.current ?? false)) as item (item.id)}
					<li>
						<Monitor size={20} />
						<span class="s-main">
							{item.user_agent}
							{#if item.current}<strong class="current">{m.current_session()}</strong>{/if}
							<small>{item.user_ip} · {date(item.last_used)}</small>
						</span>
						{#if !item.current}
							<IconAction
								icon={LogOut}
								label={m.end_session()}
								confirm
								run={() => api.sessions.delete(item.id).then(reload)}
							/>
						{/if}
					</li>
				{/each}
			</ul>
			<div class="row">
				<Action
					label={m.end_others()}
					confirm
					run={() => api.sessions.deleteOthers().then(reload)}
				/>
			</div>
		{/snippet}
	</Load>
</section>

<style>
	.current {
		margin-left: 0.5rem;
		font-size: 0.72rem;
		color: var(--accent);
	}
</style>
