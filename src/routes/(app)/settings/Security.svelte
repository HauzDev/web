<script lang="ts">
	import KeyRound from '@lucide/svelte/icons/key-round';
	import QrCode from '@lucide/svelte/icons/qr-code';
	import Trash from '@lucide/svelte/icons/trash';
	import { renderSVG } from 'uqr';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { date, errorText } from '#lib/text.ts';
	import Action from '#lib/components/Action.svelte';
	import Form from '#lib/components/Form.svelte';
	import Modal from '#lib/components/Modal.svelte';
	import Load from '#lib/components/Load.svelte';
	import PasswordDialog from '#lib/components/PasswordDialog.svelte';
	import RecoveryCodes from '#lib/components/RecoveryCodes.svelte';
	import IconAction from '#lib/components/IconAction.svelte';

	let refresh = $state(0);
	// Ativar em três passos: chave e link do app, o código dele, e só então os códigos de recuperação.
	let otp = $state<{ req_id: string; secret: string; otpauth_url: string }>();
	/** Códigos de recuperação, que a API só entrega depois de o OTP ficar ativo. */
	let enabledCodes = $state.raw<string[]>();
	let code = $state('');
	/** O QR traz a chave: só aparece quando a pessoa pede (a tela pode estar sendo gravada). */
	let showQr = $state(false);
	let confirming = $state(false);
	let confirmError = $state('');
	/** Lista nova, mostrada depois de reiniciar. */
	let fresh = $state.raw<string[]>();
	/** O que fazer com a senha, enquanto o pedido dela está aberto. */
	let asking = $state.raw<(password: string) => Promise<unknown>>();
</script>

<section class="s-section">
	<h2>{m.two_factor()}</h2>
	<p class="s-desc">{m.two_factor_desc()}</p>
	<Load load={() => api.me.get()} {refresh}>
		{#snippet children(me)}
			{#if me.otp_enabled}
				<Load load={() => api.me.otp.recoveryCodes()} {refresh}>
					{#snippet children(info)}
						<p class="s-desc">
							{m.recovery_codes_remaining({ n: info.remaining, total: info.total })}
						</p>
					{/snippet}
				</Load>
			{/if}
			<div class="row">
				{#if me.otp_enabled}
					<Action
						label={m.recovery_codes_reset()}
						run={async () => {
							fresh = (await api.me.otp.resetRecoveryCodes()).recovery_codes;
							refresh++;
						}}
					/>
					<Action
						label={m.otp_disable()}
						confirm
						run={async () => {
							await api.me.otp.disable();
							otp = undefined;
							refresh++;
						}}
					/>
				{:else}
					<Action
						label={m.otp_enable()}
						primary
						run={() =>
							Promise.resolve(
								(asking = async (password) => {
									otp = await api.me.otp.renew({ password });
									code = confirmError = '';
								})
							)}
					/>
				{/if}
			</div>
		{/snippet}
	</Load>
	{#if otp}
		{const current = $derived(otp)}
		<Modal
			onclose={() => {
				otp = undefined;
				showQr = false;
			}}
			title={m.two_factor()}
		>
			<div class="stack">
				<p>{m.otp_hint()}</p>
				<div class="row">
					<Action
						label={m.otp_copy_key()}
						run={() => navigator.clipboard.writeText(current.secret)}
					/>
					<a class="button" href={current.otpauth_url}>{m.otp_open_app()}</a>
					<button type="button" aria-expanded={showQr} onclick={() => (showQr = !showQr)}>
						<QrCode size={16} />
						{showQr ? m.otp_hide_qr() : m.otp_show_qr()}
					</button>
				</div>
				{#if showQr}
					<!-- Gerado aqui mesmo: a chave não sai do navegador. -->
					<img
						class="qr"
						alt={m.otp_show_qr()}
						src="data:image/svg+xml,{encodeURIComponent(
							renderSVG(current.otpauth_url, { border: 2 })
						)}"
					/>
				{/if}
				<form
					class="stack"
					onsubmit={async (event) => {
						event.preventDefault();
						confirming = true;
						confirmError = '';
						try {
							// A lib publicada ainda tipa a versão antiga (com codes_saved e sem os códigos).
							const confirm = api.me.otp.confirm as unknown as (body: {
								req_id: string;
								code: string;
							}) => Promise<{ recovery_codes?: string[] }>;
							const result = await confirm({ req_id: current.req_id, code: code.trim() });
							otp = undefined;
							enabledCodes = result.recovery_codes ?? [];
							refresh++;
						} catch (cause) {
							confirmError = errorText(cause);
						}
						confirming = false;
					}}
				>
					<label class="field">
						{m.otp_code_hint()}
						<input
							bind:value={code}
							inputmode="numeric"
							autocomplete="one-time-code"
							maxlength="6"
							placeholder="000000"
							required
						/>
					</label>
					{#if confirmError}<p class="error" role="alert">{confirmError}</p>{/if}
					<button class="primary" disabled={confirming || code.trim().length < 6}>
						{m.otp_enable()}
					</button>
				</form>
			</div>
		</Modal>
	{/if}
	{#if enabledCodes}
		<Modal onclose={() => (enabledCodes = undefined)} title={m.recovery_codes()}>
			<div class="stack">
				<RecoveryCodes codes={enabledCodes} hint={m.otp_enabled_codes()} />
				<button class="primary" onclick={() => (enabledCodes = undefined)}>{m.done()}</button>
			</div>
		</Modal>
	{/if}
	{#if fresh}
		<Modal onclose={() => (fresh = undefined)} title={m.recovery_codes()}>
			<RecoveryCodes codes={fresh} hint={m.recovery_codes_new_hint()} />
		</Modal>
	{/if}
</section>

<section class="s-section">
	<h2>{m.passkeys()}</h2>
	<p class="s-desc">{m.passkeys_desc()}</p>
	<Load load={() => api.me.passkeys.list()}>
		{#snippet children(passkeys, reload)}
			<ul class="s-list">
				{#each passkeys as passkey (passkey.id)}
					<li>
						<KeyRound size={18} />
						<span class="s-main">
							{passkey.name}
							<small>{date(passkey.created_at)}</small>
						</span>
						<IconAction
							icon={Trash}
							label={m.delete()}
							confirm
							run={() => api.me.passkeys.delete(passkey.id).then(reload)}
						/>
					</li>
				{:else}
					<li class="s-empty">{m.empty()}</li>
				{/each}
			</ul>
			<Form
				button={m.add_passkey()}
				fields={[{ name: 'name', label: m.name() }]}
				submit={(v) => {
					asking = async (password) => {
						await api.me.passkeys.register(password, v.name);
						await reload();
					};
					return Promise.resolve();
				}}
			/>
		{/snippet}
	</Load>
</section>

{#if asking}
	{const run = $derived(asking)}
	<PasswordDialog
		onclose={() => (asking = undefined)}
		onsubmit={async (password) => {
			await run(password);
			asking = undefined;
		}}
	/>
{/if}

<style>
	/* Fundo branco fixo: leitores de QR precisam de contraste, em qualquer tema. */
	.qr {
		align-self: center;
		width: min(14rem, 100%);
		padding: 0.5rem;
		background: #fff;
		border-radius: var(--radius);
	}
</style>
