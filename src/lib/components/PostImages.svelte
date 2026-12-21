<script lang="ts">
	import type { PostImage } from '@hauzdev/js';
	import { api } from '#lib/api.ts';

	let { images }: { images: PostImage[] } = $props();
</script>

<div class={['images', images.length === 1 && 'single']}>
	{#each images as image (image.id)}
		<a href={api.media.imageUrl(image.id, image.animated)} target="_blank" rel="external noopener">
			<img
				src={api.media.imageUrl(image.id, image.animated)}
				width={image.width}
				height={image.height}
				alt=""
				loading="lazy"
				decoding="async"
			/>
		</a>
	{/each}
</div>

<style>
	.images {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.25rem;
		border-radius: var(--radius);
		overflow: hidden;
	}
	.single {
		grid-template-columns: 1fr;
	}
	img {
		display: block;
		width: 100%;
		height: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	/* Três imagens: a primeira ocupa a largura toda. */
	a:first-child:nth-last-child(3) {
		grid-column: 1 / -1;
	}
	.single img {
		height: auto;
		max-height: 32rem;
		aspect-ratio: auto;
		object-fit: contain;
	}
</style>
