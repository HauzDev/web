<script lang="ts">
	import Modal from '#lib/components/Modal.svelte';
	import { onDestroy } from 'svelte';
	import type { CaptchaChallenge, SecondFactorChallenge, SubmitResult } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText } from '#lib/text.ts';
	import Turnstile from './Turnstile.svelte';

	let challenge = $state.raw<CaptchaChallenge | SecondFactorChallenge>();
	let code = $state('');
	let error = $state('');
	let attempt = $state(0);
	// Com os dois métodos disponíveis, a pessoa escolhe antes; com um só, abre direto.
	let recovery = $state(false);
	let picked = $state<'otp' | 'passkey'>();

	function show(next: CaptchaChallenge | SecondFactorChallenge) {
		challenge = next;
		code = error = '';
		picked = undefined;
		recovery = false;
		next.signal.addEventListener('abort', () => {
			if (challenge === next) challenge = undefined;
		});
	}

	const off = [api.on('captcha', show), api.on('secondFactor', show)];
	onDestroy(() => off.forEach((remove) => remove()));

	async function handle(result: Promise<SubmitResult>) {
		error = '';
		try {
			const answer = await result;
			if (!answer.accepted) {
				error = errorText(answer.error);
				attempt += 1;
			}
		} catch (cause) {
			error = errorText(cause);
			attempt += 1;
		}
	}
</script>

{#if challenge}
	{const current = $derived(challenge)}
	<Modal
		onclose={() => current.cancel()}
		title={current.kind === 'captcha' ? m.captcha() : m.second_factor()}
	>
		{#if current.kind === 'captcha'}
			{#key attempt}
				<Turnstile ontoken={(token: string) => handle(current.solve(token))} />
			{/key}
		{:else}
			{const method = $derived(
				picked ?? (current.methods.length === 1 ? current.methods[0] : undefined)
			)}
			{#if !method}
				<p class="s-desc">{m.choose_second_factor()}</p>
				<div class="stack">
					{#if current.methods.includes('otp')}
						<button onclick={() => (picked = 'otp')}>{m.use_otp()}</button>
					{/if}
					{#if current.methods.includes('passkey')}
						<button onclick={() => (picked = 'passkey')}>{m.use_passkey()}</button>
					{/if}
				</div>
			{:else if method === 'otp'}
				<form
					class="stack"
					onsubmit={(event) => {
						event.preventDefault();
						void handle(recovery ? current.submitRecoveryCode(code) : current.submitOtp(code));
					}}
				>
					<input
						bind:value={code}
						inputmode={recovery ? 'text' : 'numeric'}
						autocomplete="one-time-code"
						placeholder={recovery ? m.recovery_code() : m.code()}
						aria-label={recovery ? m.recovery_code() : m.code()}
						required
					/>
					<button class="primary">{m.confirm()}</button>
					<button
						type="button"
						class="ghost"
						onclick={() => {
							recovery = !recovery;
							code = error = '';
						}}
					>
						{recovery ? m.use_otp() : m.recovery_use()}
					</button>
				</form>
			{:else}
				<p class="s-desc">{m.passkey_prompt()}</p>
				<button class="primary" onclick={() => handle(current.usePasskey())}>
					{m.use_passkey()}
				</button>
			{/if}
			{#if picked && current.methods.length > 1}
				<button class="ghost" onclick={() => (picked = undefined)}>{m.back()}</button>
			{/if}
		{/if}
		{#if error}<p class="error" role="alert">{error}</p>{/if}
	</Modal>
{/if}
