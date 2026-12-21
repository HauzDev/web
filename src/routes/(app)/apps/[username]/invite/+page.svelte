<script lang="ts">
	import { CommunityPermission, hasPermission } from '@hauzdev/js';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { api } from '#lib/api.ts';
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import Badges from '#lib/components/Badges.svelte';
	import Form from '#lib/components/Form.svelte';
	import Load from '#lib/components/Load.svelte';
	import Page from '#lib/components/Page.svelte';
	import { href } from '#lib/nav.ts';
	import { flags } from '#lib/options.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { requireLogin, session } from '#lib/session.svelte.ts';
	import { track } from '#lib/telemetry.ts';
	import Mentions from '#lib/components/Mentions.svelte';
	import { compact, hue } from '#lib/text.ts';

	/** Soma das permissões dos meus cargos em cada comunidade onde posso gerenciar apps. */
	async function load() {
		const [view, full] = await Promise.all([
			api.apps.getByUsername(username),
			api.profiles.get(username)
		]);
		const masks: Record<string, number> = {};
		await Promise.all(
			session.communities.map(async (item) => {
				try {
					const mine = (await api.communities.get(item.name)).me?.roles ?? [];
					if (!mine.length) return;
					const roles = await api.communities.roles.list(item.name);
					const mask = roles
						.filter((role) => mine.includes(role.id))
						.reduce((total, role) => total | role.permissions, 0);
					if (hasPermission(mask, CommunityPermission.ManageApps)) masks[item.name] = mask;
				} catch {
					// sem acesso a esta comunidade: fica fora da lista
				}
			})
		);
		return { view, masks, full };
	}
	let chosen = $state<string>();

	const username = $derived(page.params.username ?? '');
	$effect(() => track({ type: 'page', name: 'apps/invite' }));
	$effect(() => {
		if (session.status !== 'ready') requireLogin();
	});
</script>

{#key username}
	<Load {load}>
		{#snippet children({ view, masks, full })}
			{const app = $derived(view.app)}
			{const names = $derived(Object.keys(masks))}
			{const allowed = $derived((community: string | undefined) =>
				community ? (masks[community] ?? 0) : 0
			)}
			{const shown = $derived((community: string | undefined) =>
				flags(CommunityPermission)
					.filter((flag) => (app.permissions & flag.bit) !== 0)
					.map((flag) => ({
						...flag,
						disabled: (allowed(community) & flag.bit) === 0
					}))
			)}
			<Page title={m.install_app()}>
				<section class="hero" style:--h={hue(username)}>
					<div
						class="cover"
						style:background={full.banner
							? `center / cover url(${api.media.imageUrl(full.banner)})`
							: undefined}
					></div>
					<div class="identity">
						<span class="mono avatar" style:--h={hue(username)}>
							<AvatarContent avatar={app.profile.avatar} name={username} size={256} />
						</span>
						<div class="names">
							<h2>
								{app.profile.name || username}
								<Badges
									profile={{
										...app.profile,
										affiliated_by: app.profile.affiliated_by ?? app.organization
									}}
									size={18}
								/>
							</h2>
							<span class="muted">@{username}</span>
						</div>
					</div>
					{#if app.profile.bio}<p class="bio"><Mentions text={app.profile.bio} /></p>{/if}
					<div class="row counts">
						<span class="muted">
							{m.installed_in_label()} <strong>{compact(app.communities)}</strong>
							{m.communities()}
						</span>
					</div>
					<div class="install stack">
						{#if !view.can_install}
							<p class="muted">{m.app_private_notice()}</p>
						{:else if session.status === 'ready'}
							{const current = $derived(chosen && names.includes(chosen) ? chosen : names[0])}
							<div class="picker">
								<span class="label">{m.install_in()}</span>
								<div class="options" role="radiogroup" aria-label={m.install_in()}>
									{#each names as name (name)}
										{const item = $derived(session.communities.find((c) => c.name === name))}
										<button
											type="button"
											role="radio"
											aria-checked={current === name}
											class={[current === name && 'primary']}
											onclick={() => (chosen = name)}
										>
											<span class="mono icon" style:--h={hue(name)}>
												<AvatarContent avatar={item?.avatar} {name} size={64} />
											</span>
											{name}
										</button>
									{/each}
								</div>
							</div>
							<Form
								button={m.install_app()}
								fields={[
									...(shown(current).some((flag) => !flag.disabled)
										? [
												{
													name: 'permissions',
													label: m.app_permissions(),
													type: 'flags' as const,
													value: String(app.permissions),
													// Só as que a organização do app pediu; as que você não tem ficam desabilitadas.
													flags: shown(current)
												}
											]
										: [])
								]}
								submit={async (v) => {
									await api.communities.apps.install(current!, app.id, {
										permissions: Number(v.permissions ?? 0) & allowed(current)
									});
									await goto(href(`/c/${encodeURIComponent(current!)}/manage/apps`));
								}}
							/>
						{/if}
					</div>
				</section>
			</Page>
		{/snippet}
	</Load>
{/key}

<style>
	.hero {
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		padding: 0 1.5rem 1.5rem;
	}
	.cover {
		height: 7rem;
		margin: 0 -1.5rem;
		border-radius: var(--radius-lg) var(--radius-lg) 0 0;
		background:
			radial-gradient(circle at 20% 0%, hsl(var(--h) 70% 45% / 0.55), transparent 60%),
			linear-gradient(
				120deg,
				light-dark(hsl(var(--h) 60% 85%), hsl(var(--h) 45% 18%)),
				color-mix(in srgb, var(--accent) 20%, transparent)
			);
	}
	.identity {
		display: flex;
		align-items: flex-start;
		gap: 1rem;
		margin-top: -2.5rem;
		flex-wrap: wrap;
	}
	.avatar {
		flex: none;
		width: 5.5rem;
		height: 5.5rem;
		border-radius: 50%;
		font-size: 1.8rem;
		border: 4px solid var(--surface);
	}
	.names {
		flex: 1 1 auto;
		min-width: 0;
		max-width: calc(100% - 6.5rem);
		overflow-wrap: anywhere;
		padding-top: 3.1rem;
	}
	.install {
		margin-top: 1rem;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.picker {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.options {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.options button {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		max-width: 100%;
		overflow-wrap: anywhere;
	}
	.icon {
		flex: none;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		overflow: hidden;
		font-size: 0.8rem;
	}
	h2 {
		margin: 0;
		font-size: 1.5rem;
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
</style>
