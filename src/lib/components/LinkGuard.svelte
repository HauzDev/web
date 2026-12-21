<script lang="ts">
	import { links, needsConfirmation, trustDomain, visit } from '#lib/links.svelte.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { session } from '#lib/session.svelte.ts';
	import Modal from './Modal.svelte';

	// Cada pergunta começa com a caixa desmarcada.
	let allow = $state(false);

	/** Todo clique num link para fora passa por aqui antes de abrir. */
	function intercept(event: MouseEvent) {
		// 0 é o clique (e o Enter); 1, o botão do meio. O direito abre o menu do navegador.
		if (event.button > 1 || !(event.target instanceof Element)) return;
		const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
		if (!anchor) return;
		const url = new URL(anchor.href);
		if (!needsConfirmation(url)) return;
		event.preventDefault();
		event.stopPropagation();
		allow = false;
		links.pending = url;
	}
</script>

<svelte:window onclickcapture={intercept} onauxclickcapture={intercept} />

{#if links.pending}
	{const url = $derived(links.pending)}
	<Modal
		title={m.external_link_title()}
		onclose={() => {
			links.pending = null;
			allow = false;
		}}
	>
		<p>{m.external_link_desc()}</p>
		<p class="address"><strong>{url.hostname}</strong><br /><small>{url.href}</small></p>
		<!-- Sem conta não há onde guardar a escolha. -->
		{#if session.status === 'ready'}
			<label class="check">
				<input type="checkbox" bind:checked={allow} />
				{m.allow_domain({ domain: url.hostname })}
			</label>
		{/if}
		<div class="row actions">
			<button onclick={(event) => event.currentTarget.closest('dialog')?.close()}>
				{m.cancel()}
			</button>
			<button
				class="primary"
				onclick={(event) => {
					visit(url);
					if (allow) void trustDomain(url);
					event.currentTarget.closest('dialog')?.close();
				}}
			>
				{m.open_link()}
			</button>
		</div>
	</Modal>
{/if}

<style>
	p {
		margin: 0;
	}
	.address {
		overflow-wrap: anywhere;
	}
	.actions {
		flex-wrap: wrap;
		justify-content: flex-end;
	}
</style>
