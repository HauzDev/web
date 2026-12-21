<script lang="ts" module>
	export type ModerationAction = 'remove' | 'restore' | 'punish';
</script>

<script lang="ts">
	import Modal from './Modal.svelte';
	import type { Post } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { options } from '#lib/options.ts';
	import { m } from '#lib/paraglide/messages.js';
	import Form from './Form.svelte';

	let {
		post,
		action,
		ondone,
		onclose
	}: {
		post: Post;
		action: ModerationAction;
		ondone: (action: ModerationAction) => unknown;
		onclose: () => unknown;
	} = $props();

	const titles = {
		remove: m.remove_post(),
		restore: m.restore_post(),
		punish: m.punish_author()
	};
	const reason = { name: 'reason', label: m.reason(), required: true };
</script>

<Modal {onclose} title={titles[action]}>
	{#if action === 'punish'}
		<Form
			button={m.punish()}
			fields={[
				{
					name: 'type',
					label: m.type(),
					type: 'select',
					options: options(['WARN', 'SUSPEND', 'BAN'])
				},
				reason,
				{ name: 'duration', label: m.duration(), type: 'number' }
			]}
			submit={async (v) => {
				await api.moderation.punish(post.author.username, {
					type: v.type as 'WARN' | 'SUSPEND' | 'BAN',
					reason: v.reason!,
					...(v.duration ? { duration_minutes: Number(v.duration) } : {})
				});
				await ondone(action);
			}}
		/>
	{:else}
		<Form
			button={titles[action]}
			fields={[reason]}
			submit={async (v) => {
				await (action === 'remove' ? api.moderation.removePost : api.moderation.restorePost)(
					post.id,
					v.reason!
				);
				await ondone(action);
			}}
		/>
	{/if}
</Modal>
