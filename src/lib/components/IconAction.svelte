<script lang="ts">
	import { confirmAction, toastError } from '#lib/feedback.svelte.ts';
	import type { Component } from 'svelte';
	import { errorText } from '#lib/text.ts';

	let {
		icon: Icon,
		label,
		run,
		confirm = false
	}: {
		icon: Component<{ size?: number }>;
		label: string;
		run: () => Promise<unknown>;
		confirm?: boolean;
	} = $props();

	let busy = $state(false);

	async function click() {
		if (confirm && !(await confirmAction(label, { action: label }))) return;
		busy = true;
		try {
			await run();
		} catch (cause) {
			toastError(errorText(cause));
		}
		busy = false;
	}
</script>

<button
	type="button"
	class="ghost icon"
	title={label}
	aria-label={label}
	disabled={busy}
	onclick={click}
>
	<Icon size={16} />
</button>

<style>
	.icon {
		flex: none;
		width: 2.1rem;
		height: 2.1rem;
		padding: 0;
		border-radius: 50%;
	}
</style>
