<script lang="ts">
	import Calendar from '@lucide/svelte/icons/calendar';
	import Check from '@lucide/svelte/icons/check';
	import type { Fragment, Id, PollResult } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { requireLogin } from '#lib/session.svelte.ts';
	import { errorText, pollDeadline } from '#lib/text.ts';
	import Highlight from './Highlight.svelte';
	import Markdown from './Markdown.svelte';
	import PostFile from './PostFile.svelte';
	import PostImages from './PostImages.svelte';
	import PostVideo from './PostVideo.svelte';

	let { postId, fragment }: { postId: Id; fragment: Fragment } = $props();

	let results = $state<PollResult>();
	let attending = $state<boolean>();
	let attendees = $state<number>();
	let error = $state('');

	const date = (value: string) =>
		new Date(value).toLocaleString(getLocale(), { dateStyle: 'medium', timeStyle: 'short' });

	async function attempt(action: () => Promise<unknown>) {
		error = '';
		try {
			await action();
		} catch (cause) {
			error = errorText(cause);
		}
	}

	const vote = (option_id: Id) =>
		requireLogin() &&
		attempt(async () => {
			await api.posts.votePoll(postId, fragment.id, { option_id });
			results = await api.posts.pollResults(postId, fragment.id);
		});

	let myVote = $derived(
		fragment.type === 'POLL' ? (results?.my_vote ?? fragment.my_vote) : undefined
	);
	let closed = $derived(
		fragment.type === 'POLL' && (!!myVote || new Date(fragment.ends_at) <= new Date())
	);

	// A API só manda os votos a quem já pode ver o resultado.
	let options = $derived(
		fragment.type === 'POLL'
			? fragment.options.map((option) => ({
					...option,
					votes: results?.options.find((item) => item.id === option.id)?.votes ?? option.votes
				}))
			: []
	);
	let shown = $derived(options.some((option) => option.votes !== undefined));
	let total = $derived(options.reduce((sum, option) => sum + (option.votes ?? 0), 0));
	let most = $derived(Math.max(0, ...options.map((option) => option.votes ?? 0)));

	const toggleAttendance = () =>
		requireLogin() &&
		attempt(async () => {
			const result = attending
				? await api.meetups.unattend(fragment.id)
				: await api.meetups.attend(fragment.id);
			attending = result.attending;
			attendees = result.attendees;
		});
</script>

{#if fragment.type === 'TEXT'}
	<Markdown source={fragment.content} />
{:else if fragment.type === 'IMAGE'}
	<PostImages images={fragment.images} />
{:else if fragment.type === 'VIDEO'}
	<PostVideo video={fragment.attachment} />
{:else if fragment.type === 'FILE'}
	<PostFile file={fragment.attachment} />
{:else if fragment.type === 'POLL'}
	<div class="stack poll">
		<strong><Highlight text={fragment.title} /></strong>
		{#each options as option (option.id)}
			{const votes = $derived(option.votes ?? 0)}
			{const share = $derived(total ? Math.round((votes / total) * 100) : 0)}
			<button
				class={['bar', votes > 0 && votes === most && 'win']}
				style:--w="{share}%"
				aria-pressed={myVote === option.id}
				disabled={closed}
				onclick={() => vote(option.id)}
			>
				<span>
					{option.option}
					{#if myVote === option.id}<Check size={15} aria-hidden="true" />{/if}
				</span>
				{#if shown}<b>{share}%</b>{/if}
			</button>
		{/each}
		<small class="muted">
			{#if shown}{total === 1 ? m.votes_count_one() : m.votes_count({ count: total })} ·{/if}
			<span title={date(fragment.ends_at)}>{pollDeadline(fragment.ends_at)}</span>
		</small>
	</div>
{:else}
	{const people = $derived(attendees ?? fragment.attendees)}
	<div class="stack event">
		<strong><Highlight text={fragment.title} /></strong>
		{#if fragment.content}<p><Highlight text={fragment.content} /></p>{/if}
		<small class="muted when">
			<Calendar size={14} aria-hidden="true" />
			<span>{date(fragment.starts_at)}{fragment.location ? ` · ${fragment.location}` : ''}</span>
		</small>
		<small class="muted" aria-live="polite">
			{people === 1 ? m.attendees_count_one() : m.attendees_count({ count: people })}
		</small>
		<button class={['attend', !attending && 'primary']} onclick={toggleAttendance}>
			{attending ? m.unattend() : m.attend()}
		</button>
	</div>
{/if}
{#if error}<p class="error" role="alert">{error}</p>{/if}

<style>
	p {
		margin: 0;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.poll,
	.event {
		gap: 0.4rem;
		padding: 1.1rem;
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: var(--surface);
	}
	.poll small {
		margin-top: 0.4rem;
	}
	.event {
		gap: 0.5rem;
	}
	.when {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.when :global(svg) {
		flex: none;
	}
	.when span {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.attend {
		align-self: flex-start;
		padding: 0.5rem 1.1rem;
		border-radius: 99px;
		font-weight: 600;
		font-size: 0.93rem;
	}
	.bar {
		position: relative;
		justify-content: space-between;
		padding: 0.45rem 0.7rem;
		border-color: transparent;
		border-radius: var(--radius-md);
		background: var(--bg);
		overflow: hidden;
		font-size: 0.92rem;
		font-weight: 400;
		text-align: start;
	}
	.bar:hover:not(:disabled) {
		border-color: var(--accent);
		background: var(--bg);
	}
	/* O resultado continua legível com a votação fechada. */
	.bar:disabled {
		opacity: 1;
	}
	.bar::before {
		content: '';
		position: absolute;
		inset: 0 auto 0 0;
		width: var(--w);
		background: var(--accent-soft);
		transition: width 0.6s var(--ease-out);
	}
	.bar.win::before {
		background: color-mix(in srgb, var(--accent) 35%, transparent);
	}
	.bar > * {
		position: relative;
	}
	.bar span {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.bar :global(svg) {
		vertical-align: -0.15em;
	}
	@media (prefers-reduced-motion: reduce) {
		.bar::before {
			transition: none;
		}
	}
</style>
