<script lang="ts">
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import Lock from '@lucide/svelte/icons/lock';
	import Search from '@lucide/svelte/icons/search';
	import type { FollowListItem } from '@hauzdev/js';
	import { untrack } from 'svelte';
	import { api } from '#lib/api.ts';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText, hue } from '#lib/text.ts';
	import Badges from '#lib/components/Badges.svelte';
	import Modal from '#lib/components/Modal.svelte';

	let {
		username,
		kind,
		onclose
	}: { username: string; kind: 'followers' | 'follows' | 'affiliates'; onclose: () => void } =
		$props();

	const LIMIT = 20;
	let query = $state('');
	let items = $state.raw<FollowListItem[]>([]);
	let page = 0;
	let more = $state(false);
	let busy = $state(false);
	let error = $state('');
	let ticket = 0;

	// A API começa na página 0; uma busca nova descarta a resposta da anterior.
	async function load(next: number) {
		const current = ++ticket;
		busy = true;
		error = '';
		try {
			const q = query.trim();
			const result = await api.profiles[kind](username, {
				page: next,
				limit: LIMIT,
				...(q ? { q } : {})
			});
			if (current !== ticket) return;
			items = next === 0 ? result : [...items, ...result];
			page = next;
			more = result.length === LIMIT;
		} catch (cause) {
			if (current !== ticket) return;
			if (next === 0) items = [];
			error = errorText(cause);
		}
		busy = false;
	}

	untrack(() => void load(0));
</script>

<Modal
	{onclose}
	title={{ followers: m.followers, follows: m.following, affiliates: m.affiliates }[kind]()}
>
	{#if kind !== 'affiliates'}
		<form
			class="row"
			onsubmit={(event) => {
				event.preventDefault();
				void load(0);
			}}
		>
			<label class="search grow">
				<Search size={16} />
				<input bind:value={query} placeholder={m.search()} aria-label={m.search()} />
			</label>
			<button>{m.search()}</button>
		</form>
	{/if}
	{#if error}
		<p class="error" role="alert">{error}</p>
	{:else if busy && !items.length}
		<p role="status" class="loading">{m.loading()}</p>
	{:else if !items.length}
		<p class="muted">{m.nothing_found()}</p>
	{/if}
	<ul class="s-list">
		{#each items as item (item.username)}
			<li>
				<a class="row" href={href(`/u/${encodeURIComponent(item.username)}`)} onclick={onclose}>
					<span class="mono" style:--h={hue(item.username)}>
						<AvatarContent avatar={item.avatar} name={item.username} />
					</span>
					<span class="grow">
						<strong>{item.name || item.username}</strong>
						<small class="muted">@{item.username}</small>
					</span>
					<Badges profile={item} link={false} />
					{#if item.is_private}
						<span role="img" aria-label={m.private_account()} title={m.private_account()}>
							<Lock size={16} />
						</span>
					{/if}
				</a>
			</li>
		{/each}
	</ul>
	{#if more}
		<button disabled={busy} onclick={() => load(page + 1)}>{m.load_more()}</button>
	{/if}
</Modal>

<style>
	a {
		width: 100%;
	}
	a strong,
	a small {
		display: block;
	}
	.mono {
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 50%;
		font-size: 0.75rem;
	}
</style>
