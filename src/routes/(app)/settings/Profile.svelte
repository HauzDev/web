<script lang="ts">
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import ImageUpload from '#lib/components/ImageUpload.svelte';
	import { api } from '#lib/api.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { idOf } from '#lib/acting.ts';
	import { OrganizationPermission, UploadLimit } from '@hauzdev/js';
	import { loadSession, organizationCan, session } from '#lib/session.svelte.ts';
	import { hue } from '#lib/text.ts';
	import { socials } from '#lib/socials.ts';
	import Badges from '#lib/components/Badges.svelte';
	import Form from '#lib/components/Form.svelte';
	import Modal from '#lib/components/Modal.svelte';
	import Share2 from '@lucide/svelte/icons/share-2';
	import UsernameDialog from './UsernameDialog.svelte';

	// Agindo como organização, o perfil editado é o dela (se a pessoa tiver permissão).
	const organization = $derived(session.organization);
	const user = $derived(organization?.profile ?? session.user!);
	const organizationId = $derived(organization && idOf(organization));
	const canRename = $derived(!organization || organizationCan(OrganizationPermission.EditUsername));
	let renaming = $state(false);
	let linking = $state(false);
	let draft = $state<Record<string, string>>({});
	const shown = $derived({
		name: draft.name ?? user.name ?? '',
		pronouns: draft.pronouns ?? user.pronoun ?? '',
		bio: draft.bio ?? user.bio ?? ''
	});
	const as = $derived(organizationId ? { organization_id: organizationId } : {});
	const editable = $derived(!organization || organizationCan(OrganizationPermission.EditProfile));
</script>

<div class="layout">
	<section class="s-section form">
		<p class="s-desc">{m.profile_desc()}</p>
		{#if !editable || (organization && !organizationId)}
			<p class="muted">{m.organization_profile_locked()}</p>
		{:else}
			<div class="field">
				<span>{m.username()}</span>
				<span class="affixed">
					<span class="prefix" aria-hidden="true">@</span>
					<input value={user.username} readonly aria-label={m.username()} />
					{#if canRename}
						<button type="button" onclick={() => (renaming = true)}>{m.edit()}</button>
					{/if}
				</span>
			</div>
			<div class="row images">
				<ImageUpload
					label={m.change_avatar()}
					max={UploadLimit.avatar}
					upload={async (file) => {
						await api.profile.setAvatar(file, as);
						await loadSession({ quiet: true });
					}}
				/>
				<ImageUpload
					label={m.change_banner()}
					max={UploadLimit.banner}
					upload={async (file) => {
						await api.profile.setBanner(file, as);
						await loadSession({ quiet: true });
					}}
				/>
			</div>
			<button type="button" class="socials" onclick={() => (linking = true)}>
				<Share2 size={16} aria-hidden="true" />
				{m.edit_socials()}
			</button>
			<Form
				floating
				onchange={(v) => (draft = v)}
				button={m.save()}
				fields={[
					{ name: 'name', label: m.name(), value: user.name ?? '' },
					{ name: 'pronouns', label: m.pronouns(), value: user.pronoun },
					{ name: 'bio', label: m.bio(), type: 'textarea', value: user.bio }
				]}
				submit={async (v) => {
					if (organization && organizationId) {
						await api.profile.update({
							organization_id: organizationId,
							name: v.name ?? '',
							pronouns: v.pronouns ?? '',
							bio: v.bio ?? ''
						});
					} else {
						await api.profile.update({
							name: v.name ?? null,
							pronouns: v.pronouns ?? '',
							bio: v.bio ?? ''
						});
					}
					await loadSession({ quiet: true });
				}}
			/>
		{/if}
		{#if organization && organizationId && organizationCan(OrganizationPermission.ManagePrivacy)}
			<Form
				floating
				button={m.save()}
				fields={[
					{
						name: 'hide_achievements',
						label: m.hide_achievements(),
						type: 'checkbox',
						value: String(organization.profile.hide_achievements)
					}
				]}
				submit={async (v) => {
					await api.profile.privacy({
						organization_id: organizationId,
						hide_achievements: v.hide_achievements === 'true'
					});
					await loadSession({ quiet: true });
				}}
			/>
		{/if}
	</section>
	<aside class="preview" style:--h={hue(user.username)}>
		<div
			class="banner"
			style:background={user.banner
				? `center / cover url(${api.media.imageUrl(user.banner)})`
				: undefined}
		></div>
		<span class="mono avatar" style:--h={hue(user.username)}>
			<AvatarContent avatar={user.avatar} name={user.username} size={256} />
		</span>
		<div class="body">
			<span class="name">
				<strong>{shown.name.trim() || user.username}</strong>
				<Badges profile={user} />
			</span>
			<small class="muted">
				@{user.username}{shown.pronouns.trim() ? ` · ${shown.pronouns.trim()}` : ''}
			</small>
			{#if shown.bio.trim()}<p>{shown.bio}</p>{/if}
		</div>
	</aside>
</div>

{#if linking}
	<Modal title={m.edit_socials()} onclose={() => (linking = false)}>
		<Form
			button={m.save()}
			fields={socials.map(({ name, label, icon, prefix, pattern }) => ({
				name,
				label,
				icon: icon.path,
				prefix,
				pattern,
				value: user[name]
			}))}
			submit={async (v) => {
				// Vazio remove a rede.
				const accounts = Object.fromEntries(socials.map(({ name }) => [name, v[name] ?? '']));
				await api.profile.update({ ...as, ...accounts });
				await loadSession({ quiet: true });
				linking = false;
			}}
		/>
	</Modal>
{/if}

{#if renaming}
	<UsernameDialog onclose={() => (renaming = false)} />
{/if}

<style>
	.socials {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		width: 100%;
		margin-bottom: 1rem;
	}
	.images {
		margin-bottom: 1rem;
	}
	.field {
		display: grid;
		gap: 0.35rem;
		margin-bottom: 1rem;
	}
	.affixed {
		display: flex;
		align-items: center;
		background: var(--bg);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		padding-left: 0.75rem;
	}
	.affixed input {
		flex: 1;
		min-width: 0;
		border: 0;
		background: none;
		box-shadow: none;
		padding-left: 0.1rem;
	}
	.prefix {
		color: var(--muted);
		user-select: none;
	}
	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 17rem;
		gap: 1.5rem;
		align-items: start;
	}
	.form {
		border: 0;
	}
	.preview {
		position: sticky;
		top: 0;
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		overflow: hidden;
	}
	.banner {
		height: 4.5rem;
		background: linear-gradient(
			120deg,
			light-dark(hsl(var(--h) 60% 80%), hsl(var(--h) 55% 30%)),
			color-mix(in srgb, var(--accent) 40%, transparent)
		);
	}
	.avatar {
		width: 4.5rem;
		height: 4.5rem;
		margin: -2.25rem 0 0 1rem;
		border-radius: 50%;
		font-size: 1.3rem;
		border: 5px solid var(--surface);
	}
	.body {
		display: flex;
		flex-direction: column;
		padding: 0.5rem 1rem 1rem;
	}
	.name {
		display: flex;
		align-items: center;
		gap: 0.35rem;
	}
	.body p {
		margin: 0.75rem 0 0;
		font-size: 0.9rem;
		white-space: pre-wrap;
	}
	@media (max-width: 1000px) {
		.layout {
			grid-template-columns: 1fr;
		}
		.preview {
			display: none;
		}
	}
</style>
