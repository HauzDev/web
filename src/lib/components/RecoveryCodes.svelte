<script lang="ts">
	import Download from '@lucide/svelte/icons/download';
	import { m } from '#lib/paraglide/messages.js';

	let {
		codes,
		saved = $bindable(),
		hint
	}: {
		codes: string[];
		/** Quando definido, mostra a caixa "Eu já guardei os códigos". */
		saved?: boolean;
		hint?: string;
	} = $props();

	function download() {
		const text = `${m.recovery_file_title()}\n\n${codes.join('\n')}\n`;
		const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
		const link = document.createElement('a');
		link.href = url;
		link.download = 'hauz-recovery-codes.txt';
		link.click();
		URL.revokeObjectURL(url);
	}
</script>

<div class="stack">
	<p>{hint ?? m.recovery_codes_hint()}</p>
	<ul class="codes">
		{#each codes as code (code)}<li>{code}</li>{/each}
	</ul>
	<button type="button" onclick={download}>
		<Download size={16} />
		{m.recovery_codes_download()}
	</button>
	{#if saved !== undefined}
		<label class="row">
			<input type="checkbox" bind:checked={saved} />
			<span>{m.recovery_codes_saved()}</span>
		</label>
	{/if}
</div>

<style>
	.codes {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 0.25rem 1rem;
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: monospace;
	}
</style>
