<script lang="ts">
	import { popover } from '#lib/a11y.ts';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import Flag from '@lucide/svelte/icons/flag';
	import Link from '@lucide/svelte/icons/link';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Gavel from '@lucide/svelte/icons/gavel';
	import Pencil from '@lucide/svelte/icons/pencil';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import ShieldCheck from '@lucide/svelte/icons/shield-check';
	import Trash from '@lucide/svelte/icons/trash';
	import EyeOff from '@lucide/svelte/icons/eye-off';
	import Ban from '@lucide/svelte/icons/ban';
	import MessageCircle from '@lucide/svelte/icons/message-circle';
	import Repeat from '@lucide/svelte/icons/repeat-2';
	import MessageSquareQuote from '@lucide/svelte/icons/message-square-quote';
	import X from '@lucide/svelte/icons/x';
	import type { Post } from '@hauzdev/js';
	import { api } from '#lib/api.ts';
	import type { ModerationAction } from './ModerationDialog.svelte';
	import { requireLogin, session } from '#lib/session.svelte.ts';
	import { m } from '#lib/paraglide/messages.js';

	let {
		mine,
		oncopy,
		onedit,
		ondelete,
		onreport,
		onmoderate,
		post,
		onmuted,
		oncomment,
		onrepost,
		onquote,
		onunview,
		fromFeed = false
	}: {
		/** A postagem é de quem está agindo: pode editar e apagar; senão, denunciar. */
		mine: boolean;
		oncopy: () => unknown;
		onedit: () => unknown;
		ondelete: () => unknown;
		onreport: () => unknown;
		/** Só equipe da plataforma vê o submenu de moderação. */
		onmoderate?: (action: ModerationAction) => unknown;
		/** Com a postagem, o menu oferece os "não recomendar". */
		post?: Post | undefined;
		/** Depois de pedir para não recomendar: o cartão some. */
		onmuted?: () => unknown;
		oncomment?: () => unknown;
		onrepost?: () => unknown;
		onquote?: () => unknown;
		/** No histórico de visualizados: o X ao lado dos 3 pontos. */
		onunview?: () => unknown;
		/** A postagem veio de um feed (de comunidade): só então há "não recomendar". */
		fromFeed?: boolean;
	} = $props();

	async function mute(kind: 'COMMUNITY' | 'CHANNEL' | 'PROFILE' | 'POST', target: string) {
		open = false;
		if (!requireLogin()) return;
		try {
			await api.me.feedMutes.add({ kind, target });
			onmuted?.();
		} catch {
			// Sem aviso: o pedido simplesmente não foi guardado.
		}
	}

	let open = $state(false);
	let moderating = $state(false);
	/** Posição do ponteiro quando aberto pelo botão direito. */
	let at = $state<{ x: number; y: number }>();

	export function openAt(x: number, y: number) {
		at = {
			x: Math.max(8, Math.min(x, window.innerWidth - 250)),
			y: Math.max(8, Math.min(y, window.innerHeight - 320))
		};
		moderating = !!session.staff;
		open = true;
	}

	function choose(action: () => unknown) {
		open = false;
		moderating = false;
		void action();
	}
</script>

