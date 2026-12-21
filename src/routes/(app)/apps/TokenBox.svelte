<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';

	let { token }: { token: string } = $props();
	let copied = $state(false);

	async function copy() {
		await navigator.clipboard.writeText(token);
		copied = true;
	}
</script>

<div class="card stack" role="status">
	<strong>{m.new_token()}</strong>
	<p class="muted">{m.token_once()}</p>
	<code>{token}</code>
	<div class="actions">
		<button type="button" onclick={copy}>{copied ? m.done() : m.copy()}</button>
	</div>
</div>

<style>
	code {
		overflow-wrap: anywhere;
		padding: 0.6rem 0.75rem;
		background: var(--bg);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		user-select: all;
	}
	.actions {
		display: flex;
		justify-content: flex-end;
	}
</style>
