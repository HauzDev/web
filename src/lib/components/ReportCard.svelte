<script lang="ts">
	import type { Fragment as PostFragment, Profile, Report } from '@hauzdev/js';
	import type { Snippet } from 'svelte';
	import { href } from '#lib/nav.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { date, label } from '#lib/text.ts';
	import Fragment from './Fragment.svelte';

	/** O que a API manda junto da denúncia (a lib ainda não declara). */
	type Detailed = Report & {
		profile?: Profile;
		post?: { title?: string; fragments?: PostFragment[] };
		reporter?: Profile;
		handled_by?: Profile;
	};

	let { report, children }: { report: Report; children?: Snippet } = $props();

	let { profile, post, reporter, handled_by } = $derived(report as Detailed);
</script>

{#snippet user(username: string)}
	<a href={href(`/u/${username}`)}>@{username}</a>
{/snippet}

<div class="card stack">
	<span>
		<strong>{report.target_type === 'POST' ? m.post() : m.profile()}</strong>
		{#if profile}{@render user(profile.username)}{/if}
		<small class="muted">{date(report.created_at)}</small>
	</span>
	{#if report.post_id}
		<div class="stack">
			{#if post?.title}<strong>{post.title}</strong>{/if}
			{#each post?.fragments ?? [] as fragment (fragment.id)}
				<Fragment postId={report.post_id} {fragment} />
			{/each}
			<a href={href(`/p/${report.post_id}`)}><small>{m.view_post()}</small></a>
		</div>
	{:else if profile?.bio}
		<p>{profile.bio}</p>
	{/if}
	<span>{m.reason()}: <strong>{label('enum', report.reason)}</strong></span>
	{#if report.details}<p>{report.details}</p>{/if}
	{#if reporter}<span>{m.report_reported_by()}: {@render user(reporter.username)}</span>{/if}
	{#if report.status !== 'OPEN' && report.handled_at}
		<span>
			<strong>{report.status === 'RESOLVED' ? m.report_upheld() : m.report_refused()}</strong>
		</span>
		{#if report.note}<p>{m.report_justification()}: {report.note}</p>{/if}
		<span>
			{m.report_decided_by()}:
			{#if handled_by}{@render user(handled_by.username)}{:else}—{/if}
			<small class="muted">{date(report.handled_at)}</small>
		</span>
	{/if}
	{@render children?.()}
</div>

<style>
	/* O espaço entre as linhas vem da pilha; parágrafos não somam margem própria. */
	.card {
		gap: 0.5rem;
	}
	p {
		margin: 0;
	}
	/* O conteúdo denunciado fica destacado do resto, como uma citação. */
	.card > p:first-of-type,
	.card > .stack {
		padding: 0.5rem 0.75rem;
		border-left: 3px solid var(--line-strong);
		background: color-mix(in srgb, var(--card) 50%, transparent);
		border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
	}
</style>
