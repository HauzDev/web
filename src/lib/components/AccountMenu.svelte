<script lang="ts">
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import { popover } from '#lib/a11y.ts';
	import Check from '@lucide/svelte/icons/check';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import ChevronUp from '@lucide/svelte/icons/chevrons-up-down';
	import LogOut from '@lucide/svelte/icons/log-out';
	import Plus from '@lucide/svelte/icons/plus';
	import Settings from '@lucide/svelte/icons/settings';
	import User from '@lucide/svelte/icons/user';
	import UserPlus from '@lucide/svelte/icons/user-plus';
	import type { Component } from 'svelte';
	import type { OrganizationSummary } from '@hauzdev/js';
	import { accounts, activeSlot, organizationsOf, type Account } from '#lib/accounts.ts';
	import { idOf } from '#lib/acting.ts';
	import { addAccount, removeAccount, switchTo } from '#lib/switch.ts';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { session } from '#lib/session.svelte.ts';
	import { hue } from '#lib/text.ts';
	import Load from './Load.svelte';
	import PresenceDot from './PresenceDot.svelte';
	import { api } from '#lib/api.ts';
	import { presenceLabel, presences } from '#lib/presence.ts';
	import type { Presence } from '@hauzdev/js';
	import { errorText } from '#lib/text.ts';

	/** Dentro das configurações: sem a engrenagem, e trocar de conta volta para elas. */
	let {
		settings: inSettings = false,
		compact = false,
		links = [],
		active = false,
		onopen
	}: {
		settings?: boolean;
		/** Só o avatar, como item da barra de baixo do celular. */
		compact?: boolean;
		/** Telas que no celular ficam neste menu. */
		links?: { path: string; icon: Component; label: string }[];
		/** Marca o avatar como a tela atual. */
		active?: boolean;
		onopen?: () => void;
	} = $props();

	let open = $state(false);
	let list = $state<Account[]>([]);
	const current = activeSlot();

	let shown = $derived(session.organization?.profile ?? session.user);
	let mine = $derived(list.find((account) => account.slot === current));
	let others = $derived(list.filter((account) => account.slot !== current));

	let anchor = $state<HTMLElement>();
	let place = $state('');

	/** Abaixo do botão, mas sempre inteiro dentro da tela (celular, janela baixa, zoom, rolagem). */
	function position() {
		const box = anchor?.getBoundingClientRect();
		if (!box) return;
		const margin = 8;
		const screenWidth = document.documentElement.clientWidth;
		const screenHeight = window.innerHeight;
		const width = Math.min(Math.max(box.width, 272), screenWidth - margin * 2);
		const left = Math.max(margin, Math.min(box.left, screenWidth - width - margin));
		// Sem espaço abaixo, o menu sobe e cobre o botão em vez de sair da tela.
		const lowest = screenHeight - margin - Math.min(320, screenHeight - margin * 2);
		const top = Math.max(margin, Math.min(box.bottom + 6, lowest));
		// Na barra de baixo, o menu abre para cima, encostado nela.
		place = compact
			? `left:${left}px;bottom:${screenHeight - box.top + 6}px;width:${width}px;max-height:${box.top - 6 - margin}px`
			: `left:${left}px;top:${top}px;width:${width}px;max-height:${screenHeight - top - margin}px`;
	}

	let status = $state<Presence>();
	let statusError = $state('');
	let picking = $state(false);
	let statusButton = $state<HTMLButtonElement>();

	function closePicker() {
		picking = false;
		statusButton?.focus();
	}

	/** Escape fecha só a lista, não o menu inteiro. */
	function statusKeys(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !picking) return;
		event.preventDefault();
		event.stopPropagation();
		closePicker();
	}

	async function choose(next: Presence) {
		closePicker();
		statusError = '';
		try {
			await api.me.setStatus(next);
			status = next;
		} catch (cause) {
			statusError = errorText(cause);
		}
	}

	function toggle() {
		list = accounts();
		position();
		open = !open;
		if (!open) return;
		onopen?.();
		statusError = '';
		picking = false;
		void api.me.status().then(
			(result) => {
				status = result.status;
			},
			() => {}
		);
	}

	/** Entra como a pessoa (sem organização) ou como uma organização dela. */
	function enter(slot: number, organization?: OrganizationSummary) {
		const path = href(inSettings ? '/settings' : '/app');
		const id = organization && idOf(organization);
		open = false;
		void switchTo(
			slot,
			path,
			organization && id ? { id, username: organization.profile.username } : null
		);
	}

	async function leave(slot: number) {
		await removeAccount(slot);
		list = accounts();
	}
</script>

<svelte:window onresize={() => open && position()} onscrollcapture={() => open && position()} />

