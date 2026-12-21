<script lang="ts">
	import Copy from '@lucide/svelte/icons/copy';
	import Eye from '@lucide/svelte/icons/eye';
	import EyeOff from '@lucide/svelte/icons/eye-off';
	import Link from '@lucide/svelte/icons/link';
	import type { Invite } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { date, errorText, label } from '#lib/text.ts';
	import { popover } from '#lib/a11y.ts';
	import Action from '#lib/components/Action.svelte';

	const LIMIT = 20;
	const FIRST = 8;
	let expanded = $state(false);
	let invites = $state<Invite[]>([]);
	/** Próxima página, ou null quando a última veio incompleta. */
	let next = $state<number | null>(0);
	let busy = $state(false);
	let error = $state('');
	/** Convites com o código à mostra. */
	let shown = $state<Record<string, boolean>>({});
	let ticket = 0;
	/** Menu de copiar aberto: de qual convite e onde, colado no botão. */
	let menu = $state<{ id: string; code: string; place: string }>();
	/** Convite que acabou de ser copiado, e o aviso a mostrar nele. */
	let copied = $state<{ id: string; text: string }>();

	function share(button: HTMLElement, id: string, code: string) {
		const box = button.getBoundingClientRect();
		// Abre para baixo; sem espaço, para cima.
		const y =
			window.innerHeight - box.bottom < 120
				? `bottom: ${window.innerHeight - box.top + 4}px`
				: `top: ${box.bottom + 4}px`;
		const x = Math.max(8, Math.min(box.left, window.innerWidth - 200));
		menu = { id, code, place: `left: ${x}px; ${y}` };
		copied = undefined;
	}

	function copy(text: string, done: string) {
		const { id } = menu!;
		menu = undefined;
		error = '';
		navigator.clipboard.writeText(text).then(
			() => (copied = { id, text: done }),
			(cause) => (error = errorText(cause))
		);
	}

	async function load() {
		if (busy || next === null) return;
		const mine = ticket;
		const page = next;
		busy = true;
		error = '';
		try {
			const result = await api.me.invites.list({ page, limit: LIMIT });
			if (mine !== ticket) return;
			invites = [...invites, ...result];
			next = result.length === LIMIT ? page + 1 : null;
		} catch (cause) {
			if (mine === ticket) error = errorText(cause);
		}
		if (mine === ticket) busy = false;
	}

	async function change(action: Promise<unknown>) {
		await action;
		// Relê do começo tudo o que já estava na tela, sem perder a rolagem.
		const mine = ++ticket;
		const pages = Math.max(1, Math.ceil(invites.length / LIMIT));
		const results = [];
		for (let page = 0; page < pages; page++)
			results.push(await api.me.invites.list({ page, limit: LIMIT }));
		if (mine !== ticket) return;
		invites = results.flat();
		next = results.at(-1)!.length === LIMIT ? pages : null;
		busy = false;
	}

	/** Busca a página seguinte quando o fim da lista aparece na tela. */
	function atEnd(node: HTMLElement) {
		const observer = new IntersectionObserver(([entry]) => {
			if (entry?.isIntersecting) void load();
		});
		observer.observe(node);
		return () => observer.disconnect();
	}

	void load();
</script>

<section class="s-section">
	<ul class="s-list">
		{#each expanded ? invites : invites.slice(0, FIRST) as invite (invite.id)}
			<li>
				<span class="s-main">
					{label('enum', invite.status)}
					{#if invite.used_by}· @{invite.used_by.username}{/if}
					<small>{date(invite.created_at)}</small>
					{#if invite.code}
						<code>{shown[invite.id] ? invite.code : '••••••••'}</code>
					{/if}
				</span>
				{#if invite.code}
					{const code = $derived(invite.code)}
					<button
						type="button"
						class="ghost"
						aria-label={shown[invite.id] ? m.hide_code() : m.show_code()}
						title={shown[invite.id] ? m.hide_code() : m.show_code()}
						aria-pressed={!!shown[invite.id]}
						onclick={() => (shown[invite.id] = !shown[invite.id])}
					>
						{#if shown[invite.id]}<EyeOff size={16} />{:else}<Eye size={16} />{/if}
					</button>
					<button
						type="button"
						class="ghost"
						aria-label={m.copy()}
						title={m.copy()}
						aria-expanded={menu?.id === invite.id}
						onclick={(event) => share(event.currentTarget, invite.id, code)}
					>
						<Copy size={16} />
					</button>
					{#if copied?.id === invite.id}<small role="status">{copied.text}</small>{/if}
					<Action
						label={m.revoke()}
						confirm
						run={() => change(api.me.invites.revokeCode(invite.id))}
					/>
				{:else if invite.status === 'AVAILABLE'}
					<Action
						label={m.generate_code()}
						run={() => change(api.me.invites.createCode(invite.id))}
					/>
				{/if}
			</li>
		{:else}
			{#if !busy && !error}<li class="s-empty">{m.empty()}</li>{/if}
		{/each}
	</ul>
	{#if error}
		<p class="error" role="alert">{error}</p>
		<button onclick={load}>{m.retry()}</button>
	{:else if busy}
		<p role="status" class="loading">{m.loading()}</p>
	{:else if !expanded}
		{#if invites.length > FIRST || next !== null}
			<button type="button" onclick={() => (expanded = true)}>{m.see_more()}</button>
		{/if}
	{:else}
		{#if next !== null}
			<!-- Recriado a cada página: se continuar à vista, busca a próxima. -->
			{#key next}<div class="end" {@attach atEnd}></div>{/key}
		{:else if invites.length > FIRST}
			<button type="button" onclick={() => (expanded = false)}>{m.see_less()}</button>
		{/if}
	{/if}
</section>

<!-- A tela rolando ou mudando de tamanho solta o menu do botão: fecha. -->
<svelte:window onscrollcapture={() => (menu = undefined)} onresize={() => (menu = undefined)} />

{#if menu}
	{const code = $derived(menu.code)}
	<button
		type="button"
		class="backdrop"
		tabindex="-1"
		aria-hidden="true"
		aria-label={m.close()}
		onclick={() => (menu = undefined)}
	></button>
	<div class="dropdown" style={menu.place} {@attach popover(() => (menu = undefined))}>
		<button type="button" onclick={() => copy(code, m.code_copied())}>
			<Copy size={16} />
			{m.copy_code()}
		</button>
		<button
			type="button"
			onclick={() => copy(new URL(`/invite/${code}`, location.origin).href, m.link_copied())}
		>
			<Link size={16} />
			{m.copy_link()}
		</button>
	</div>
{/if}

<style>
	.end {
		height: 1px;
	}
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 3;
		background: none;
		border: 0;
		cursor: default;
	}
	.dropdown {
		position: fixed;
		z-index: 4;
		width: 12rem;
		display: flex;
		flex-direction: column;
		padding: 0.35rem;
		background: var(--surface);
		border: 1px solid var(--line-strong);
		border-radius: 12px;
		box-shadow: var(--shadow);
	}
	.dropdown button {
		justify-content: flex-start;
		gap: 0.55rem;
		background: none;
		border: 0;
		border-radius: 8px;
	}
	.dropdown button:hover {
		background: var(--hover);
	}
</style>
