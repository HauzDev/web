<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import X from '@lucide/svelte/icons/x';
	import type { AcknowledgmentAudience } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { options } from '#lib/options.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { session } from '#lib/session.svelte.ts';
	import { date } from '#lib/text.ts';
	import Form from '#lib/components/Form.svelte';
	import Load from '#lib/components/Load.svelte';
	import IconAction from '#lib/components/IconAction.svelte';

	const audiences = ['FRIENDS', 'BEST_FRIENDS', 'NOBODY'];
	const profile = $derived(session.user!);
</script>

<section class="s-section">
	<h2>{m.approve()}</h2>
	<p class="s-desc">{m.acks_pending_desc()}</p>
	<Load load={() => api.profile.acknowledgments.list({ status: 'pending' })}>
		{#snippet children(items, reload)}
			<ul class="s-list">
				{#each items as ack (ack.id)}
					<li>
						<span class="s-main">
							<strong>@{ack.sender?.username} <small>{date(ack.created_at)}</small></strong>
							<span>{ack.message}</span>
						</span>
						<IconAction
							icon={Check}
							label={m.approve()}
							run={() => api.profile.acknowledgments.approve(ack.id).then(reload)}
						/>
						<IconAction
							icon={X}
							label={m.delete()}
							confirm
							run={() => api.profile.acknowledgments.delete(ack.id).then(reload)}
						/>
					</li>
				{:else}
					<li class="s-empty">{m.empty()}</li>
				{/each}
			</ul>
		{/snippet}
	</Load>
</section>

<section class="s-section">
	<h2>{m.settings()}</h2>
	<p class="s-desc">{m.acks_settings_desc()}</p>
	<Form
		floating
		button={m.save()}
		fields={[
			{
				name: 'from',
				label: m.acks_from(),
				type: 'select',
				options: options(audiences),
				value: profile.acknowledgments_from
			},
			{
				name: 'comments',
				label: m.ack_comments_from(),
				type: 'select',
				options: options(audiences),
				value: profile.acknowledgment_comments_from
			}
		]}
		submit={async (v) => {
			Object.assign(
				profile,
				await api.profile.settings({
					acknowledgments_from: v.from as AcknowledgmentAudience,
					acknowledgment_comments_from: v.comments as AcknowledgmentAudience
				})
			);
		}}
	/>
</section>
