<script lang="ts">
	import Plus from '@lucide/svelte/icons/plus';
	import Trash from '@lucide/svelte/icons/trash';
	import { untrack } from 'svelte';
	import type { Id, Rule } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText } from '#lib/text.ts';
	import { pending } from '#lib/savebar.svelte.ts';

	/** Regras da comunidade ou, com `channel`, de um canal. */
	let { community, channel }: { community: string; channel?: Id | undefined } = $props();

	// Os limites que a API aplica.
	const MAX_RULES = 30;
	const MAX_SUBRULES = 20;

	interface Draft {
		key: number;
		title: string;
		description: string;
		subrules: Draft[];
	}

	let next = 0;
	const draft = (rule?: Rule): Draft => ({
		key: next++,
		title: rule?.title ?? '',
		description: rule?.description ?? '',
		subrules: (rule?.subrules ?? []).map(draft)
	});
	const toRule = (item: Draft): Rule => ({
		title: item.title.trim(),
		...(item.description.trim() ? { description: item.description.trim() } : {}),
		...(item.subrules.length ? { subrules: item.subrules.map(toRule) } : {})
	});

	let rules = $state<Draft[]>();
	/** As regras como estão salvas: base para saber se algo mudou e para reverter. */
	let original = $state.raw<Rule[]>([]);
	let busy = $state(false);
	let saved = $state(false);
	let error = $state('');
	let form = $state<HTMLFormElement>();

	const dirty = $derived(!!rules && JSON.stringify(rules.map(toRule)) !== JSON.stringify(original));
	pending(
		() =>
			dirty && {
				save: () => form?.requestSubmit(),
				reset: () => (rules = original.map(draft)),
				busy,
				error
			}
	);

	async function load() {
		error = '';
		try {
			const result = await api.communities.rules.get(
				community,
				channel ? { channel_id: channel } : {}
			);
			rules = ((channel ? result.channel : result.community)?.rules ?? []).map(draft);
			original = rules.map(toRule);
		} catch (cause) {
			error = errorText(cause);
		}
	}
	untrack(() => void load());

	async function save(event: SubmitEvent) {
		event.preventDefault();
		busy = true;
		saved = false;
		error = '';
		try {
			await api.communities.rules.set(community, {
				...(channel ? { channel_id: channel } : {}),
				rules: rules!.map(toRule)
			});
			original = rules!.map(toRule);
			saved = true;
		} catch (cause) {
			error = errorText(cause);
		}
		busy = false;
	}
</script>

{#snippet fields(list: Draft[], index: number, item: Draft, label: string)}
	<div class="row">
		<strong class="grow">{label}</strong>
		<button
			type="button"
			class="ghost"
			title={m.remove()}
			aria-label={`${m.remove()}: ${label}`}
			onclick={() => list.splice(index, 1)}
		>
			<Trash size={16} />
		</button>
	</div>
	<label class="field">
		<span>{m.title()}</span>
		<input bind:value={item.title} maxlength="120" required />
	</label>
	<label class="field">
		<span>{m.description()}</span>
		<textarea rows="2" bind:value={item.description} maxlength="1000"></textarea>
	</label>
{/snippet}

{#if rules}
	<form class="stack" onsubmit={save} bind:this={form} oninput={() => (saved = false)}>
		{#each rules as rule, index (rule.key)}
			<fieldset class="card stack">
				{@render fields(rules, index, rule, m.rule_number({ number: index + 1 }))}
				{#each rule.subrules as subrule, position (subrule.key)}
					<div class="sub stack">
						{@render fields(
							rule.subrules,
							position,
							subrule,
							m.rule_number({ number: `${index + 1}.${position + 1}` })
						)}
					</div>
				{/each}
				<div class="row">
					<button
						type="button"
						disabled={rule.subrules.length >= MAX_SUBRULES}
						onclick={() => rule.subrules.push(draft())}
					>
						<Plus size={16} />
						{m.add_subrule()}
					</button>
				</div>
			</fieldset>
		{:else}
			<p class="muted">{m.no_rules()}</p>
		{/each}
		<div class="row">
			<button
				type="button"
				disabled={rules.length >= MAX_RULES}
				onclick={() => rules!.push(draft())}
			>
				<Plus size={16} />
				{m.add_rule()}
			</button>
		</div>
		{#if saved}<p class="muted" role="status">{m.rules_saved()}</p>{/if}
	</form>
{:else if !error}
	<p role="status" class="loading">{m.loading()}</p>
{/if}
{#if error}<p class="error" role="alert">{error}</p>{/if}

<style>
	fieldset.card {
		display: flex;
	}
	.sub {
		border-left: 2px solid var(--line-strong);
		padding-left: 0.75rem;
	}
</style>
