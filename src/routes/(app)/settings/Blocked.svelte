<script lang="ts">
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { hue } from '#lib/text.ts';
	import Action from '#lib/components/Action.svelte';
	import Load from '#lib/components/Load.svelte';
</script>

<section class="s-section">
	<p class="s-desc">{m.blocked_desc()}</p>
	<Load load={() => api.profile.blocks({ limit: 50 })}>
		{#snippet children(items, reload)}
			<ul class="s-list">
				{#each items as item (item.profile.username)}
					<li>
						<span class="mono avatar" style:--h={hue(item.profile.username)}>
							<AvatarContent avatar={item.profile.avatar} name={item.profile.username} />
						</span>
						<span class="s-main">
							{item.profile.name || item.profile.username}
							<small>@{item.profile.username}</small>
						</span>
						<Action
							label={m.unblock()}
							run={() => api.profiles.unblock(item.profile.username).then(reload)}
						/>
					</li>
				{:else}
					<li class="s-empty">{m.empty()}</li>
				{/each}
			</ul>
		{/snippet}
	</Load>
</section>

<section class="s-section">
	<h2>{m.muted_title()}</h2>
	<p class="s-desc">{m.muted_desc()}</p>
	<Load load={() => api.me.feedMutes.list()}>
		{#snippet children(items, reload)}
			<ul class="s-list">
				{#each items as item (item.kind + item.target)}
					<li>
						<span class="s-main">
							{item.kind === 'COMMUNITY' ? 'c/' : item.kind === 'PROFILE' ? '@' : '#'}{item.name}
							{#if item.community}<small>c/{item.community}</small>{/if}
						</span>
						<Action
							label={m.remove()}
							run={() => api.me.feedMutes.remove(item.kind, item.target).then(reload)}
						/>
					</li>
				{:else}
					<li class="s-empty">{m.muted_empty()}</li>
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