<div class={['wrap', open && 'shown']}>
	{#if onunview}
		<button
			class="ghost more always"
			aria-label={m.remove_from_history()}
			title={m.remove_from_history()}
			onclick={() => void onunview()}
		>
			<X size={18} />
		</button>
	{/if}
	<button
		class="ghost more"
		aria-label={m.more_options()}
		title={m.more_options()}
		aria-expanded={open}
		onclick={() => {
			at = undefined;
			open = !open;
		}}
	>
		<Ellipsis size={18} />
	</button>
	{#if open}
		<button
			class="backdrop"
			tabindex="-1"
			aria-hidden="true"
			aria-label={m.close()}
			onclick={() => (open = false)}
		></button>
		<div
			class={['dropdown', at && 'at']}
			style:left={at && `${at.x}px`}
			style:top={at && `${at.y}px`}
			{@attach popover(() => (open = false))}
		>
			{#if oncomment}
				<button onclick={() => choose(oncomment)}>
					<MessageCircle size={16} />
					{m.comment_action()}
				</button>
			{/if}
			{#if onrepost}
				<button onclick={() => choose(onrepost)}><Repeat size={16} /> {m.repost()}</button>
			{/if}
			{#if onquote}
				<button onclick={() => choose(onquote)}>
					<MessageSquareQuote size={16} />
					{m.quote_action()}
				</button>
			{/if}
			<button onclick={() => choose(oncopy)}><Link size={16} /> {m.copy_link()}</button>
			{#if mine}
				<button onclick={() => choose(onedit)}><Pencil size={16} /> {m.edit()}</button>
				<button class="error" onclick={() => choose(ondelete)}>
					<Trash size={16} />
					{m.delete()}
				</button>
			{:else}
				<button class="error" onclick={() => choose(onreport)}>
					<Flag size={16} />
					{m.report()}
				</button>
			{/if}
			{#if post && !mine}
				<hr />
				<button onclick={() => void mute('POST', String(post.id))}>
					<EyeOff size={16} />
					{m.not_interested()}
				</button>
			{/if}
			{#if post && !mine && fromFeed && post.community}
				<button onclick={() => void mute('PROFILE', post.author.username)}>
					<Ban size={16} />
					{m.dont_recommend_user()}
				</button>
			{/if}
			{#if post?.community && fromFeed}
				<button onclick={() => void mute('COMMUNITY', post.community!.name)}>
					<Ban size={16} />
					{m.dont_recommend_community()}
				</button>
				{#if post.community_channel}
					{const channel = $derived(post.community_channel)}
					<button onclick={() => void mute('CHANNEL', String(channel.id))}>
						<Ban size={16} />
						{m.dont_recommend_channel()}
					</button>
				{/if}
			{/if}
			{#if session.staff && onmoderate}
				<button aria-expanded={moderating} onclick={() => (moderating = !moderating)}>
					<ShieldCheck size={16} />
					<span class="grow">{m.moderation()}</span>
					<ChevronRight size={16} class={moderating ? 'turned' : ''} />
				</button>
				{#if moderating}
					<div class="submenu">
						<button class="error" onclick={() => choose(() => onmoderate('remove'))}>
							<Trash size={16} />
							{m.remove_post()}
						</button>
						<button onclick={() => choose(() => onmoderate('restore'))}>
							<RotateCcw size={16} />
							{m.restore_post()}
						</button>
						<button class="error" onclick={() => choose(() => onmoderate('punish'))}>
							<Gavel size={16} />
							{m.punish_author()}
						</button>
					</div>
				{/if}
			{/if}
		</div>
	{/if}
</div>

<style>
	.wrap {
		position: relative;
		margin-left: auto;
		align-self: flex-start;
	}
	.wrap {
		display: flex;
		gap: 0.1rem;
	}
	.more {
		min-height: 0;
		padding: 0.3rem;
	}
	/* Só aparece com o ponteiro sobre a postagem (ou menu aberto); no toque, só pelo clique longo. */
	.more:not(.always) {
		opacity: 0;
		pointer-events: none;
	}
	.wrap.shown .more:not(.always),
	:global(article:hover) .more:not(.always),
	.more:not(.always):focus-visible {
		opacity: 1;
		pointer-events: auto;
	}
	@media (hover: none) {
		.more:not(.always) {
			display: none;
		}
	}
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 3;
		background: none;
		border: 0;
		cursor: default;
	}
	.dropdown {
		position: absolute;
		top: calc(100% + 0.25rem);
		right: 0;
		z-index: 4;
		width: 15rem;
		display: flex;
		flex-direction: column;
		padding: 0.35rem;
		background: var(--surface);
		border: 1px solid var(--line-strong);
		border-radius: 12px;
		box-shadow: var(--shadow);
	}
	.dropdown button {
		justify-content: flex-start;
		gap: 0.55rem;
		background: none;
		border: 0;
		border-radius: 8px;
	}
	.dropdown.at {
		position: fixed;
		right: auto;
	}
	.submenu {
		display: flex;
		flex-direction: column;
		margin: 0.1rem 0 0 0.9rem;
		padding-left: 0.35rem;
		border-left: 1px solid var(--line-strong);
	}
	.grow {
		text-align: left;
	}
	.dropdown :global(.turned) {
		transform: rotate(90deg);
	}
	hr {
		width: 100%;
		margin: 0.25rem 0;
		border: 0;
		border-top: 1px solid var(--line-strong);
	}
	.dropdown button:hover {
		background: var(--hover);
	}
</style>
