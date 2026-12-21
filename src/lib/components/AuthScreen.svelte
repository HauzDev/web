<script lang="ts">
	import { asset } from '$app/paths';
	import Eye from '@lucide/svelte/icons/eye';
	import EyeOff from '@lucide/svelte/icons/eye-off';
	import KeyRound from '@lucide/svelte/icons/key-round';
	import { ApiError, ErrorCode } from '@hauzdev/js';
	import { page } from '$app/state';
	import { accounts, activeSlot } from '#lib/accounts.ts';
	import { switchTo } from '#lib/switch.ts';
	import { api } from '#lib/api.ts';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { loadSession, session } from '#lib/session.svelte.ts';
	import { errorText } from '#lib/text.ts';

	type Mode = 'login' | 'register';

	// A landing page leva direto ao cadastro com ?register; o link de convite, com o código.
	const linked = page.params.code ?? '';
	let mode = $state<Mode>(linked || page.url.searchParams.has('register') ? 'register' : 'login');
	let email = $state('');
	let password = $state('');
	let invite = $state(linked);
	let token = $state('');
	let terms = $state(false);
	let oldEnough = $state(false);
	let visible = $state(false);
	/** O cadastro sempre pede o convite; o login, só depois que a API recusa sem ele. */
	let needsInvite = $state(false);
	let verifying = $state(false);
	let busy = $state(false);
	let error = $state('');
	let notice = $state('');
	/** Login recusado por e-mail não confirmado: libera o reenvio. */
	let unverified = $state(false);
	/** Segundos até o próximo reenvio. */
	let wait = $state(0);

	$effect(() => {
		if (!wait) return;
		const timer = setTimeout(() => wait--, 1000);
		return () => clearTimeout(timer);
	});

	function switchMode(next: Mode) {
		mode = next;
		error = notice = '';
		invite = next === 'register' ? linked : '';
		needsInvite = verifying = unverified = false;
	}

	async function run(action: () => Promise<unknown>) {
		busy = true;
		error = notice = '';
		try {
			await action();
		} catch (cause) {
			const reason = cause instanceof ApiError ? cause.reason : '';
			const inviteProblem =
				['INVITE_REQUIRED', 'INVALID_INVITE', 'INVITE_REVOKED'].includes(reason) ||
				(cause instanceof ApiError && cause.code === ErrorCode.InviteRevoked);
			if (inviteProblem && mode === 'login' && !needsInvite) {
				needsInvite = true;
				notice = m.invite_step();
			} else error = errorText(cause);
			if (reason === 'EMAIL_NOT_VERIFIED') {
				verifying = unverified = true;
				// O login recusado acabou de enviar o link.
				wait = 60;
			}
			if (reason === 'RESEND_TOO_SOON') wait = 60;
			if (reason === 'EMAIL_ALREADY_VERIFIED') unverified = false;
		}
		busy = false;
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		void run(async () => {
			const code = invite.trim();
			if (mode === 'register') {
				await api.auth.register({ email, password, invite_code: code, terms_accepted: terms });
				switchMode('login');
				verifying = true;
				notice = m.check_email();
			} else {
				await api.auth.login({ email, password, ...(code ? { invite_code: code } : {}) });
				await loadSession();
			}
		});
	}

	const forgot = () =>
		run(async () => {
			await api.auth.forgotPassword(email.trim());
			notice = m.reset_sent();
		});

	const resend = () =>
		run(async () => {
			await api.auth.resendVerification({ email, password });
			wait = 60;
			notice = m.verification_sent();
		});

	const passkey = () =>
		run(async () => {
			await api.auth.loginWithPasskey();
			await loadSession();
		});

	const verify = () =>
		run(async () => {
			await api.auth.verifyEmail(token.trim());
			verifying = unverified = false;
			notice = m.email_verified();
		});
</script>

