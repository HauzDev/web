<script lang="ts">
	import { confirmAction } from '#lib/feedback.svelte.ts';
	import { errorText } from '#lib/text.ts';

	let {
		label,
		run,
		confirm = false,
		primary = false
	}: {
		label: string;
		run: () => Promise<unknown>;
		confirm?: boolean;
		primary?: boolean;
	} = $props();

	let busy = $state(false);
	let error = $state('');

	async function click() {
		if (confirm && !(await confirmAction(label, { action: label }))) return;
		busy = true;
		error = '';
		try {
			await run();
		} catch (cause) {
			error = errorText(cause);
		}
		busy = false;
	}
</script>

<button type="button" class={[primary && 'primary']} disabled={busy} onclick={click}>{label}</button>
{#if error}<small class="error" role="alert">{error}</small>{/if}
