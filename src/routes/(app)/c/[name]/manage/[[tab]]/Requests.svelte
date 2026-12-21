<script lang="ts">
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import Check from '@lucide/svelte/icons/check';
	import X from '@lucide/svelte/icons/x';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { hue } from '#lib/text.ts';
	import Load from '#lib/components/Load.svelte';
	import IconAction from '#lib/components/IconAction.svelte';

	let { community }: { community: string } = $props();
</script>

<section class="s-section">
	<p class="s-desc">{m.requests_desc()}</p>
	<Load load={() => api.communities.mod.requests(community)}>
		{#snippet children(requests, reload)}
			<ul class="s-list">
				{#each requests as request (request.profile.username)}
					{const username = $derived(request.profile.username)}
					<li>
						<span class="mono avatar" style:--h={hue(username)}>
							<AvatarContent avatar={request.profile.avatar} name={username} />
						</span>
						<span class="s-main">
							{request.profile.name || username}
							<small>@{username}</small>
						</span>
						<IconAction
							icon={Check}
							label={m.approve()}
							run={() => api.communities.mod.approveRequest(community, username).then(reload)}
						/>
						<IconAction
							icon={X}
							label={m.reject()}
							run={() => api.communities.mod.rejectRequest(community, username).then(reload)}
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
