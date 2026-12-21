<script lang="ts" module>
	import type { Id } from '@hauzdev/js';

	export interface Field {
		name: string;
		label: string;
		/** Caminho SVG (viewBox 24) desenhado ao lado do rótulo. */
		icon?: string;
		type?:
			| 'text'
			| 'email'
			| 'url'
			| 'password'
			| 'number'
			| 'datetime-local'
			| 'textarea'
			| 'select'
			| 'checkbox'
			| 'color'
			| 'flags'
			| 'multiselect';
		/** Em "multiselect" o valor é a lista marcada, um item por linha. */
		options?: { value: string; label: string }[];
		/** Para "flags": cada bit da máscara. */
		flags?: { bit: number; label: string; disabled?: boolean }[];
		value?: string;
		required?: boolean;
		/** Só para campos de texto: regex que o valor precisa casar para enviar. */
		pattern?: string;
		/** Só para campos de texto: mostra o valor sem deixar editar. */
		disabled?: boolean;
		/** Texto fixo antes do campo, fora do input (ex.: "@"). */
		prefix?: string;
		/** Confere, ao digitar, se o username está livre; o valor inicial é o atual. */
		availability?: { organizationId?: Id };
	}
	export type Values = Record<string, string | undefined>;
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { errorText } from '#lib/text.ts';
	import UsernameStatus from './UsernameStatus.svelte';
	import { pending } from '#lib/savebar.svelte.ts';

	let {
		fields,
		button,
		submit,
		title,
		onchange,
		floating = false,
		master = false,
		oncancel
	}: {
		fields: Field[];
		button: string;
		/** Os valores vão sem espaços nas pontas; campos vazios vêm como undefined. */
		submit: (values: Values) => Promise<unknown>;
		title?: string;
		/** Chamado a cada edição, antes de salvar, com os valores atuais. */
		onchange?: (values: Record<string, string>) => void;
		/** Sem botão: a barra "Há alterações" das configurações salva e reverte (só dentro do SettingsShell). */
		floating?: boolean;
		/** Mostra um interruptor que liga/desliga todos os campos "checkbox". */
		master?: boolean;
		/** Mostra "Cancelar" antes do botão principal. */
		oncancel?: () => void;
	} = $props();

	const initial = () =>
		Object.fromEntries(
			untrack(() => fields).map((field) => [
				field.name,
				field.value ??
					(field.type === 'select'
						? (field.options?.[0]?.value ?? '')
						: field.type === 'flags'
							? '0'
							: '')
			])
		);
	let values = $state<Record<string, string>>(initial());
	$effect(() => {
		onchange?.({ ...values });
	});
	let saved = $state(untrack(() => ({ ...values })));
	const dirty = $derived(Object.keys(values).some((key) => values[key] !== saved[key]));
	const switches = $derived(fields.filter((field) => field.type === 'checkbox'));
	const allOn = $derived(switches.every((field) => values[field.name] === 'true'));
	let busy = $state(false);
	let available = $state<Record<string, boolean | undefined>>({});
	const unavailable = $derived(Object.values(available).includes(false));
	let error = $state('');
	let ok = $state(false);
	let form = $state<HTMLFormElement>();

	// Em modo "floating" o botão some: a barra "Há alterações" das configurações salva e reverte.
	pending(
		() =>
			floating &&
			dirty && {
				save: () => form?.requestSubmit(),
				reset: () => (values = { ...saved }),
				busy,
				blocked: unavailable,
				error
			}
	);

	async function onsubmit(event: SubmitEvent) {
		event.preventDefault();
		busy = true;
		error = '';
		ok = false;
		try {
			await submit(
				Object.fromEntries(
					fields.map((field) => {
						const raw = values[field.name] ?? '';
						const value = field.type === 'password' ? raw : raw.trim();
						return [field.name, value || undefined];
					})
				)
			);
			ok = true;
			saved = { ...values };
		} catch (cause) {
			error = errorText(cause);
		}
		busy = false;
	}
</script>

