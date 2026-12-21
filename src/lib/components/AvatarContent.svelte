<script lang="ts">
	import type { AvatarSize } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { initials } from '#lib/text.ts';

	/** Conteúdo de um .mono: a imagem, ou as iniciais quando não há. */
	let {
		avatar,
		name,
		size = 128
	}: { avatar: string | undefined; name: string | undefined; size?: AvatarSize } = $props();
</script>

{#if avatar}
	<img src={api.media.avatarUrl(avatar, size)} alt="" loading="lazy" decoding="async" />
{:else}
	{initials(name)}
{/if}
