<script lang="ts">
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import AppBadge from '#lib/components/AppBadge.svelte';
	import VerificationIcon from '#lib/components/VerificationIcon.svelte';
	import type { Profile } from '@hauzdev/js';
	import { affiliation } from '#lib/affiliation.ts';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { hue } from '#lib/text.ts';

	let {
		profile,
		size = 16,
		link = true
	}: {
		profile: Pick<Profile, 'verification' | 'affiliated_by' | 'is_app'>;
		size?: number;
		/** Desligado onde o selo já está dentro de um link ou botão. */
		link?: boolean;
	} = $props();
</script>

{#if profile.verification || profile.affiliated_by || profile.is_app}
	<span class="badges">
		{#if profile.is_app}<AppBadge size={Math.max(10, size - 4)} />{/if}
		{#if profile.verification}
			<VerificationIcon type={profile.verification} {size} />
		{/if}
		{#if profile.affiliated_by}
			{const username = $derived(profile.affiliated_by)}
			{#await affiliation(username) then organization}
				{const title = $derived(m.affiliated_with({ name: organization?.name || username }))}
				<svelte:element
					this={link ? 'a' : 'span'}
					class="mono square"
					style:--h={hue(username)}
					style:--size="{size}px"
					href={link ? href(`/u/${encodeURIComponent(username)}`) : undefined}
					role={link ? undefined : 'img'}
					aria-label={title}
					{title}
				>
					<AvatarContent avatar={organization?.avatar} name={username} size={64} />
				</svelte:element>
			{/await}
		{/if}
	</span>
{/if}

<style>
	.badges {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		vertical-align: middle;
	}
	.square {
		flex: none;
		width: var(--size);
		height: var(--size);
		border-radius: 4px;
		font-size: calc(var(--size) * 0.5);
		line-height: 1;
	}
</style>
