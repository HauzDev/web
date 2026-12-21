<script lang="ts">
	import { pending } from '#lib/savebar.svelte.ts';
	import { onDestroy, untrack } from 'svelte';
	import ImageUp from '@lucide/svelte/icons/image-up';
	import Plus from '@lucide/svelte/icons/plus';
	import Trash from '@lucide/svelte/icons/trash';
	import X from '@lucide/svelte/icons/x';
	import { CommunityPermission, UploadLimit, type App } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import Action from '#lib/components/Action.svelte';
	import AvatarContent from '#lib/components/AvatarContent.svelte';
	import Badges from '#lib/components/Badges.svelte';
	import { imageTypes } from '#lib/components/ImageUpload.svelte';
	import IconAction from '#lib/components/IconAction.svelte';
	import Load from '#lib/components/Load.svelte';
	import SettingsShell from '#lib/components/SettingsShell.svelte';
	import { href } from '#lib/nav.ts';
	import { flags } from '#lib/options.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText, hue } from '#lib/text.ts';
	import TokenBox from './TokenBox.svelte';

	/** Edita um app (`app`) ou, sem ele, cria um na organização `organizationId`. */
	let {
		app,
		organizationId = '',
		canReset = false,
		onclose,
		onchange,
		oncreated
	}: {
		app?: App;
		organizationId?: string;
		/** Tem Resetar token de app na organização. */
		canReset?: boolean;
		onclose: () => void;
		/** Chamado depois de salvar, para recarregar a lista. */
		onchange: () => Promise<void>;
		/** Só na criação: o token aparece uma única vez. */
		oncreated?: (token: string) => void;
	} = $props();

	// O app pode pedir até Administrador; na instalação só vale o que quem instala também tem.
	const permissionFlags = flags(CommunityPermission);

	interface Draft {
		username: string;
		name: string;
		bio: string;
		public: boolean;
		permissions: number;
	}
	const baseline = (): Draft => ({
		username: app?.profile.username ?? '',
		name: app?.profile.name ?? '',
		bio: app?.profile.bio ?? '',
		public: app?.public ?? true,
		permissions: app?.permissions ?? 0
	});
	/** O que o servidor tem; muda quando a lista recarrega depois de salvar. */
	const saved = $derived(baseline());
	let draft = $state<Draft>(untrack(baseline));
	let avatar = $state<File>();
	let banner = $state<File>();
	let avatarPreview = $state('');
	let bannerPreview = $state('');
	let tab = $state('profile');
	let busy = $state(false);
	let error = $state('');
	let imageError = $state('');
	let token = $state('');
	let member = $state('');
	let whitelistError = $state('');

	const creating = $derived(!app);
	const username = $derived(creating ? draft.username : (app?.profile.username ?? ''));
	const dirty = $derived(
		draft.name !== saved.name ||
			draft.bio !== saved.bio ||
			draft.public !== saved.public ||
			draft.permissions !== saved.permissions ||
			!!avatar ||
			!!banner
	);
	// Na criação a barra aparece assim que há um username.
	const visible = $derived(creating ? !!draft.username.trim() : dirty);

	function stage(kind: 'avatar' | 'banner', file: File | undefined) {
		imageError = '';
		if (!file) return;
		if (file.size > UploadLimit[kind]) {
			imageError = m.err_IMAGE_TOO_LARGE();
			return;
		}
		const url = URL.createObjectURL(file);
		if (kind === 'avatar') {
			if (avatarPreview) URL.revokeObjectURL(avatarPreview);
			[avatar, avatarPreview] = [file, url];
		} else {
			if (bannerPreview) URL.revokeObjectURL(bannerPreview);
			[banner, bannerPreview] = [file, url];
		}
	}
	function clearImages() {
		if (avatarPreview) URL.revokeObjectURL(avatarPreview);
		if (bannerPreview) URL.revokeObjectURL(bannerPreview);
		avatar = banner = undefined;
		avatarPreview = bannerPreview = '';
		imageError = '';
	}
	onDestroy(clearImages);

	pending(
		() =>
			visible && {
				save,
				reset: creating ? onclose : revert,
				busy,
				error,
				text: creating ? m.app_create_unsaved() : undefined,
				saveLabel: creating ? m.create() : undefined,
				resetLabel: creating ? m.cancel() : undefined
			}
	);

	function revert() {
		draft = baseline();
		clearImages();
		error = '';
	}

	async function save() {
		busy = true;
		error = '';
		try {
			if (app) {
				const changes = {
					...(draft.name !== saved.name ? { name: draft.name.trim() } : {}),
					...(draft.bio !== saved.bio ? { bio: draft.bio.trim() } : {}),
					...(draft.public !== saved.public ? { public: draft.public } : {}),
					...(draft.permissions !== saved.permissions ? { permissions: draft.permissions } : {})
				};
				if (Object.keys(changes).length) await api.apps.update(app.id, changes);
				if (avatar) await api.apps.setAvatar(app.id, avatar);
				if (banner) await api.apps.setBanner(app.id, banner);
				clearImages();
				await onchange();
			} else {
				const created = await api.apps.create(organizationId, {
					username: draft.username.trim(),
					...(draft.name.trim() ? { name: draft.name.trim() } : {}),
					...(draft.bio.trim() ? { bio: draft.bio.trim() } : {}),
					public: draft.public,
					permissions: draft.permissions
				});
				// O app já existe: uma imagem que falhe não desfaz a criação.
				try {
					if (avatar) await api.apps.setAvatar(created.app.id, avatar);
					if (banner) await api.apps.setBanner(created.app.id, banner);
				} catch {
					/* as imagens podem ser trocadas depois, ao gerenciar o app */
				}
				oncreated?.(created.token);
				await onchange();
				onclose();
			}
		} catch (cause) {
			error = errorText(cause);
		}
		busy = false;
	}

	const groups = $derived([
		{
			items: [
				{ id: 'profile', label: m.profile() },
				{ id: 'install', label: m.app_section_install() },
				...(app && canReset ? [{ id: 'token', label: m.app_section_token() }] : [])
			]
		},
		...(app
			? [{ items: [{ id: 'delete', label: m.delete_app(), icon: Trash, danger: true }] }]
			: [])
	]);
