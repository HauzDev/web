<script lang="ts">
	import { UploadLimit } from '@hauzdev/js';
	import { onDestroy } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import type { Picture } from '#lib/picture.ts';

	let { kind, picked = $bindable() }: { kind: 'VIDEO' | 'FILE'; picked: Picture | undefined } =
		$props();

	let error = $state('');

	function choose(event: Event & { currentTarget: HTMLInputElement }) {
		const file = event.currentTarget.files?.[0];
		if (!file) return;
		error = '';
		if (file.size > (kind === 'VIDEO' ? UploadLimit.post : UploadLimit.code)) {
			error = kind === 'VIDEO' ? m.err_VIDEO_TOO_LARGE() : m.err_FILE_TOO_LARGE();
			event.currentTarget.value = '';
			return;
		}
		if (picked) URL.revokeObjectURL(picked.url);
		picked = { file, url: URL.createObjectURL(file) };
	}

	onDestroy(() => picked && URL.revokeObjectURL(picked.url));
</script>

{#if picked && kind === 'VIDEO'}
	<!-- svelte-ignore a11y_media_has_caption -->
	<video src={picked.url} controls playsinline></video>
{/if}
<label class="field">
	<span>{kind === 'VIDEO' ? m.video_hint() : m.code_file_hint()}</span>
	<input
		type="file"
		accept={kind === 'VIDEO' ? 'video/mp4,video/webm,.mov' : null}
		onchange={choose}
	/>
</label>
{#if error}<p class="error" role="alert">{error}</p>{/if}

<style>
	video {
		width: 100%;
		max-height: 20rem;
	}
</style>
