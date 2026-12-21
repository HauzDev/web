<script lang="ts">
	import GitBranch from '@lucide/svelte/icons/git-branch';
	import Trash from '@lucide/svelte/icons/trash';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import Form from '#lib/components/Form.svelte';
	import Load from '#lib/components/Load.svelte';
	import IconAction from '#lib/components/IconAction.svelte';

	let secret = $state<{ secret: string; webhook_url: string }>();

	// A API devolve só o caminho; o GitHub precisa do endereço completo.
	const absolute = (path: string) => new URL(path, location.origin).href;

	// Aceita "dono/repo" ou o endereço colado do navegador ou do git.
	const PATTERN = String.raw`\s*((https?://)?(www\.)?github\.com/|git@github\.com:)?[A-Za-z0-9_.\-]+/[A-Za-z0-9_.\-]+/?\s*`;
	const repositoryName = (value: string) =>
		value
			.replace(/^((https?:\/\/)?(www\.)?github\.com\/|git@github\.com:)/i, '')
			.replace(/\/$/, '')
			.replace(/\.git$/i, '');
</script>

<section class="s-section">
	<p class="s-desc">{m.github_desc()}</p>
	<Load load={() => api.profile.github.list()}>
		{#snippet children(items, reload)}
			<ul class="s-list">
				{#each items as item (item.id)}
					<li>
						<GitBranch size={18} />
						<span class="s-main">
							{item.repository}
							<small><code>{absolute(item.webhook_url)}</code></small>
						</span>
						<IconAction
							icon={Trash}
							label={m.delete()}
							confirm
							run={() => api.profile.github.delete(item.id).then(reload)}
						/>
					</li>
				{:else}
					<li class="s-empty">{m.empty()}</li>
				{/each}
			</ul>
			<Form
				button={m.create()}
				fields={[
					{ name: 'repository', label: m.github_repository(), required: true, pattern: PATTERN }
				]}
				submit={async (v) => {
					secret = await api.profile.github.create({
						repository: repositoryName(v.repository!)
					});
					await reload();
				}}
			/>
			{#if secret}
				<div class="card stack">
					<span>{m.secret_once()}</span>
					<span>{m.github_setup()}</span>
					<code>{absolute(secret.webhook_url)}</code>
					<code>{secret.secret}</code>
				</div>
			{/if}
		{/snippet}
	</Load>
</section>
