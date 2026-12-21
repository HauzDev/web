<script lang="ts">
	import Trophy from '@lucide/svelte/icons/trophy';
	import type { Achievement } from '@hauzdev/js';
	import { achievementText } from '#lib/achievements.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { date } from '#lib/text.ts';

	let { achievements }: { achievements: Achievement[] } = $props();

	const PREVIEW = 6;
	let all = $state(false);
	let unlocked = $derived(
		achievements
			.filter((item) => item.unlocked_at)
			.sort((a, b) => b.unlocked_at!.localeCompare(a.unlocked_at!))
	);
	// Resumo: as últimas conquistadas e, sobrando lugar, as mais perto de sair.
	const ratio = (item: Achievement) => (item.progress ?? 0) / item.goal;
	let preview = $derived(
		[
			...unlocked,
			...achievements.filter((item) => !item.unlocked_at).sort((a, b) => ratio(b) - ratio(a))
		].slice(0, PREVIEW)
	);
	let shown = $derived(all ? achievements : preview);
</script>

<section class="stack">
	<h3><Trophy size={18} /> {m.achievements()}</h3>
	<span class="muted">
		{m.achievements_unlocked({ count: unlocked.length, total: achievements.length })}
	</span>
	<ul>
		{#each shown as item (item.key)}
			{const text = $derived(achievementText(item.metric, item.tier, item.goal))}
			<li class={[`card tier${item.tier}`, !item.unlocked_at && 'locked']}>
				<span class="medal"><Trophy size={18} /></span>
				<div>
					<strong>{text.name}</strong>
					<small class="muted">{text.goal} · {item.xp} XP</small>
					{#if item.unlocked_at}
						<small class="muted">{date(item.unlocked_at)}</small>
					{:else if item.progress !== undefined}
						<progress max={item.goal} value={Math.min(item.progress, item.goal)}></progress>
						<small class="muted">{Math.min(item.progress, item.goal)}/{item.goal}</small>
					{/if}
				</div>
			</li>
		{/each}
	</ul>
	<button type="button" aria-expanded={all} onclick={() => (all = !all)}>
		{all ? m.show_less() : m.show_all()}
	</button>
</section>

<style>
	h3 {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 1rem 0 0;
		font-size: 1.1rem;
	}
	h3 :global(svg) {
		color: var(--accent);
	}
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
		gap: 0.6rem;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		display: flex;
		gap: 0.7rem;
		padding: 0.75rem;
	}
	li div {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		min-width: 0;
		flex: 1;
	}
	.medal {
		display: grid;
		place-items: center;
		flex: none;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 50%;
		color: #1a120b;
		background: #c98a5a;
	}
	.tier2 .medal {
		background: #c3c9d1;
	}
	.tier3 .medal {
		background: #e8b931;
	}
	.tier4 .medal {
		background: #f74111;
	}
	.locked .medal {
		background: var(--hover);
		color: var(--faint);
	}
	progress {
		width: 100%;
		accent-color: var(--accent);
	}
</style>
