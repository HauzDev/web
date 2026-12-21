<script lang="ts">
	import type { CommunityRules, Id, Rule } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { channelName } from '#lib/channels.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { actor } from '#lib/session.svelte.ts';
	import { errorText } from '#lib/text.ts';
	import Load from './Load.svelte';
	import Modal from './Modal.svelte';

	let {
		community,
		channel,
		name,
		onaccept,
		onclose
	}: {
		community: string;
		channel?: Id | undefined;
		/** Nome do canal, para o título da segunda lista. */
		name?: string | undefined;
		onaccept?: () => unknown;
		onclose: () => void;
	} = $props();

	let busy = $state(false);
	let error = $state('');

	const pending = ({ community, channel }: CommunityRules) =>
		!community.accepted || (!!channel && !channel.accepted);

	async function accept(rules: CommunityRules) {
		busy = true;
		error = '';
		try {
			await api.communities.rules.accept(community, {
				...(channel ? { channel_id: channel } : {}),
				community_version: rules.community.version,
				...(rules.channel ? { channel_version: rules.channel.version } : {})
			});
			const after = onaccept;
			onclose();
			await after?.();
		} catch (cause) {
			error = errorText(cause);
		}
		busy = false;
	}
</script>

{#snippet list(rules: Rule[])}
	<ol>
		{#each rules as rule, index (index)}
			<li>
				<strong>{rule.title}</strong>
				{#if rule.description}<p class="muted">{rule.description}</p>{/if}
				{#if rule.subrules?.length}{@render list(rule.subrules)}{/if}
			</li>
		{/each}
	</ol>
{/snippet}

<Modal title={m.rules()} {onclose} wide>
	<Load load={() => api.communities.rules.get(community, channel ? { channel_id: channel } : {})}>
		{#snippet children(rules, reload)}
			{#if !rules.community.rules.length && !rules.channel?.rules.length}
				<p class="empty-state">{m.no_rules()}</p>
			{/if}
			{#if rules.community.rules.length}
				<h3>{m.community_rules()}</h3>
				{@render list(rules.community.rules)}
			{/if}
			{#if rules.channel?.rules.length}
				<h3>{m.channel_rules()}{name ? ` · # ${channelName(name)}` : ''}</h3>
				{@render list(rules.channel.rules)}
			{/if}
			{#if actor() && pending(rules)}
				<button
					type="button"
					class="primary"
					disabled={busy}
					// Se as regras mudaram enquanto eram lidas, a API recusa: recarrega.
					onclick={async () => {
						await accept(rules);
						if (error) await reload();
					}}
				>
					{m.accept_rules()}
				</button>
			{/if}
		{/snippet}
	</Load>
	{#if error}<p class="error" role="alert">{error}</p>{/if}
</Modal>

<style>
	h3 {
		margin: 0;
		font-size: 0.95rem;
	}
	ol {
		display: grid;
		gap: 0.6rem;
		margin: 0;
		padding-left: 1.4rem;
	}
	ol ol {
		margin-top: 0.4rem;
		list-style: lower-alpha;
	}
	p {
		margin: 0.15rem 0 0;
		font-size: 0.9rem;
		white-space: pre-wrap;
	}
</style>
