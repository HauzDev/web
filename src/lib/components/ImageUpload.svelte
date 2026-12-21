<script module lang="ts">
	export const imageTypes = 'image/png,image/jpeg,image/gif,image/webp,image/avif';
</script>

<script lang="ts">
	import ImageUp from '@lucide/svelte/icons/image-up';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText } from '#lib/text.ts';

	let {
		label,
		max,
		upload
	}: { label: string; max: number; upload: (file: File) => Promise<unknown> } = $props();

	let input = $state<HTMLInputElement>();
	let busy = $state(false);
	let error = $state('');

	async function choose() {
		const file = input?.files?.[0];
		if (!file) return;
		error = '';
		if (file.size > max) error = m.err_IMAGE_TOO_LARGE();
		else {
			busy = true;
			try {
				await upload(file);
			} catch (cause) {
				error = errorText(cause);
			}
			busy = false;
		}
		// Permite escolher o mesmo arquivo de novo.
		input!.value = '';
	}
</script>

<div>
	<button type="button" disabled={busy} onclick={() => input?.click()}>
		<ImageUp size={16} />
		{busy ? m.loading() : label}
	</button>
	<input bind:this={input} type="file" accept={imageTypes} hidden onchange={choose} />
	{#if error}<p class="error" role="alert">{error}</p>{/if}
</div>

<style>
	button :global(svg) {
		vertical-align: -3px;
	}
</style>