<div class={['wrap', compact && 'compact']}>
	<div class="panel-user" bind:this={anchor}>
		<button
			class={['who', active && 'active']}
			title={m.accounts()}
			aria-label={compact ? m.accounts() : undefined}
			aria-expanded={open}
			onclick={toggle}
		>
			<span class="avatar mono" style:--h={hue(shown?.username)}>
				<AvatarContent avatar={shown?.avatar} name={shown?.username} />
			</span>
			{#if !compact}
				<span class="names">
					<strong>{shown?.name || shown?.username}</strong>
					<small>
						@{shown?.username}
						{#if session.organization}· {m.as_member({
								username: `@${session.user?.username}`
							})}{/if}
					</small>
				</span>
				<ChevronUp size={16} />
			{/if}
		</button>
		{#if !inSettings && !compact}
			<a class="gear" href={href('/settings')} title={m.settings()} aria-label={m.settings()}>
				<Settings size={18} />
			</a>
		{/if}
	</div>

	{#if open}
		<button
			class="backdrop"
			tabindex="-1"
			aria-hidden="true"
			aria-label={m.close()}
			onclick={() => (open = false)}
		></button>
		<div class="menu" style={place} {@attach popover(() => (open = false))}>
			<a class="item" href={href(`/u/${shown?.username}`)} onclick={() => (open = false)}>
				<span class="icon"><User size={16} /></span>
				{m.profile()}
			</a>
			{#if compact}
				<a class="item" href={href('/settings')} onclick={() => (open = false)}>
					<span class="icon"><Settings size={16} /></span>
					{m.settings()}
				</a>
				{#each links as link (link.path)}
					<a class="item" href={href(link.path)} onclick={() => (open = false)}>
						<span class="icon"><link.icon size={16} /></span>
						{link.label}
					</a>
				{/each}
			{/if}

			<section>
				<h2>{m.status()}</h2>
				<!-- svelte-ignore a11y_no_static_element_interactions -->
				<div class="status" onkeydown={statusKeys}>
					<button
						bind:this={statusButton}
						class="trigger"
						aria-expanded={picking}
						onclick={() => (picking = !picking)}
					>
						{#if status}<PresenceDot presence={status} />{/if}
						<span class="grow">{status ? presenceLabel(status) : '…'}</span>
						<ChevronDown size={16} />
					</button>
					{#if picking}
						<div class="options">
							{#each presences as item (item)}
								<button class="item" aria-pressed={status === item} onclick={() => choose(item)}>
									<PresenceDot presence={item} />
									<span class="grow">{presenceLabel(item)}</span>
									{#if status === item}<Check size={16} />{/if}
								</button>
							{/each}
						</div>
					{/if}
				</div>
				{#if statusError}<p class="error" role="alert">{statusError}</p>{/if}
			</section>

			{#if mine}
				<section>
					<h2>{m.enter_as()}</h2>
					{@render identity(mine.name, mine.username, mine.avatar, !session.organization, () =>
						enter(current)
					)}
					{@render organizationList(current)}
					<a class="item quiet" href={href('/organizations')} onclick={() => (open = false)}>
						<span class="icon"><Plus size={16} /></span>
						{m.create_organization()}
					</a>
				</section>
			{/if}

			{#if others.length}
				<section>
					<h2>{m.other_accounts()}</h2>
					{#each others as account (account.slot)}
						<div class="account">
							{@render identity(account.name, account.username, account.avatar, false, () =>
								enter(account.slot)
							)}
							<button
								class="remove"
								title={m.logout()}
								aria-label={`${m.logout()} @${account.username}`}
								onclick={() => leave(account.slot)}
							>
								<LogOut size={15} />
							</button>
						</div>
						<div class="nested">{@render organizationList(account.slot)}</div>
					{/each}
				</section>
			{/if}

			<section>
				<button class="item" onclick={addAccount}>
					<span class="icon"><UserPlus size={16} /></span>
					{m.add_account()}
				</button>
				<button class="item danger" onclick={() => leave(current)}>
					<span class="icon"><LogOut size={16} /></span>
					{m.logout()}
				</button>
			</section>
		</div>
	{/if}
</div>

{#snippet identity(
	name: string | undefined,
	username: string,
	avatar: string | undefined,
	chosen: boolean,
	choose: () => void,
	blocked = ''
)}
	<div class="account">
		<button
			class="item"
			aria-current={chosen || undefined}
			disabled={!!blocked}
			onclick={() => (chosen ? (open = false) : choose())}
		>
			<span class="avatar mono" style:--h={hue(username)}>
				<AvatarContent {avatar} name={username} />
			</span>
			<span class="names">
				<strong>{name || username}</strong>
				<small class={[!!blocked && 'wrap-text']}>{blocked || `@${username}`}</small>
			</span>
			{#if chosen}<Check size={16} />{/if}
		</button>
	</div>
{/snippet}

{#snippet organizationList(slot: number)}
	<Load load={() => organizationsOf(slot)}>
		{#snippet children(organizations)}
			{#each organizations as organization (organization.profile.username)}
				{@render identity(
					organization.profile.name,
					organization.profile.username,
					organization.profile.avatar,
					slot === current &&
						session.organization?.profile.username === organization.profile.username,
					() => enter(slot, organization),
					idOf(organization) ? '' : m.organization_without_id()
				)}
			{/each}
		{/snippet}
	</Load>
{/snippet}

<style>
	.wrap {
		position: relative;
	}
	.panel-user {
		display: flex;
		align-items: center;
		gap: 0.15rem;
		padding: 0.3rem;
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: 12px;
	}
	.who {
		flex: 1;
		min-width: 0;
		justify-content: flex-start;
		gap: 0.6rem;
		padding: 0.3rem;
		background: none;
		border: 0;
		border-radius: 8px;
		text-align: left;
	}
	.who :global(svg) {
		flex: none;
		color: var(--faint);
	}
	.avatar {
		width: 2.1rem;
		height: 2.1rem;
		border-radius: 50%;
		font-size: 0.8rem;
	}
	.compact,
	.compact .panel-user {
		flex: 1;
		display: flex;
	}
	.compact .panel-user {
		padding: 0;
		background: none;
		border: 0;
		border-radius: 0;
	}
	.compact .who {
		justify-content: center;
		padding: 0;
		border-radius: 0;
	}
	.compact .who .avatar {
		width: 1.75rem;
		height: 1.75rem;
		font-size: 0.65rem;
	}
	.compact .who.active .avatar,
	.compact .who[aria-expanded='true'] .avatar {
		box-shadow: 0 0 0 2px var(--accent);
	}
	.names {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		line-height: 1.25;
	}
	.names * {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.names strong {
		font-size: 0.9rem;
	}
	.names small {
		color: var(--muted);
		font-size: 0.76rem;
	}
	.gear {
		display: flex;
		padding: 0.45rem;
		border-radius: 8px;
		color: var(--muted);
	}
	.gear:hover {
		background: var(--hover);
		color: var(--text);
	}
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 3;
		background: none;
		border: 0;
		cursor: default;
	}
	.menu {
		position: fixed;
		z-index: 6;
		overflow-y: auto;
		background: var(--surface);
		border: 1px solid var(--line-strong);
		border-radius: 12px;
		padding: 0.35rem;
		box-shadow: var(--shadow);
	}
	section {
		border-top: 1px solid var(--line);
		margin-top: 0.35rem;
		padding-top: 0.35rem;
	}
	h2 {
		margin: 0;
		padding: 0.35rem 0.5rem 0.25rem;
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--faint);
	}
	.item {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		gap: 0.6rem;
		width: 100%;
		min-width: 0;
		padding: 0.35rem 0.5rem;
		background: none;
		border: 0;
		border-radius: 8px;
		font-size: 0.9rem;
		font-weight: 500;
		text-align: left;
	}
	.item:hover:not(:disabled) {
		background: var(--hover);
	}
	.item[aria-current] {
		background: var(--accent-soft);
	}
	.item :global(svg) {
		flex: none;
	}
	.item[aria-current] > :global(svg) {
		color: var(--accent);
	}
	.icon {
		display: grid;
		place-items: center;
		flex: none;
		width: 2.1rem;
		height: 1.6rem;
		color: var(--muted);
	}
	.status {
		padding: 0.15rem 0.25rem;
	}
	.trigger {
		width: 100%;
		justify-content: flex-start;
		gap: 0.6rem;
		padding: 0.45rem 0.75rem;
		background: var(--bg);
		text-align: left;
	}
	.trigger[aria-expanded='true'] {
		border-color: var(--accent);
		box-shadow: 0 0 0 3px var(--accent-soft);
	}
	.trigger :global(svg) {
		color: var(--faint);
		transition: transform 0.15s;
	}
	.trigger[aria-expanded='true'] :global(svg) {
		transform: rotate(180deg);
	}
	.grow {
		flex: 1;
	}
	.options {
		margin-top: 0.35rem;
		padding: 0.25rem;
		background: var(--bg);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
	}
	.options .item {
		padding-inline: 0.5rem;
	}
	.options .item[aria-pressed='true'] {
		background: var(--accent-soft);
	}
	.options .item > :global(svg) {
		color: var(--accent);
	}
	.quiet {
		color: var(--muted);
	}
	.danger,
	.danger .icon {
		color: var(--danger);
	}
	.names small.wrap-text {
		white-space: normal;
	}
	.account {
		display: flex;
		align-items: center;
		gap: 0.15rem;
	}
	.remove {
		display: flex;
		flex: none;
		border-radius: 8px;
		padding: 0.45rem;
		background: none;
		border: 0;
		color: var(--faint);
	}
	.remove:hover:not(:disabled) {
		color: var(--danger);
	}
	.nested {
		padding-left: 1.25rem;
	}
	.menu :global(.loading),
	.menu :global(p.error) {
		margin: 0.25rem 0.5rem;
		font-size: 0.8rem;
	}
</style>
