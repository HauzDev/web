<script lang="ts">
	import { confirmAction } from '#lib/feedback.svelte.ts';
	import type { App } from '@hauzdev/js';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import Flag from '@lucide/svelte/icons/flag';
	import Link from '@lucide/svelte/icons/link';
	import Plus from '@lucide/svelte/icons/plus';
	import Settings from '@lucide/svelte/icons/settings';
	import BadgeCheck from '@lucide/svelte/icons/badge-check';
	import ReportDialog from '#lib/components/ReportDialog.svelte';
	import { popover } from '#lib/a11y.ts';
	import Ban from '@lucide/svelte/icons/ban';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import Action from '#lib/components/Action.svelte';
	import Lock from '@lucide/svelte/icons/lock';
	import { page } from '$app/state';
	import { api } from '#lib/api.ts';
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import Form from '#lib/components/Form.svelte';
	import Load from '#lib/components/Load.svelte';
	import Mentions from '#lib/components/Mentions.svelte';
	import Modal from '#lib/components/Modal.svelte';
	import Page from '#lib/components/Page.svelte';
	import Badges from '#lib/components/Badges.svelte';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { session } from '#lib/session.svelte.ts';
	import { track } from '#lib/telemetry.ts';
	import { compact, hue } from '#lib/text.ts';
	import AppActivity from './AppActivity.svelte';

	const username = $derived(page.params.username ?? '');
	$effect(() => track({ type: 'page', name: 'apps/view' }));

	let verifying = $state<'grant' | 'revoke'>();
	let menu = $state(false);
	let reporting = $state(false);
	let copied = $state(false);

	async function copyLink() {
		menu = false;
		await navigator.clipboard.writeText(
			new URL(href(`/apps/${username}`), window.location.href).href
		);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}

	const title = (app: App) => app.profile.name || app.profile.username;
</script>

