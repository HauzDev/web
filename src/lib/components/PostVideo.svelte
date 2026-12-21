<script lang="ts">
	import type { PostVideo } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';

	let { video }: { video: PostVideo } = $props();

	let src = $derived(api.media.videoUrl(video.id, video.format));
</script>

{#if video.animated}
	<!-- Sem áudio: se comporta como um GIF. -->
	<video
		{src}
		width={video.width}
		height={video.height}
		aria-label="GIF"
		autoplay
		loop
		muted
		playsinline
	></video>
{:else}
	<!-- svelte-ignore a11y_media_has_caption -->
	<video
		{src}
		width={video.width}
		height={video.height}
		aria-label={m.video()}
		controls
		playsinline
		preload="metadata"
	></video>
{/if}

<style>
	video {
		display: block;
		width: 100%;
		height: auto;
		max-height: 32rem;
		border-radius: var(--radius);
		background: var(--card);
	}
</style>
