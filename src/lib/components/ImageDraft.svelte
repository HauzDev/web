<script lang="ts">
	import X from '@lucide/svelte/icons/x';
	import { UploadLimit } from '@hauzdev/js';
	import { onDestroy } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import type { Picture } from '#lib/picture.ts';
	import { imageTypes } from './ImageUpload.svelte';

	let { pictures = $bindable() }: { pictures: Picture[] } = $props();

	function add(event: Event & { currentTarget: HTMLInputElement }) {
		const room = UploadLimit.fragmentImages - pictures.length;
		for (const file of [...(event.currentTarget.files ?? [])].slice(0, room))
			pictures.push({ file, url: URL.createObjectURL(file) });
		event.currentTarget.value = '';
	}

	function remove(index: number) {
		for (const picture of pictures.splice(index, 1)) URL.revokeObjectURL(picture.url);
	}

	// Mover o bloco não o recria; só some ao ser removido ou ao fechar o formulário.
	onDestroy(() => pictures.forEach((picture) => URL.revokeObjectURL(picture.url)));
</script>

<div class="row">
	{#each pictures as picture, index (picture.url)}
		<div class="thumb">
			<img src={picture.url} alt={picture.file.name} />
			<button
				type="button"
				aria-label={m.remove()}
				title={m.remove()}
				onclick={() => remove(index)}
			>
				<X size={14} />
			</button>
		</div>
	{/each}
</div>
<label class="field">
	<span>{m.images_hint()}</span>
	<input
		type="file"
		accept={imageTypes}
		multiple
		disabled={pictures.length >= UploadLimit.fragmentImages}
		onchange={add}
	/>
</label>

<style>
	.thumb {
		position: relative;
	}
	img {
		display: block;
		width: 6rem;
		height: 6rem;
		object-fit: cover;
		border-radius: var(--radius);
	}
	button {
		position: absolute;
		top: 0.2rem;
		right: 0.2rem;
		padding: 0.2rem;
		line-height: 0;
	}
</style>
