<script lang="ts">
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';
	import MessageCirclePlus from '@lucide/svelte/icons/message-circle-plus';
	import Images from '@lucide/svelte/icons/images';
	import FileCode from '@lucide/svelte/icons/file-code';
	import Film from '@lucide/svelte/icons/film';
	import ListChecks from '@lucide/svelte/icons/list-checks';
	import Plus from '@lucide/svelte/icons/plus';
	import BookOpen from '@lucide/svelte/icons/book-open';
	import Trash from '@lucide/svelte/icons/trash';
	import Type from '@lucide/svelte/icons/type';
	import { untrack } from 'svelte';
	import { ApiError, UploadLimit, type NewFragment, type Post } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import { emojiInput } from '#lib/emoji.ts';
	import { m } from '#lib/paraglide/messages.js';
	import type { Picture } from '#lib/picture.ts';
	import { errorText } from '#lib/text.ts';
	import FileDraft from './FileDraft.svelte';
	import ImageDraft from './ImageDraft.svelte';
	import DestinationPicker from './DestinationPicker.svelte';
	import MarkdownInput from './MarkdownInput.svelte';
	import QuotedBox from './QuotedBox.svelte';
	import RulesDialog from './RulesDialog.svelte';

	interface Option {
		key: number;
		text: string;
	}

	interface Draft {
		key: number;
		type: 'TEXT' | 'POLL' | 'IMAGE' | 'VIDEO' | 'FILE';
		pictures: Picture[];
		/** O vídeo ou o arquivo de código. */
		attachment?: Picture | undefined;
		/** Texto, ou a pergunta da enquete. */
		text: string;
		options: Option[];
		minutes: number;
	}

	const durations = [
		{ minutes: 60, label: '1 h' },
		{ minutes: 1440, label: '1 d' },
		{ minutes: 4320, label: '3 d' },
		{ minutes: 10080, label: '7 d' }
	];

	let {
		parent,
		quote,
		community: initialCommunity = '',
		channel: initialChannel = '',
		ruled,
		onpublish
	}: {
		/** Id da postagem comentada; sem ele, publica uma postagem. */
		parent?: string | undefined;
		/** A postagem citada, mostrada abaixo; sem ela, publica uma postagem. */
		quote?: Post | undefined;
		/** Destino sugerido. */
		community?: string | undefined;
		channel?: string | undefined;
		/** Num comentário, a comunidade e o canal cujas regras valem. */
		ruled?: { community: string; channel?: string } | undefined;
		onpublish: (community: string, channel: string) => unknown;
	} = $props();

	/** A postagem (ou o comentário aberto) e cada comentário que vai junto. */
	interface Part {
		key: number;
		fragments: Draft[];
	}

	const maxReplies = 10;

	let next = 0;
	const option = (): Option => ({ key: next++, text: '' });
	const draft = (type: Draft['type']): Draft => ({
		key: next++,
		type,
		text: '',
		pictures: [],
		options: [option(), option()],
		minutes: 1440
	});

	let title = $state('');
	const part = (): Part => ({ key: next++, fragments: [draft('TEXT')] });
	let parts = $state<Part[]>([part()]);
	let community = $state(untrack(() => initialCommunity));
	let channel = $state(untrack(() => initialChannel));
	let sending = $state(false);
	let error = $state('');

	/** Acrescenta um fragmento. O texto que a postagem traz de início some se ainda estiver
	 *  vazio: quem escolhe outro tipo (imagens, enquete...) não precisa apagá-lo à mão. */
	function add(fragments: Draft[], type: Draft['type']) {
		const [first] = fragments;
		if (type !== 'TEXT' && fragments.length === 1 && first!.type === 'TEXT' && !first!.text.trim())
			fragments.splice(0, 1, draft(type));
		else fragments.push(draft(type));
	}

	function shift<T>(list: T[], index: number, delta: number) {
		const [item] = list.splice(index, 1);
		list.splice(index + delta, 0, item!);
	}

	const complete = (item: Draft) =>
		item.type === 'IMAGE'
			? item.pictures.length > 0
			: item.type === 'VIDEO' || item.type === 'FILE'
				? !!item.attachment
				: !!item.text.trim() &&
					(item.type === 'TEXT' || item.options.every((choice) => choice.text.trim()));
	const files = (item: Draft) =>
		item.type === 'IMAGE' ? item.pictures : item.attachment ? [item.attachment] : [];
	// Os limites valem por postagem, e cada comentário é uma.
	const fits = ({ fragments }: Part) =>
		fragments.flatMap((item) => item.pictures).length <= UploadLimit.postImages &&
		fragments.flatMap(files).reduce((total, picked) => total + picked.file.size, 0) <=
			UploadLimit.post;
	let tooBig = $derived(!parts.every(fits));

	/** Imagens coladas (CTRL+V) à espera de um grupo, quando há mais de um. */
	let pasted = $state.raw<File[]>();
	const targets = () =>
		parts.flatMap((item) => item.fragments).filter((item) => item.type === 'IMAGE');

	function dropPasted(target: Draft) {
		const room = UploadLimit.fragmentImages - target.pictures.length;
		for (const file of (pasted ?? []).slice(0, room))
			target.pictures.push({ file, url: URL.createObjectURL(file) });
		pasted = undefined;
	}

	function paste(event: ClipboardEvent) {
		const images = [...(event.clipboardData?.files ?? [])].filter((file) =>
			file.type.startsWith('image/')
		);
		if (!images.length) return;
		event.preventDefault();
		const groups = targets().filter((item) => item.pictures.length < UploadLimit.fragmentImages);
		pasted = images;
		if (groups.length === 1) dropPasted(groups[0]!);
		else if (!groups.length) {
			add(parts[0]!.fragments, 'IMAGE');
			// Precisa do proxy do estado, não do objeto solto.
			dropPasted(parts[0]!.fragments.at(-1)!);
		}
	}

	/** Envia o que ainda não foi enviado; o id fica guardado para uma nova tentativa. */
	async function send() {
		for (const item of parts.flatMap((part) => part.fragments))
			for (const picked of files(item))
				picked.id ??= (
					item.type === 'VIDEO'
						? await api.media.uploadVideo(picked.file)
						: item.type === 'FILE'
							? await api.media.uploadFile(picked.file, picked.file.name)
							: await api.media.upload(picked.file)
				).id;
	}
	let ready = $derived(
		!tooBig && parts.every((item) => item.fragments.every(complete)) && (!community || !!channel)
	);

	let rulesAt = $derived(parent ? ruled : community ? { community, channel } : undefined);
	/** Livro de regras aberto; `retry` publica assim que forem aceitas. */
	let rulebook = $state<{ retry: boolean }>();

	async function publish(event?: SubmitEvent) {
		event?.preventDefault();
		sending = true;
		error = '';
		try {
			await send();
			const toData = ({ fragments }: Part): NewFragment[] =>
				fragments.map((item) =>
					item.type === 'IMAGE'
						? { type: 'IMAGE', pid: item.pictures.map((picture) => picture.id!) }
						: item.type === 'VIDEO' || item.type === 'FILE'
							? { type: item.type, pid: [item.attachment!.id!] }
							: item.type === 'TEXT'
								? { type: 'TEXT', content: item.text.trim() }
								: {
										type: 'POLL',
										title: item.text.trim(),
										options: item.options.map((choice) => choice.text.trim()),
										ends_at: item.minutes
									}
				);
			const [first, ...rest] = parts;
			const data = toData(first!);
			const replies = rest.map((item) => ({ data: toData(item) }));
			const to = community ? { community, channel_id: channel } : {};
			const heading = title.trim() ? { title: title.trim() } : {};
			if (quote) await api.posts.quote(quote.id, { data, ...heading, ...to });
			else
				await api.posts.create({
					data,
					...heading,
					...(parent ? { parent_id: parent } : {}),
					...(replies.length ? { replies } : {}),
					...to
				});
			await onpublish(community, channel);
		} catch (cause) {
			if (rulesAt && cause instanceof ApiError && cause.reason === 'RULES_PENDING')
				rulebook = { retry: true };
			else error = errorText(cause);
		}
		sending = false;
	}