</script>

<SettingsShell bind:tab {groups} {onclose}>
	{#snippet header()}
		<div class="who">
			<span class="mono avatar-sm" style:--h={hue(username || '?')}>
				<AvatarContent avatar={app?.profile.avatar} name={username || '?'} />
			</span>
			<strong>{app ? app.profile.name || username : m.create_app()}</strong>
			{#if app}<Badges profile={app.profile} size={14} />{/if}
		</div>
	{/snippet}
	{#snippet children(id)}
		{#if id === 'profile'}
			<div class="visual">
				<div
					class="banner"
					style:background={bannerPreview
						? `center / cover url(${bannerPreview})`
						: app?.profile.banner
							? `center / cover url(${api.media.imageUrl(app.profile.banner)})`
							: undefined}
				>
					<label class="pick">
						<ImageUp size={16} />
						{m.change_banner()}
						<input
							type="file"
							accept={imageTypes}
							hidden
							onchange={(event) => {
								stage('banner', event.currentTarget.files?.[0]);
								event.currentTarget.value = '';
							}}
						/>
					</label>
				</div>
				<label class="mono avatar" style:--h={hue(username || '?')} title={m.change_avatar()}>
					{#if avatarPreview}
						<img src={avatarPreview} alt="" />
					{:else}
						<AvatarContent avatar={app?.profile.avatar} name={username || '?'} size={256} />
					{/if}
					<span class="over"><ImageUp size={20} /></span>
					<input
						type="file"
						accept={imageTypes}
						hidden
						aria-label={m.change_avatar()}
						onchange={(event) => {
							stage('avatar', event.currentTarget.files?.[0]);
							event.currentTarget.value = '';
						}}
					/>
				</label>
			</div>
			{#if imageError}<p class="error" role="alert">{imageError}</p>{/if}

			<div class="stack form">
				<label class="field">
					<span>{m.name()}</span>
					<input bind:value={draft.name} maxlength="50" />
				</label>
				<label class="field">
					<span>{m.username()}</span>
					<span class="affixed">
						<span class="prefix" aria-hidden="true">@</span>
						{#if creating}
							<input
								bind:value={draft.username}
								required
								autocapitalize="none"
								autocomplete="off"
								spellcheck="false"
							/>
						{:else}
							<input value={username} disabled />
						{/if}
					</span>
					<small class="muted">{creating ? m.app_username_fixed() : `ID ${app?.id}`}</small>
				</label>
				<label class="field">
					<span>{m.bio()}</span>
					<textarea rows="4" maxlength="700" bind:value={draft.bio}></textarea>
				</label>
			</div>
		{:else if id === 'install'}
			<div class="stack form">
				<label class="field">
					<span>{m.app_visibility()}</span>
					<select
						value={String(draft.public)}
						onchange={(event) => (draft.public = event.currentTarget.value === 'true')}
					>
						<option value="true">{m.app_option_public()}</option>
						<option value="false">{m.app_option_private()}</option>
					</select>
				</label>
				<fieldset>
					<legend>{m.app_requested_permissions()}</legend>
					{#each permissionFlags as flag (flag.bit)}
						<label class="check">
							<input
								type="checkbox"
								checked={(draft.permissions & flag.bit) !== 0}
								onchange={() => (draft.permissions ^= flag.bit)}
							/>
							{flag.label}
						</label>
					{/each}
				</fieldset>
				<p class="s-desc">{m.app_permissions_desc()}</p>
			</div>

			{#if app && !draft.public}
				<section class="s-section">
					<h2>{m.whitelist()}</h2>
					<p class="s-desc">{m.whitelist_desc()}</p>
					<Load load={() => api.apps.whitelist.list(app.id)}>
						{#snippet children(people, reload)}
							<ul class="s-list">
								{#each people as person (person.username)}
									<li>
										<a class="s-main" href={href(`/u/${person.username}`)}>
											{person.name || person.username}
											<small>@{person.username}</small>
										</a>
										<IconAction
											icon={X}
											label={m.remove()}
											run={() => api.apps.whitelist.remove(app.id, person.username).then(reload)}
										/>
									</li>
								{:else}
									<li class="s-empty">{m.empty()}</li>
								{/each}
							</ul>
							<form
								class="add"
								onsubmit={async (event) => {
									event.preventDefault();
									whitelistError = '';
									try {
										await api.apps.whitelist.add(app.id, member.replace(/^@/, '').trim());
										member = '';
										await reload();
									} catch (cause) {
										whitelistError = errorText(cause);
									}
								}}
							>
								<span class="affixed">
									<span class="prefix" aria-hidden="true">@</span>
									<input
										bind:value={member}
										required
										aria-label={m.username()}
										placeholder={m.username()}
										autocapitalize="none"
										autocomplete="off"
										spellcheck="false"
									/>
								</span>
								<button type="submit" aria-label={m.whitelist_add()} title={m.whitelist_add()}>
									<Plus size={16} />
								</button>
							</form>
							{#if whitelistError}<p class="error" role="alert">{whitelistError}</p>{/if}
						{/snippet}
					</Load>
				</section>
			{/if}
		{:else if id === 'token' && app && canReset}
			<div class="stack form">
				<p class="s-desc">{m.app_token_desc()}</p>
				{#if token}<TokenBox {token} />{/if}
				<div class="row">
					<Action
						label={m.app_token_new()}
						confirm
						run={async () => (token = (await api.apps.resetToken(app.id)).token)}
					/>
				</div>
			</div>
		{:else if id === 'delete' && app}
			<div class="stack form">
				<p class="s-desc">{m.delete_app_owner()}</p>
				<div class="row">
					<Action
						label={m.delete_app()}
						confirm
						run={async () => {
							await api.apps.delete(app.id);
							await onchange();
							onclose();
						}}
					/>
				</div>
			</div>
		{/if}
	{/snippet}
</SettingsShell>

<style>
	.who {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
	}
	.who strong {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.avatar-sm {
		flex: none;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 50%;
		font-size: 0.8rem;
	}
	.visual {
		position: relative;
		margin-bottom: 3.25rem;
	}
	.banner {
		display: flex;
		align-items: flex-start;
		justify-content: flex-end;
		height: 9rem;
		padding: 0.6rem;
		background: var(--card);
		border: 1px solid var(--line);
		border-radius: 12px;
	}
	.pick {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.35rem 0.7rem;
		background: #0009;
		color: white;
		border-radius: 8px;
		font-size: 0.85rem;
		cursor: pointer;
	}
	.avatar {
		position: absolute;
		left: 1.25rem;
		bottom: -2.75rem;
		width: 5.5rem;
		height: 5.5rem;
		border-radius: 50%;
		font-size: 1.5rem;
		border: 4px solid var(--panel-main);
		overflow: hidden;
		cursor: pointer;
	}
	.avatar img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.over {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		background: #0007;
		color: white;
		opacity: 0;
		transition: opacity 0.15s;
	}
	.avatar:hover .over,
	.avatar:focus-within .over {
		opacity: 1;
	}
	.affixed {
		display: flex;
		align-items: center;
		background: var(--bg);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		padding-left: 0.75rem;
	}
	.affixed:focus-within {
		border-color: var(--accent);
		box-shadow: 0 0 0 3px var(--accent-soft);
	}
	.affixed input,
	.affixed input:hover,
	.affixed input:focus {
		flex: 1;
		min-width: 0;
		border: 0;
		box-shadow: none;
		background: none;
		padding-left: 0.1rem;
	}
	.prefix {
		color: var(--muted);
		user-select: none;
	}
	.add {
		display: flex;
		gap: 0.5rem;
		margin-top: 0.75rem;
	}
	.add .affixed {
		flex: 1;
	}
	a.s-main {
		color: inherit;
		text-decoration: none;
	}
</style>
