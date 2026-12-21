<script lang="ts">
	import type { Profile } from '@hauzdev/js';
	import { socials } from '#lib/socials.ts';
	import { m } from '#lib/paraglide/messages.js';
	import Check from '@lucide/svelte/icons/check';

	let { profile }: { profile: Profile } = $props();
	const filled = $derived(socials.filter((social) => profile[social.name]));
	let copied = $state('');
</script>

{#if filled.length}
	<div class="row socials">
		{#each filled as social (social.name)}
			{const user = $derived(profile[social.name]!)}
			<button
				type="button"
				aria-label="{m.copy()}: {social.label} {social.prefix}{user}"
				title={copied === social.name ? m.copied() : `${social.label}: ${social.prefix}${user}`}
				onclick={async () => {
					await navigator.clipboard.writeText(user);
					copied = social.name;
				}}
			>
				{#if copied === social.name}
					<Check size={18} aria-hidden="true" />
				{:else}
					<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
						<path d={social.icon.path} />
					</svg>
				{/if}
			</button>
		{/each}
	</div>
{/if}

<style>
	.socials {
		margin-top: 0.75rem;
		gap: 0.5rem;
	}
	button {
		padding: 0;
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
	}
	button:hover {
		color: var(--accent-text);
		background: var(--accent-soft);
	}
</style>
