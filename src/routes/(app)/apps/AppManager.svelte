<script lang="ts">
	import type { App } from '@hauzdev/js';
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import Badges from '#lib/components/Badges.svelte';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { compact, hue } from '#lib/text.ts';
	import AppSettings from './AppSettings.svelte';

	let {
		app,
		canReset = false,
		onchange
	}: { app: App; canReset?: boolean; onchange: () => Promise<void> } = $props();

	const username = $derived(app.profile.username);
	let open = $state(false);
</script>

<div class="card">
	<div class="row">
		<span class="mono avatar" style:--h={hue(username)}>
			<AvatarContent avatar={app.profile.avatar} name={username} />
		</span>
		<a class="grow head" href={href(`/apps/${username}`)}>
			<strong>{app.profile.name || username}</strong>
			<Badges profile={app.profile} size={14} />
			<small class="muted">
				@{username} · ID {app.id} · {app.public ? m.app_public_short() : m.app_private_short()} ·
				{app.communities === 1
					? m.app_communities_one()
					: m.app_communities({ count: compact(app.communities) })}
			</small>
		</a>
		<button type="button" onclick={() => (open = true)}>{m.manage()}</button>
	</div>
</div>

{#if open}
	<AppSettings {app} {canReset} {onchange} onclose={() => (open = false)} />
{/if}

<style>
	.avatar {
		width: 2.5rem;
		height: 2.5rem;
		border-radius: 50%;
		font-size: 0.8rem;
	}
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		color: inherit;
		text-decoration: none;
	}
	.head small {
		flex-basis: 100%;
	}
</style>
