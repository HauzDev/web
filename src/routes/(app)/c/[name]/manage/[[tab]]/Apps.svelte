<script lang="ts">
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import X from '@lucide/svelte/icons/x';
	import { api } from '#lib/api.ts';
	import Badges from '#lib/components/Badges.svelte';
	import IconAction from '#lib/components/IconAction.svelte';
	import Load from '#lib/components/Load.svelte';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { hue } from '#lib/text.ts';

	let { community }: { community: string } = $props();
	let refresh = $state(0);
</script>

<section class="s-section">
	<h2>{m.installed_apps()}</h2>
	<p class="s-desc">{m.installed_apps_desc()}</p>
	<Load load={() => api.communities.apps.list(community)} {refresh}>
		{#snippet children(apps, reload)}
			<ul class="s-list">
				{#each apps as app (app.id)}
					{const username = $derived(app.profile.username)}
					<li>
						<span class="mono avatar" style:--h={hue(username)}>
							<AvatarContent avatar={app.profile.avatar} name={username} />
						</span>
						<a class="s-main" href={href(`/apps/${username}`)}>
							<span>
								{app.profile.name || username}
								<Badges profile={app.profile} size={14} />
							</span>
							<small>@{username} · ID {app.id}</small>
						</a>
						<IconAction
							icon={X}
							label={m.uninstall()}
							confirm
							run={() => api.communities.apps.uninstall(community, app.id).then(reload)}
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
	a.s-main {
		color: inherit;
		text-decoration: none;
	}
</style>
