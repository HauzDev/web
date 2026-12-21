<script lang="ts">
	import ImageUpload from '#lib/components/ImageUpload.svelte';
	import { UploadLimit, type Community, type Visibility } from '@hauzdev/js';
	import { loadCommunities } from '#lib/session.svelte.ts';
	import { api } from '#lib/api.ts';
	import { options } from '#lib/options.ts';
	import { m } from '#lib/paraglide/messages.js';
	import Form, { type Values } from '#lib/components/Form.svelte';

	let { community, onchange }: { community: Community; onchange: () => Promise<void> } = $props();

	async function save(values: Values) {
		const description = values.description ?? '';
		const visibility = values.visibility as Visibility;
		// Só vai o que mudou: a visibilidade exige mais permissão que a descrição.
		const changes = {
			...(description !== community.description ? { description } : {}),
			...(visibility !== community.visibility ? { visibility } : {})
		};
		if (!Object.keys(changes).length) return;
		await api.communities.update(community.name, changes);
		await onchange();
	}
</script>

<section class="s-section">
	<p class="s-desc">{m.community_edit_desc()}</p>
	<div class="row">
		<ImageUpload
			label={m.change_avatar()}
			max={UploadLimit.avatar}
			upload={async (file) => {
				await api.communities.setAvatar(community.name, file);
				await Promise.all([onchange(), loadCommunities()]);
			}}
		/>
		<ImageUpload
			label={m.change_banner()}
			max={UploadLimit.banner}
			upload={async (file) => {
				await api.communities.setBanner(community.name, file);
				await onchange();
			}}
		/>
	</div>
	<Form
		floating
		button={m.save()}
		fields={[
			{ name: 'name', label: m.name(), value: community.name, disabled: true },
			{
				name: 'description',
				label: m.description(),
				type: 'textarea',
				value: community.description
			},
			{
				name: 'visibility',
				label: m.visibility(),
				type: 'select',
				options: options(['PUBLIC', 'AUTHED', 'PRIVATE']),
				value: community.visibility
			}
		]}
		submit={save}
	/>
</section>

<style>
	/* A descrição acima do formulário fica sem o recuo negativo de quando há um título. */
	.s-section > p.s-desc {
		margin: 0;
	}
</style>