{#key username}
	<Load
		load={async () => {
			const view = await api.apps.getByUsername(username);
			const [relation, full] = await Promise.all([
				session.status === 'ready' ? api.profiles.myRelation(username).catch(() => null) : null,
				api.profiles.get(username)
			]);
			return { view, relation, full };
		}}
	>
		{#snippet children({ view, relation, full }, reload)}
			{const app = $derived(view.app)}
			<Page title={title(app)}>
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
								{title(app)}
								<Badges
									profile={{
										...app.profile,
										affiliated_by: app.profile.affiliated_by ?? app.organization
									}}
									size={18}
								/>
								{#if !app.public}
									<span
										class="muted"
										title={m.app_private_notice()}
										aria-label={m.app_private_notice()}
									>
										<Lock size={16} />
									</span>
								{/if}
							</h2>
							<span class="muted">@{username}</span>
						</div>
						<div class="side">
							{#if relation}
								<span class="follow">
									{#if !relation.you_follow}
										<Action
											label={m.follow()}
											primary
											run={() => api.profiles.follow(username).then(reload)}
										/>
									{:else}
										<Action
											label={relation.you_follow === 'pending' ? m.requested() : m.following()}
											run={() => api.profiles.unfollow(username).then(reload)}
										/>
									{/if}
								</span>
							{/if}
							<span class="tools">
								{#if view.can_install}
									<a
										class="button primary"
										href={href(`/apps/${username}/invite`)}
										title={m.install_app()}
										aria-label={m.install_app()}
									>
										<Plus size={18} />
									</a>
								{/if}
								<div class="menu">
									{#if copied}<small class="muted" role="status">{m.link_copied()}</small>{/if}
									<button
										type="button"
										class="ghost"
										aria-label={m.more_options()}
										title={m.more_options()}
										aria-expanded={menu}
										onclick={() => (menu = !menu)}
									>
										<Ellipsis size={18} />
									</button>
									{#if menu}
										<div class="dropdown" {@attach popover(() => (menu = false))}>
											{#if app.organization && session.organizations.some((o) => o.profile.username === app.organization)}
												<a class="item" href={href(`/apps/?organization=${app.organization}`)}>
													<Settings size={16} />
													{m.manage_app()}
												</a>
											{/if}
											<button type="button" onclick={copyLink}>
												<Link size={16} />
												{m.copy_link()}
											</button>
											{#if relation}
												<button
													type="button"
													class="error"
													onclick={async () => {
														menu = false;
														if (
															!full.blocked_by_you &&
															!(await confirmAction(m.block(), { action: m.block() }))
														)
															return;
														void (
															full.blocked_by_you
																? api.profiles.unblock(username)
																: api.profiles.block(username)
														).then(reload);
													}}
												>
													{#if full.blocked_by_you}<CircleCheck size={16} />
														{m.unblock()}{:else}<Ban size={16} /> {m.block()}{/if}
												</button>
											{/if}
											{#if session.status === 'ready'}
												<button
													type="button"
													class="error"
													onclick={() => {
														menu = false;
														reporting = true;
													}}
												>
													<Flag size={16} />
													{m.report()}
												</button>
											{/if}
											{#if session.staff}
												<button
													type="button"
													onclick={() => {
														menu = false;
														verifying = app.verified ? 'revoke' : 'grant';
													}}
												>
													<BadgeCheck size={16} />
													{app.verified ? m.app_verification_revoke() : m.app_verification_grant()}
												</button>
											{/if}
										</div>
									{/if}
								</div>
							</span>
						</div>
					</div>
					{#if app.profile.bio}<p class="bio"><Mentions text={app.profile.bio} /></p>{/if}
					<div class="row counts">
						<span class="muted">
							<strong>{compact(app.communities)}</strong>
							{m.communities()}
						</span>
						<span class="muted">
							<strong>{compact(full.followers_count)}</strong>
							{m.followers()}
						</span>
					</div>
				</section>

				<AppActivity {username} />

				{#if reporting}
					<ReportDialog
						subject={`@${username}`}
						submit={(report) => api.profiles.report(username, report)}
						onclose={() => (reporting = false)}
					/>
				{/if}

				{#if verifying}
					<Modal
						title={verifying === 'grant' ? m.app_verification_grant() : m.app_verification_revoke()}
						onclose={() => (verifying = undefined)}
					>
						<Form
							button={m.save()}
							fields={[{ name: 'reason', label: m.reason(), type: 'textarea', required: true }]}
							submit={async (v) => {
								await (verifying === 'grant'
									? api.moderation.grantAppVerification(app.id, v.reason!)
									: api.moderation.revokeAppVerification(app.id, v.reason!));
								verifying = undefined;
								await reload();
							}}
						/>
					</Modal>
				{/if}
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
	h2 {
		margin: 0;
		font-size: 1.5rem;
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.side {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-left: auto;
		align-self: flex-end;
		margin-bottom: 0.4rem;
	}
	.tools {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.bio {
		margin: 1rem 0 0;
		white-space: pre-wrap;
	}
	.counts {
		margin-top: 0.75rem;
	}
	.tools a.button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		min-height: 2.25rem;
		padding: 0.45rem 1rem;
		border: 1px solid var(--accent);
		border-radius: var(--radius);
		font-size: 0.9rem;
		text-decoration: none;
		white-space: nowrap;
	}
	.menu {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.dropdown {
		position: absolute;
		top: calc(100% + 0.25rem);
		right: 0;
		z-index: 4;
		width: 15rem;
		display: flex;
		flex-direction: column;
		padding: 0.35rem;
		background: var(--surface);
		border: 1px solid var(--line-strong);
		border-radius: 12px;
		box-shadow: var(--shadow);
	}
	.dropdown .item {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		padding: 0.5rem 0.75rem;
		border-radius: var(--radius);
		color: inherit;
		text-decoration: none;
	}
	.dropdown .item:hover {
		background: var(--hover);
	}
	.dropdown button {
		justify-content: flex-start;
		gap: 0.55rem;
		background: none;
		border: 0;
	}
	.dropdown button:hover {
		background: var(--hover);
	}
</style>
