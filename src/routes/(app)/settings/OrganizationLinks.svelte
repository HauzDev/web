<script lang="ts">
	import { paginate, type OrganizationLink } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import Action from '#lib/components/Action.svelte';
	import Form from '#lib/components/Form.svelte';
	import Load from '#lib/components/Load.svelte';
	import { loadSession } from '#lib/session.svelte.ts';

	let { id }: { id: string } = $props();

	const all = (list: typeof api.organizations.organizations.list) =>
		Array.fromAsync(paginate((page, limit) => list(id, { page, limit }), { limit: 50 }));

	async function load() {
		const [members, memberships] = await Promise.all([
			all(api.organizations.organizations.list),
			all(api.organizations.memberships.list)
		]);
		return { members, memberships };
	}
</script>

{#snippet row(link: OrganizationLink)}
	<span class="s-main">
		<a href={href(`/u/${encodeURIComponent(link.username)}`)}><strong>@{link.username}</strong></a>
		{#if link.status === 'pending'}<small>{m.enum_PENDING()}</small>{/if}
	</span>
{/snippet}

<Load {load}>
	{#snippet children({ members, memberships }, reload)}
		<section class="s-section">
			<h2>{m.member_organizations()}</h2>
			<ul class="s-list">
				{#each members as link (link.organization_id)}
					<li>
						{@render row(link)}
						<Action
							label={m.remove()}
							confirm
							run={() => api.organizations.organizations.remove(id, link.username).then(reload)}
						/>
					</li>
				{:else}
					<li class="s-empty">{m.nothing_found()}</li>
				{/each}
			</ul>
			<div class="card">
				<Form
					title={m.invite_organization()}
					button={m.send()}
					fields={[{ name: 'username', label: m.username(), prefix: '@', required: true }]}
					submit={(v) =>
						api.organizations.organizations.invite(id, v.username!.replace(/^@/, '')).then(reload)}
				/>
			</div>
		</section>
		<section class="s-section">
			<h2>{m.memberships()}</h2>
			<ul class="s-list">
				{#each memberships as link (link.organization_id)}
					<li>
						{@render row(link)}
						{#if link.status === 'pending'}
							<Action
								label={m.accept()}
								primary
								run={() =>
									api.organizations.memberships
										.accept(id, link.username)
										.then(() => loadSession({ quiet: true }))
										.then(reload)}
							/>
						{/if}
						<Action
							label={link.status === 'pending' ? m.decline() : m.leave()}
							confirm
							run={() => api.organizations.memberships.leave(id, link.username).then(reload)}
						/>
					</li>
				{:else}
					<li class="s-empty">{m.nothing_found()}</li>
				{/each}
			</ul>
		</section>
	{/snippet}
</Load>
