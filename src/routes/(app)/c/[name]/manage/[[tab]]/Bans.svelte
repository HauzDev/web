<script lang="ts">
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { hue } from '#lib/text.ts';
	import Action from '#lib/components/Action.svelte';
	import Load from '#lib/components/Load.svelte';

	let { community }: { community: string } = $props();
</script>

<section class="s-section">
	<p class="s-desc">{m.bans_desc()}</p>
	<Load load={() => api.communities.mod.bans(community)}>
		{#snippet children(bans, reload)}
			<ul class="s-list">
				{#each bans as ban (ban.profile.username)}
					{const username = $derived(ban.profile.username)}
					<li>
						<span class="mono avatar" style:--h={hue(username)}>
							<AvatarContent avatar={ban.profile.avatar} name={username} />
						</span>
						<span class="s-main">
							@{username}
							{#if ban.reason}<small>{ban.reason}</small>{/if}
						</span>
						<Action
							label={m.unban()}
							run={() => api.communities.mod.unban(community, username).then(reload)}
						/>
					</li>
				{:else}
					<li class="s-empty">{m.empty()}</li>
				{/each}
			</ul>
		{/snippet}
	</Load>
</section>

<style>
	.avatar {
		width: 2.2rem;
		height: 2.2rem;
		border-radius: 50%;
		font-size: 0.75rem;
	}
</style>
