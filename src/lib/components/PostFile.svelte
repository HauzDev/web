<script lang="ts">
	import Download from '@lucide/svelte/icons/download';
	import type { PostFile } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import CodeBlock from './CodeBlock.svelte';

	let { file }: { file: PostFile } = $props();

	let url = $derived(api.media.fileUrl(file.id));
	// A extensão escolhe o realce.
	let lang = $derived(file.name.split('.').pop()?.toLowerCase() ?? '');

	async function load(address: string) {
		const response = await fetch(address);
		if (!response.ok) throw new Error(String(response.status));
		return response.text();
	}
</script>

<div>
	<div class="row">
		<strong class="grow">{file.name}</strong>
		<a
			href={url}
			download={file.name}
			rel="external"
			aria-label={m.download()}
			title={m.download()}
		>
			<Download size={16} />
		</a>
	</div>
	{#await load(url) then code}
		<CodeBlock {code} {lang} />
	{:catch}
		<p class="error" role="alert">{m.file_unavailable()}</p>
	{/await}
</div>

<style>
	strong {
		overflow-wrap: anywhere;
	}
</style>
