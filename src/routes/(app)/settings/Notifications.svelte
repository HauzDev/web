<script lang="ts" module>
	import { m } from '#lib/paraglide/messages.js';
	import type { BrowserKind } from '#lib/browser-notifications.svelte.ts';

	// "events" é só um atalho da API para três destes; "moderation" só existe no navegador.
	const groups: { title: () => string; kinds: BrowserKind[] }[] = [
		{
			title: m.ng_people,
			kinds: ['follows', 'follow_requests', 'follow_accepted', 'best_friends']
		},
		{
			title: m.ng_posts,
			kinds: ['comments', 'mentions', 'likes', 'reposts', 'quotes', 'poll_votes', 'poll_ended']
		},
		{
			title: m.ng_ack,
			kinds: ['acknowledgments', 'acknowledgment_approved', 'acknowledgment_comments']
		},
		{
			title: m.ng_events,
			kinds: ['event_reminders', 'event_started', 'event_updates', 'event_attendees']
		},
		{
			title: m.ng_orgs,
			kinds: [
				'invites',
				'invite_used',
				'organization_invites',
				'organization_members',
				'organization_membership'
			]
		},
		{
			title: m.ng_communities,
			kinds: ['community_members', 'community_requests', 'community_roles', 'community_moderation']
		},
		{ title: m.ng_platform, kinds: ['moderation'] }
	];
	const kinds = groups.flatMap((group) => group.kinds);
	const EMAIL_KEYS = [
		'email_moderation',
		'email_community_moderation',
		'email_organization_invites',
		'email_organization_membership',
		'email_invites'
	] as const;
	const inApp = kinds.filter((kind) => kind !== 'moderation');
</script>

<script lang="ts">
	import type { NotificationSettings } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import {
		display,
		enable,
		preferences,
		savePreferences,
		supported
	} from '#lib/browser-notifications.svelte.ts';
	import { errorText, label } from '#lib/text.ts';
	import Form from '#lib/components/Form.svelte';
	import Load from '#lib/components/Load.svelte';
	import Matrix from './NotificationMatrix.svelte';

	const available = supported();
	let permission = $state(available ? Notification.permission : 'default');
	let browser = $state(preferences());
	const active = $derived(available && browser.enabled && permission === 'granted');
	let error = $state('');

	async function run(task: () => Promise<unknown>) {
		error = '';
		try {
			await task();
		} catch (cause) {
			error = errorText(cause);
		}
	}

	const turnOn = () =>
		run(async () => {
			permission = await enable();
			browser = preferences();
		});

	function turnOff() {
		browser = { ...preferences(), enabled: false };
		savePreferences(browser);
	}
</script>

<section class="s-section">
	<h2>{m.browser_title()}</h2>
	<p class="s-desc">{m.browser_desc()}</p>
	{#if !available}
		<p class="muted">{m.browser_unsupported()}</p>
	{:else if permission === 'denied'}
		<p class="error" role="alert">{m.browser_blocked()}</p>
	{:else if active}
		<div class="row">
			<span class="grow" role="status">{m.browser_on()}</span>
			<button
				onclick={() =>
					run(() => display('Hauz', { body: m.browser_test_body(), tag: 'hauz-test' }))}
			>
				{m.browser_test()}
			</button>
			<button onclick={turnOff}>{m.browser_disable()}</button>
		</div>
	{:else}
		<div class="row">
			<button class="primary" onclick={turnOn}>{m.browser_enable()}</button>
		</div>
	{/if}
	{#if error}<p class="error" role="alert">{error}</p>{/if}
</section>

<section class="s-section">
	<p class="s-desc">{m.notifications_desc()}</p>
	<Load load={() => api.me.notificationSettings()}>
		{#snippet children(settings)}
			{const emailKeys = $derived(EMAIL_KEYS)}
			<h3>{m.email_title()}</h3>
			<p class="s-desc">{m.email_important_desc()}</p>
			<Form
				floating
				button={m.save()}
				fields={[
					{
						name: 'email_all',
						label: m.email_all(),
						type: 'checkbox' as const,
						value: String(emailKeys.every((key) => settings[key]))
					},
					...emailKeys.map((key) => ({
						name: key,
						label: label('email', key.slice(6)),
						type: 'checkbox' as const,
						value: String(!!settings[key])
					})),
					{
						name: 'email_digest',
						label: m.email_digest(),
						type: 'checkbox' as const,
						value: String(!!settings.email_digest)
					}
				]}
				submit={async (v) => {
					const all = v.email_all === 'true';
					const wasAll = emailKeys.every((key) => settings[key]);
					const body: Record<string, boolean> = { email_digest: v.email_digest === 'true' };
					for (const key of emailKeys) body[key] = all !== wasAll ? all : v[key] === 'true';
					await api.me.notificationSettings(body as Partial<NotificationSettings>);
				}}
			/>
			<Matrix
				{groups}
				name={(kind) => label('notify', kind)}
				browser={active}
				app={Object.fromEntries(
					inApp.map((kind) => [kind, settings[kind as keyof NotificationSettings]])
				)}
				off={browser.off}
				save={async (app, off) => {
					await api.me.notificationSettings(app);
					browser = { ...preferences(), off };
					savePreferences(browser);
				}}
			/>
		{/snippet}
	</Load>
</section>
