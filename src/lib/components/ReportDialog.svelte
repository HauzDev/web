<script lang="ts">
	import type { ReportReason } from '@hauzdev/js';
	import { options, reportReasons } from '#lib/options.ts';
	import { m } from '#lib/paraglide/messages.js';
	import Form from './Form.svelte';
	import Modal from './Modal.svelte';

	let {
		subject,
		excerpt,
		submit,
		onclose
	}: {
		/** O que será reportado: "@usuario", "Postagem de @usuario"... */
		subject: string;
		/** Trecho do conteúdo reportado. */
		excerpt?: string | undefined;
		submit: (report: { reason: ReportReason; details?: string }) => Promise<unknown>;
		onclose: () => void;
	} = $props();
</script>

<Modal title={m.report()} {onclose}>
	<div class="subject card stack">
		<small class="muted">{m.report_target()}</small>
		<strong>{subject}</strong>
		{#if excerpt}<blockquote>{excerpt}</blockquote>{/if}
	</div>
	<Form
		button={m.report()}
		fields={[
			{ name: 'reason', label: m.reason(), type: 'select', options: options(reportReasons) },
			{ name: 'details', label: m.details(), type: 'textarea' }
		]}
		submit={async (v) => {
			await submit({
				reason: v.reason as ReportReason,
				...(v.details ? { details: v.details } : {})
			});
			onclose();
		}}
	/>
</Modal>

<style>
	.subject {
		margin-bottom: 0.75rem;
	}
	blockquote {
		margin: 0;
		padding-left: 0.6rem;
		border-left: 3px solid var(--line-strong);
		overflow-wrap: anywhere;
		max-height: 8rem;
		overflow: auto;
	}
</style>