{#snippet brand()}
	<span class="brand"><img class="logo" src={asset('logo.svg')} alt="" />Hauz</span>
{/snippet}

<svelte:head><title>{mode === 'login' ? m.login() : m.register()} · Hauz</title></svelte:head>

<div class="auth">
	<aside>
		{@render brand()}
		<p class="tagline">{m.auth_tagline()}</p>
		<p>{m.auth_points()}</p>
	</aside>
	<main>
		<div class="box stack">
			<header>
				<div class="compact">{@render brand()}</div>
				<h1>{mode === 'login' ? m.welcome_back() : m.create_account_title()}</h1>
				{#if session.expired}<p class="muted">{m.logout_needed()}</p>{/if}
			</header>

			{#if session.signingIn}
				<button type="button" onclick={() => (session.signingIn = false)}>{m.back()}</button>
			{/if}

			{#each accounts().filter((a) => a.slot !== activeSlot()) as account (account.slot)}
				<button type="button" onclick={() => switchTo(account.slot)}>
					{m.back()}: @{account.username}
				</button>
			{/each}

			<form class="stack" onsubmit={submit}>
				<label class="field">
					<span>{m.email()}</span>
					<input
						type="email"
						bind:value={email}
						oninput={() => (unverified = false)}
						autocomplete="email"
						required
					/>
				</label>
				<label class="field">
					<span>{m.password()}</span>
					<span class="password">
						<input
							type={visible ? 'text' : 'password'}
							bind:value={password}
							autocomplete={mode === 'register' ? 'new-password' : 'current-password'}
							required
						/>
						<button
							type="button"
							aria-label={visible ? m.hide() : m.show()}
							onclick={() => (visible = !visible)}
						>
							{#if visible}<EyeOff size={18} />{:else}<Eye size={18} />{/if}
						</button>
					</span>
				</label>
				{#if mode === 'register' || needsInvite}
					<label class="field">
						<span>{m.invite()}</span>
						<input
							bind:value={invite}
							required
							{@attach (node: HTMLInputElement) => {
								if (mode === 'login') node.focus();
							}}
						/>
					</label>
				{/if}
				{#if mode === 'register'}
					<label class="check">
						<input type="checkbox" bind:checked={oldEnough} required />
						<span>{m.age_confirm()}</span>
					</label>
					<label class="check">
						<input type="checkbox" bind:checked={terms} required />
						<span>
							{m.terms_accept()}
							<a href={href('/legal/terms')} target="_blank">{m.terms_link()}</a>
							{m.terms_and()}
							<a href={href('/legal/privacy')} target="_blank">{m.privacy_link()}</a>
						</span>
					</label>
				{/if}
				{#if mode === 'login'}
					<button
						type="button"
						class="link forgot"
						disabled={busy}
						onclick={(event) => {
							const field =
								event.currentTarget.form?.querySelector<HTMLInputElement>('input[type="email"]');
							if (field?.reportValidity()) void forgot();
						}}
					>
						{m.forgot_password()}
					</button>
				{/if}
				{#if error}<p class="alert error" role="alert">{error}</p>{/if}
				{#if notice}<p class="alert" role="status">{notice}</p>{/if}
				<button class="primary submit" disabled={busy}>
					{busy ? m.loading() : mode === 'login' ? m.login() : m.register()}
				</button>
			</form>

			{#if unverified}
				<button type="button" disabled={busy || wait > 0 || !password} onclick={resend}>
					{m.resend_email()}{wait > 0 ? ` (${wait}s)` : ''}
				</button>
			{/if}

			{#if verifying}
				<div class="stack">
					<label class="field">
						<span>{m.email_token()}</span>
						<input bind:value={token} />
					</label>
					<button type="button" disabled={busy || !token.trim()} onclick={verify}>
						{m.verify_email()}
					</button>
				</div>
			{/if}

			{#if mode === 'login'}
				<button type="button" class="link" disabled={busy} onclick={passkey}>
					<KeyRound size={16} />
					{m.passkey()}
				</button>
			{/if}
			<button
				type="button"
				class="link"
				onclick={() => switchMode(mode === 'login' ? 'register' : 'login')}
			>
				{mode === 'login' ? m.register() : m.login()}
			</button>
		</div>
	</main>
</div>

<style>
	.auth {
		min-height: 100dvh;
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		background: var(--panel-main);
	}
	aside {
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 1rem;
		padding: 4rem;
		background:
			radial-gradient(
				circle at 15% 20%,
				color-mix(in srgb, var(--accent) 17%, transparent),
				transparent 45%
			),
			radial-gradient(
				circle at 85% 90%,
				color-mix(in srgb, var(--accent) 7%, transparent),
				transparent 50%
			),
			var(--panel-main);
		border-right: 1px solid var(--line);
	}
	aside .tagline {
		font-weight: 700;
		color: var(--text);
		font-size: 2.2rem;
		letter-spacing: -0.03em;
		line-height: 1.15;
		margin: 0;
		max-width: 18ch;
	}
	aside p {
		color: var(--muted);
		font-size: 1.05rem;
		max-width: 36ch;
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.8rem;
		font-size: 1.8rem;
		font-weight: 700;
		letter-spacing: -0.02em;
	}
	.compact {
		display: none;
		margin-bottom: 1.5rem;
	}
	.logo {
		width: 3.5rem;
		height: 3.5rem;
		border-radius: 14px;
		box-shadow: 0 10px 30px color-mix(in srgb, var(--accent) 27%, transparent);
	}
	main {
		display: grid;
		place-items: center;
		padding: 2rem 1.25rem;
	}
	.box {
		width: min(23rem, 100%);
		gap: 1rem;
	}
	h1 {
		margin: 0;
		font-size: 1.5rem;
	}
	.submit {
		text-align: center;
		padding: 0.65rem;
		border-radius: 99px;
		font-weight: 600;
	}
	.password {
		display: flex;
		gap: 0.4rem;
	}
	.alert {
		margin: 0;
		padding: 0.6rem 0.75rem;
		border: 1px solid currentColor;
		border-radius: 8px;
		font-size: 0.9rem;
	}
	.link {
		background: none;
		border: 0;
		color: var(--accent-text);
		padding: 0;
	}
	.check a {
		color: var(--accent-text);
		text-decoration: underline;
	}
	.forgot {
		align-self: flex-end;
		font-size: 0.9rem;
	}
	@media (max-width: 800px) {
		.auth {
			grid-template-columns: 1fr;
		}
		aside {
			display: none;
		}
		.compact {
			display: block;
		}
	}
</style>
