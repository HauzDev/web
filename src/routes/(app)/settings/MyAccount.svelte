<script lang="ts">
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { session } from '#lib/session.svelte.ts';
	import Form from '#lib/components/Form.svelte';
	import Load from '#lib/components/Load.svelte';
	import Modal from '#lib/components/Modal.svelte';
	import UsernameDialog from './UsernameDialog.svelte';

	let dialog = $state<'username' | 'email' | 'password'>();
	let refresh = $state(0);
	const user = $derived(session.user);
</script>

<section class="s-section">
	<Load load={() => api.me.get()} {refresh}>
		{#snippet children(me)}
			<dl class="card">
				<div>
					<div>
						<dt>{m.username()}</dt>
						<dd>@{user?.username}</dd>
					</div>
					<button onclick={() => (dialog = 'username')}>{m.change()}</button>
				</div>
				<div>
					<div>
						<dt>{m.email()}</dt>
						<dd>{me.email}</dd>
					</div>
					<button onclick={() => (dialog = 'email')}>{m.change()}</button>
				</div>
				<div>
					<div>
						<dt>{m.password()}</dt>
						<dd>{'*'.repeat(12)}</dd>
					</div>
					<button onclick={() => (dialog = 'password')}>{m.change()}</button>
				</div>
			</dl>
			{#if dialog === 'email'}
				<Modal onclose={() => (dialog = undefined)} title={m.change_email()}>
					<Form
						oncancel={() => (dialog = undefined)}
						button={m.update_email()}
						fields={[
							{ name: 'email', label: m.email(), type: 'email', value: me.email, required: true },
							{ name: 'password', label: m.current_password(), type: 'password', required: true }
						]}
						submit={async (v) => {
							await api.me.changeEmail({ email: v.email!, password: v.password! });
							dialog = undefined;
							refresh++;
						}}
					/>
				</Modal>
			{/if}
		{/snippet}
	</Load>
</section>

{#if dialog === 'username'}
	<UsernameDialog onclose={() => (dialog = undefined)} />
{:else if dialog === 'password'}
	<Modal onclose={() => (dialog = undefined)} title={m.change_password()}>
		<Form
			oncancel={() => (dialog = undefined)}
			button={m.save()}
			fields={[
				{ name: 'current', label: m.current_password(), type: 'password', required: true },
				{ name: 'next', label: m.new_password(), type: 'password', required: true }
			]}
			submit={async (v) => {
				await api.me.changePassword({ current_password: v.current!, new_password: v.next! });
				dialog = undefined;
			}}
		/>
	</Modal>
{/if}

<style>
	dl {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		margin: 0;
	}
	dl > div {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	dt {
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--muted);
	}
	dd {
		margin: 0.15rem 0 0;
		overflow-wrap: anywhere;
	}
</style>