</script>

<form class="stack" onsubmit={publish} onpaste={paste}>
	{#if pasted}
		<div class="card stack" role="group" aria-label={m.paste_where()}>
			<strong>{m.paste_where()}</strong>
			<div class="row">
				{#each targets() as target, index (target.key)}
					<button type="button" onclick={() => dropPasted(target)}>
						{m.images()}
						{index + 1} ({target.pictures.length})
					</button>
				{/each}
				<button type="button" onclick={() => (pasted = undefined)}>{m.cancel()}</button>
			</div>
		</div>
	{/if}
	{#if !parent}
		<DestinationPicker
			bind:community
			bind:channel
			share={!!quote}
			onerror={(message) => (error = message)}
		/>
	{/if}

	{#if !parent}
		<label class="field">
			<span>{m.title()}</span>
			<input {@attach emojiInput} bind:value={title} />
		</label>
	{/if}

	{#snippet editor(fragments: Draft[])}
		{#each fragments as item, index (item.key)}
			<fieldset class="card stack">
				<div class="row">
					<strong class="grow">
						{item.type === 'TEXT'
							? m.text()
							: item.type === 'POLL'
								? m.poll()
								: item.type === 'IMAGE'
									? m.images()
									: item.type === 'VIDEO'
										? m.video()
										: m.code_file()}
					</strong>
					<!-- Com um fragmento só, não há para onde mover nem o que remover. -->
					{#if fragments.length > 1}
						<button
							class="ghost tool"
							type="button"
							aria-label={m.move_up()}
							title={m.move_up()}
							disabled={index === 0}
							onclick={() => shift(fragments, index, -1)}
						>
							<ArrowUp size={16} />
						</button>
						<button
							class="ghost tool"
							type="button"
							aria-label={m.move_down()}
							title={m.move_down()}
							disabled={index === fragments.length - 1}
							onclick={() => shift(fragments, index, 1)}
						>
							<ArrowDown size={16} />
						</button>
						<button
							class="ghost tool"
							type="button"
							aria-label={m.remove()}
							title={m.remove()}
							disabled={fragments.length === 1}
							onclick={() => fragments.splice(index, 1)}
						>
							<Trash size={16} />
						</button>
					{/if}
				</div>
				{#if item.type === 'IMAGE'}
					<ImageDraft bind:pictures={item.pictures} />
				{:else if item.type === 'VIDEO' || item.type === 'FILE'}
					<FileDraft kind={item.type} bind:picked={item.attachment} />
				{:else if item.type === 'TEXT'}
					<MarkdownInput bind:value={item.text} label={m.text()} placeholder={m.write()} />
				{:else}
					<label class="field">
						<span>{m.question()}</span>
						<input {@attach emojiInput} bind:value={item.text} />
					</label>
					<div class="stack" role="group" aria-label={m.poll_options()}>
						<span class="field">{m.poll_options()}</span>
						{#each item.options as choice, position (choice.key)}
							<div class="row choice">
								<input
									{@attach emojiInput}
									class="grow option"
									bind:value={choice.text}
									aria-label={`${m.option()} ${position + 1}`}
									placeholder={`${m.option()} ${position + 1}`}
								/>
								<button
									class="ghost tool"
									type="button"
									aria-label={m.move_up()}
									title={m.move_up()}
									disabled={position === 0}
									onclick={() => shift(item.options, position, -1)}
								>
									<ArrowUp size={16} />
								</button>
								<button
									class="ghost tool"
									type="button"
									aria-label={m.move_down()}
									title={m.move_down()}
									disabled={position === item.options.length - 1}
									onclick={() => shift(item.options, position, 1)}
								>
									<ArrowDown size={16} />
								</button>
								<button
									class="ghost tool"
									type="button"
									aria-label={m.remove()}
									title={m.remove()}
									disabled={item.options.length <= 2}
									onclick={() => item.options.splice(position, 1)}
								>
									<Trash size={16} />
								</button>
							</div>
						{/each}
						<div class="row">
							<button
								type="button"
								disabled={item.options.length >= 10}
								onclick={() => item.options.push(option())}
							>
								<Plus size={16} />
								{m.add_option()}
							</button>
						</div>
					</div>
					<label class="field">
						<span>{m.poll_duration()}</span>
						<select bind:value={item.minutes}>
							{#each durations as duration (duration.minutes)}
								<option value={duration.minutes}>{duration.label}</option>
							{/each}
						</select>
					</label>
				{/if}
			</fieldset>
		{/each}
	{/snippet}

	{#snippet addFragment(fragments: Draft[])}
		<button type="button" onclick={() => add(fragments, 'TEXT')}>
			<Plus size={16} />
			<Type size={16} />
			{m.text()}
		</button>
		<button type="button" onclick={() => add(fragments, 'POLL')}>
			<Plus size={16} />
			<ListChecks size={16} />
			{m.poll()}
		</button>
		<button type="button" onclick={() => add(fragments, 'IMAGE')}>
			<Plus size={16} />
			<Images size={16} />
			{m.images()}
		</button>
		<button type="button" onclick={() => add(fragments, 'VIDEO')}>
			<Plus size={16} />
			<Film size={16} />
			{m.video()}
		</button>
		<button type="button" onclick={() => add(fragments, 'FILE')}>
			<Plus size={16} />
			<FileCode size={16} />
			{m.code_file()}
		</button>
	{/snippet}

	{#each parts as item, position (item.key)}
		<div class={['stack', position > 0 && 'reply']}>
			{#if position > 0}
				<div class="row">
					<strong class="grow">{m.comment_number({ number: position })}</strong>
					<button
						type="button"
						aria-label={m.move_up()}
						title={m.move_up()}
						disabled={position === 1}
						onclick={() => shift(parts, position, -1)}
					>
						<ArrowUp size={16} />
					</button>
					<button
						type="button"
						aria-label={m.move_down()}
						title={m.move_down()}
						disabled={position === parts.length - 1}
						onclick={() => shift(parts, position, 1)}
					>
						<ArrowDown size={16} />
					</button>
					<button
						type="button"
						aria-label={m.remove()}
						title={m.remove()}
						onclick={() => parts.splice(position, 1)}
					>
						<Trash size={16} />
					</button>
				</div>
			{/if}
			{@render editor(item.fragments)}
			{#if position === 0 && quote}<QuotedBox original={quote} />{/if}
			<div class="row">
				{@render addFragment(item.fragments)}
				<span class="grow"></span>
				{#if !quote && !parent}
					<button
						type="button"
						disabled={parts.length > maxReplies}
						onclick={() => parts.splice(position + 1, 0, part())}
					>
						<MessageCirclePlus size={16} />
						{m.add_comment()}
					</button>
				{/if}
			</div>
		</div>
	{/each}

	{#if tooBig}<p class="error" role="alert">{m.err_MEDIA_TOO_LARGE()}</p>{/if}
	<div class="row">
		<span class="grow"></span>
		{#if rulesAt}
			<button
				type="button"
				title={m.rules()}
				aria-label={m.rules()}
				onclick={() => (rulebook = { retry: false })}
			>
				<BookOpen size={16} />
			</button>
		{/if}
		<button class="primary" disabled={sending || !ready}>{m.publish()}</button>
	</div>
	{#if error}<p class="error" role="alert">{error}</p>{/if}
</form>

{#if rulebook && rulesAt}
	<RulesDialog
		community={rulesAt.community}
		channel={rulesAt.channel || undefined}
		onaccept={rulebook.retry ? () => publish() : undefined}
		onclose={() => (rulebook = undefined)}
	/>
{/if}

<style>
	/* Botões só com ícone (mover, remover): compactos, para caber ao lado do campo. */
	.tool {
		flex: none;
		width: 2.25rem;
		padding: 0;
	}
	/* Opção da enquete: campo e botões sempre na mesma linha. */
	.choice {
		flex-wrap: nowrap;
		gap: 0.25rem;
	}
	.choice .option {
		min-width: 0;
	}

	fieldset.card {
		display: flex;
	}
	.reply {
		border-left: 2px solid var(--line-strong);
		padding-left: 0.75rem;
	}
	input.option {
		width: auto;
	}
	button :global(svg) {
		vertical-align: -3px;
	}
</style>