<form class="stack" {onsubmit} bind:this={form}>
	{#if title}<h3>{title}</h3>{/if}
	{#if master}
		<label class="toggle-row">
			<span>{allOn ? m.disable_all() : m.enable_all()}</span>
			<input
				class="switch"
				type="checkbox"
				role="switch"
				checked={allOn}
				onchange={(event) => {
					for (const field of switches) values[field.name] = String(event.currentTarget.checked);
				}}
			/>
		</label>
	{/if}
	{#each fields as field (field.name)}
		{#if field.type === 'flags'}
			<fieldset>
				<legend>{field.label}</legend>
				{#each field.flags ?? [] as flag (flag.bit)}
					<label class="check">
						<input
							type="checkbox"
							checked={!flag.disabled && (Number(values[field.name]) & flag.bit) !== 0}
							disabled={flag.disabled}
							onchange={() => (values[field.name] = String(Number(values[field.name]) ^ flag.bit))}
						/>
						{flag.label}
					</label>
				{/each}
			</fieldset>
		{:else if field.type === 'multiselect'}
			<fieldset>
				<legend>{field.label}</legend>
				{#each field.options ?? [] as option (option.value)}
					{const picked = $derived((values[field.name] ?? '').split('\n').filter(Boolean))}
					<label class="check">
						<input
							type="checkbox"
							checked={picked.includes(option.value)}
							onchange={() =>
								(values[field.name] = (
									picked.includes(option.value)
										? picked.filter((item) => item !== option.value)
										: [...picked, option.value]
								).join('\n'))}
						/>
						{option.label}
					</label>
				{/each}
			</fieldset>
		{:else if field.type === 'checkbox'}
			<label class="toggle-row">
				<span>{field.label}</span>
				<input
					class="switch"
					type="checkbox"
					role="switch"
					checked={values[field.name] === 'true'}
					onchange={(event) => (values[field.name] = String(event.currentTarget.checked))}
				/>
			</label>
		{:else}
			<label class="field">
				<span class={[field.icon && 'iconed']}>
					{#if field.icon}
						<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
							<path d={field.icon} />
						</svg>
					{/if}
					{field.label}
				</span>
				{#if field.type === 'textarea'}
					<textarea rows="3" bind:value={values[field.name]} required={field.required}></textarea>
				{:else if field.type === 'select'}
					<select bind:value={values[field.name]}>
						{#each field.options ?? [] as option (option.value)}
							<option value={option.value}>{option.label}</option>
						{/each}
					</select>
				{:else}
					{#if field.prefix}
						<span class="affixed">
							<span class="prefix" aria-hidden="true">{field.prefix}</span>
							<input
								type={field.type ?? 'text'}
								value={values[field.name]}
								oninput={(event) => (values[field.name] = event.currentTarget.value)}
								required={field.required}
								pattern={field.pattern}
								disabled={field.disabled}
								autocapitalize="none"
								autocomplete="off"
								spellcheck="false"
							/>
						</span>
					{:else}
						<input
							type={field.type ?? 'text'}
							value={values[field.name]}
							oninput={(event) => (values[field.name] = event.currentTarget.value)}
							required={field.required}
							pattern={field.pattern}
							disabled={field.disabled}
						/>
					{/if}
				{/if}
				{#if field.availability}
					<UsernameStatus
						username={values[field.name] ?? ''}
						current={field.value}
						organizationId={field.availability.organizationId}
						bind:available={available[field.name]}
					/>
				{/if}
			</label>
		{/if}
	{/each}
	{#if error}<p class="error" role="alert">{error}</p>{/if}
	{#if ok}<p class="muted" role="status">{m.done()}</p>{/if}
	{#if !floating}
		<div class="actions">
			{#if oncancel}
				<button type="button" class="ghost" disabled={busy} onclick={oncancel}>{m.cancel()}</button>
			{/if}
			<button class="primary" disabled={busy || unavailable}>{button}</button>
		</div>
	{/if}
</form>

<style>
	.iconed {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.affixed {
		display: flex;
		align-items: center;
		background: var(--bg);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		padding-left: 0.75rem;
		transition:
			border-color 0.15s,
			box-shadow 0.15s;
	}
	.affixed:hover {
		border-color: var(--faint);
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
	.actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.5rem;
	}
</style>
