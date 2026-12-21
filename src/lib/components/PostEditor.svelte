<script lang="ts">
	import { untrack } from 'svelte';
	import type { NewFragment, Post } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText } from '#lib/text.ts';
	import { emojiInput } from '#lib/emoji.ts';
	import MarkdownInput from './MarkdownInput.svelte';
	import Fragment from './Fragment.svelte';

	let {
		post,
		onsave,
		oncancel
	}: { post: Post; onsave: (post: Post) => unknown; oncancel: () => void } = $props();

	const initial = untrack(() => post);
	const fragments = initial.fragments ?? [];
	// Enviar o conteúdo substitui todos os blocos: com enquete ou evento, só o título é editável.
	const onlyText = fragments.every((item) => item.type !== 'POLL' && item.type !== 'EVENT');

	let title = $state(initial.title ?? '');
	let texts = $state(fragments.map((item) => (item.type === 'TEXT' ? item.content : '')));
	let busy = $state(false);
	let error = $state('');
	let empty = $derived(
		onlyText && fragments.some((item, index) => item.type === 'TEXT' && !texts[index]?.trim())
	);

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		busy = true;
		error = '';
		try {
			// Imagens, vídeos e arquivos são reenviados pelos ids, para continuarem na postagem.
			const data = fragments.flatMap((item, index): NewFragment[] =>
				item.type === 'IMAGE'
					? [{ type: 'IMAGE', pid: item.images.map((image) => image.id) }]
					: item.type === 'VIDEO' || item.type === 'FILE'
						? [{ type: item.type, pid: [item.attachment.id] }]
						: item.type === 'TEXT'
							? [{ type: 'TEXT', content: texts[index]!.trim() }]
							: []
			);
			await api.posts.update(initial.id, {
				...(initial.parent_id ? {} : { title: title.trim() }),
				...(onlyText && data.length ? { data } : {})
			});
			await onsave(await api.posts.get(initial.id));
		} catch (cause) {
			error = errorText(cause);
		}
		busy = false;
	}
</script>

<form class="stack" onsubmit={submit}>
	{#if !initial.parent_id}
		<input {@attach emojiInput} bind:value={title} placeholder={m.title()} aria-label={m.title()} />
	{/if}
	{#if onlyText}
		{#each texts.keys() as index (index)}
			{const item = $derived(fragments[index]!)}
			{#if item.type === 'TEXT'}
				<MarkdownInput bind:value={texts[index]} label={m.edit()} />
			{:else}
				<Fragment postId={initial.id} fragment={item} />
			{/if}
		{/each}
	{/if}
	{#if error}<p class="error" role="alert">{error}</p>{/if}
	<div class="row actions">
		<button type="button" class="ghost" onclick={oncancel}>{m.cancel()}</button>
		<button class="primary" disabled={busy || empty}>{m.save()}</button>
	</div>
</form>

<style>
	.actions {
		justify-content: flex-end;
	}
</style>
