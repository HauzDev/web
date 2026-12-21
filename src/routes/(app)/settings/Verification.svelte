<script lang="ts">
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { label, lines } from '#lib/text.ts';
	import Form from '#lib/components/Form.svelte';
	import Load from '#lib/components/Load.svelte';
	import VerificationIcon from '#lib/components/VerificationIcon.svelte';
</script>

<section class="s-section">
	<p class="s-desc">{m.verification_desc()}</p>
	<Load load={() => api.profile.verification.get()}>
		{#snippet children(state, reload)}
			{#if state.verification}
				<p class="status">
					<VerificationIcon type={state.verification} size={18} />
					{label('enum', state.verification)}
				</p>
			{:else if state.request?.status === 'PENDING'}
				<div class="status pending">
					<span>
						<strong>{m.verification_pending()}</strong>
						<small class="muted">{m.verification_pending_desc()}</small>
					</span>
				</div>
			{:else}
				<h2>{m.verification_step_who()}</h2>
				<Form
					button={m.send()}
					fields={[
						{ name: 'full_name', label: m.full_name(), required: true },
						{ name: 'message', label: m.message(), type: 'textarea', required: true },
						{ name: 'proof', label: m.proof(), type: 'textarea', required: true },
						{
							name: 'links',
							label: `${m.links()} · ${m.verification_proof_hint()}`,
							type: 'textarea',
							required: true
						}
					]}
					submit={async (v) => {
						await api.profile.verification.request({
							full_name: v.full_name!,
							message: v.message!,
							proof: v.proof!,
							links: lines(v.links)
						});
						await reload();
					}}
				/>
			{/if}
		{/snippet}
	</Load>
</section>

<style>
	.pending span {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}
	.status {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0;
		padding: 0.9rem 1rem;
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius);
	}
</style>
