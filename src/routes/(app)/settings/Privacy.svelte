<script lang="ts">
	import type { Audience, ProfilePrivacy } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { distrustDomain, links, loadTrusted } from '#lib/links.svelte.ts';
	import { options } from '#lib/options.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { session } from '#lib/session.svelte.ts';
	import Form from '#lib/components/Form.svelte';
	import Load from '#lib/components/Load.svelte';
	import Action from '#lib/components/Action.svelte';

	const audiences = ['EVERYONE', 'FOLLOWERS', 'FRIENDS', 'BEST_FRIENDS', 'NOBODY'];
	const profile = $derived(session.user!);
</script>

<section class="s-section">
	<p class="s-desc">{m.privacy_desc()}</p>
	<Form
		floating
		button={m.save()}
		fields={[
			{
				name: 'is_private',
				label: m.private_account(),
				type: 'checkbox',
				value: String(profile.is_private)
			},
			{
				name: 'hide_achievements',
				label: m.hide_achievements(),
				type: 'checkbox',
				value: String(profile.hide_achievements)
			},
			{
				name: 'comments_from',
				label: m.comments_from(),
				type: 'select',
				options: options(audiences),
				value: profile.comments_from
			}
		]}
		submit={async (v) => {
			const next: ProfilePrivacy = {
				is_private: v.is_private === 'true',
				comments_from: v.comments_from as Audience,
				// Conta privada já esconde quem se segue: uma opção só.
				hide_follow_relations: v.is_private === 'true',
				hide_achievements: v.hide_achievements === 'true'
			};
			Object.assign(profile, await api.profile.privacy(next));
		}}
	/>
</section>

<section class="s-section">
	<h2>{m.telemetry()}</h2>
	<p class="s-desc">{m.data_desc()}</p>
	<Load load={() => api.me.privacy()}>
		{#snippet children(account)}
			<Form
				floating
				button={m.save()}
				fields={(
					[
						['allow_organization_invites', m.allow_org_invites()],
						['search_engine_indexing', m.indexing()],
						['telemetry_post_opens', m.telemetry_post_opens()],
						['telemetry_comment_opens', m.telemetry_comment_opens()],
						['telemetry_profile_views', m.telemetry_profile_views()],
						['telemetry_community_views', m.telemetry_community_views()],
						['telemetry_activity', m.telemetry_activity()]
					] as const
				).map(([name, label]) => ({
					name,
					label,
					type: 'checkbox' as const,
					value: String(account[name])
				}))}
				submit={(v) =>
					api.me.privacy(
						Object.fromEntries(Object.keys(account).map((key) => [key, v[key] === 'true']))
					)}
			/>
		{/snippet}
	</Load>
</section>

<section class="s-section">
	<h2>{m.trusted_domains()}</h2>
	<p class="s-desc">{m.trusted_domains_desc()}</p>
	<Load load={loadTrusted}>
		{#each links.trusted as domain (domain)}
			<div class="row">
				<span class="grow">{domain}</span>
				<Action label={m.remove()} run={() => distrustDomain(domain)} />
			</div>
		{:else}
			<p class="muted">{m.trusted_domains_empty()}</p>
		{/each}
	</Load>
</section>
