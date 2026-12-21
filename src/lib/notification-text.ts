import type { Notification } from '@hauzdev/js';
import { m } from '#lib/paraglide/messages.js';
import { getLocale } from '#lib/paraglide/runtime.js';
import { date } from '#lib/text.ts';

/** Campos que a API já envia e a versão publicada da lib ainda não declara. */
export type AppNotification = Notification & {
	excerpt?: string;
	organization?: string;
	until?: string;
};

export interface Part {
	text: string;
	username?: string;
}

export interface Description {
	/** Quem fez, para vir antes da frase; vazio nos avisos do sistema. */
	who: Part[];
	text: string;
	community?: string;
	/** Trecho do conteúdo, escrito por uma pessoa. */
	excerpt?: string;
	/** Título do evento, novo horário, fim do silenciamento. */
	detail?: string;
	/** Para onde o aviso leva, sem o prefixo do app. */
	path?: string;
}

/** "@a, @b e mais 3". */
function people(item: AppNotification): Part[] {
	const names = (item.actors ?? []).map((actor) => actor.username);
	const rest = (item.count ?? 0) - names.length;
	const list = [...names.map((name) => `@${name}`), ...(rest ? [m.and_more({ count: rest })] : [])];
	let index = 0;
	return new Intl.ListFormat(getLocale()).formatToParts(list).map((part) => ({
		text: part.value,
		...(part.type === 'element' && names[index] && { username: names[index++] })
	}));
}

const community = (item: AppNotification, rest = '') =>
	`/c/${encodeURIComponent(item.community ?? '')}${rest}`;

function text(item: AppNotification): string {
	const many = (item.count ?? 0) > 1;
	const role = item.title ?? '';
	switch (item.type) {
		case 'FOLLOW':
			return many ? m.n_follow_many() : m.n_follow();
		case 'FOLLOW_REQUEST':
			return m.n_follow_request();
		case 'FOLLOW_ACCEPTED':
			return m.n_follow_accepted();
		case 'BEST_FRIEND':
			return m.n_best_friend();
		case 'COMMENT':
			return m.n_comment();
		case 'MENTION':
			return m.n_mention();
		case 'LIKE':
			return many ? m.n_like_many({ count: item.count! }) : m.n_like();
		case 'REPOST':
			return many ? m.n_repost_many() : m.n_repost();
		case 'QUOTE':
			return m.n_quote();
		case 'POLL_VOTE':
			return m.n_poll_vote();
		case 'POLL_ENDED':
			return item.status === 'TIE'
				? m.n_poll_tie()
				: item.status === 'NO_VOTES'
					? m.n_poll_no_votes()
					: m.n_poll_winner();
		case 'INVITE_USED':
			return m.n_invite_used();
		case 'ACKNOWLEDGMENT':
			return m.n_ack();
		case 'ACKNOWLEDGMENT_APPROVED':
			return m.n_ack_approved();
		case 'ACKNOWLEDGMENT_COMMENT':
			return m.n_ack_comment();
		case 'EVENT_REMINDER':
			return m.n_event_reminder();
		case 'EVENT_STARTED':
			return item.actor ? m.n_event_started_by() : m.n_event_started();
		case 'EVENT_UPDATED':
			return item.actor ? m.n_event_updated_by() : m.n_event_updated();
		case 'EVENT_ATTENDEE':
			return many ? m.n_event_attendee_many() : m.n_event_attendee();
		case 'INVITE_RECEIVED':
			return (item.quantity ?? 1) > 1
				? m.n_invite_many({ count: item.quantity! })
				: m.n_invite_one();
		case 'ORGANIZATION_INVITE':
			return m.n_org_invite();
		case 'ORGANIZATION_MEMBER':
			return m.n_org_member();
		case 'ORGANIZATION_MEMBERSHIP':
			if (item.action === 'removed') return m.n_org_removed();
			if (item.action === 'role_added')
				return role ? m.n_org_role_added_named({ role }) : m.n_org_role_added();
			if (item.action === 'role_removed')
				return role ? m.n_org_role_removed_named({ role }) : m.n_org_role_removed();
			return m.n_org_changed();
		case 'COMMUNITY_MEMBER':
			if (item.action === 'requested')
				return many ? m.n_community_requested_many() : m.n_community_requested();
			return many ? m.n_community_joined_many() : m.n_community_joined();
		case 'COMMUNITY_REQUEST':
			return item.status === 'APPROVED' ? m.n_request_approved() : m.n_request_rejected();
		case 'COMMUNITY_ROLE':
			if (item.action === 'ownership_transferred') return m.n_ownership();
			if (item.action === 'role_added')
				return role ? m.n_role_added_named({ role }) : m.n_role_added();
			if (item.action === 'role_removed')
				return role ? m.n_role_removed_named({ role }) : m.n_role_removed();
			return m.n_role_changed();
		case 'COMMUNITY_MODERATION':
			return (
				{
					banned: m.n_mod_banned,
					unbanned: m.n_mod_unbanned,
					kicked: m.n_mod_kicked,
					muted: m.n_mod_muted,
					unmuted: m.n_mod_unmuted,
					post_hidden: m.n_mod_post_hidden,
					post_restored: m.n_mod_post_restored
				}[item.action ?? ''] ?? m.n_mod_community
			)();
		case 'MODERATION':
			return moderation(item);
		default:
			return m.n_platform();
	}
}

// Decisões da moderação não mostram motivo.
function moderation(item: AppNotification): string {
	const approved = item.status === 'APPROVED';
	const username = item.username ?? '';
	switch (item.action) {
		case 'warn':
			return m.n_warn();
		case 'post_removed':
			return m.n_post_removed();
		case 'post_restored':
			return m.n_post_restored();
		case 'verification_changed':
			return item.verification ? m.n_verified() : m.n_unverified();
		case 'verification_request':
			return approved ? m.n_verified() : m.n_verification_rejected();
		case 'organization_request':
			return approved
				? m.n_org_request_approved({ username })
				: m.n_org_request_rejected({ username });
		default:
			return m.n_platform();
	}
}

function detail(item: AppNotification): string | undefined {
	if (item.type === 'POLL_ENDED') {
		const winners = (item.note ?? '').split('\n').filter(Boolean).join(' · ');
		return [item.title, winners].filter(Boolean).join(' — ') || undefined;
	}
	if (item.type === 'COMMUNITY_MODERATION')
		return item.until ? m.n_until({ date: date(item.until) }) : undefined;
	if (!item.type.startsWith('EVENT_')) return;
	const when =
		item.starts_at &&
		(item.starts_at_changed ? m.n_new_time({ date: date(item.starts_at) }) : date(item.starts_at));
	return [item.title, when].filter(Boolean).join(' · ') || undefined;
}

function path(item: AppNotification): string | undefined {
	if (item.post_id) return `/p/${item.post_id}`;
	const profile = item.actor && `/u/${item.actor.username}`;
	switch (item.type) {
		case 'FOLLOW':
		case 'FOLLOW_ACCEPTED':
		case 'BEST_FRIEND':
		case 'ACKNOWLEDGMENT_APPROVED':
		case 'ORGANIZATION_MEMBER':
			return profile;
		case 'ACKNOWLEDGMENT':
			return '/settings?tab=acknowledgments';
		case 'INVITE_RECEIVED':
			return '/settings?tab=invites';
		case 'ORGANIZATION_INVITE':
		case 'ORGANIZATION_MEMBERSHIP':
			return '/organizations';
		case 'MODERATION':
			return item.action === 'organization_request' ? '/organizations' : undefined;
		case 'COMMUNITY_MEMBER':
			return community(item, item.action === 'requested' ? '/manage/requests' : '');
		case 'COMMUNITY_REQUEST':
		case 'COMMUNITY_ROLE':
		case 'COMMUNITY_MODERATION':
			return item.community ? community(item) : undefined;
		default:
			return;
	}
}

export function describe(item: AppNotification): Description {
	const many = (item.count ?? 0) > 1;
	// Nas curtidas em grupo a frase já traz o total; a enquete é anônima.
	const who =
		item.type === 'POLL_VOTE' || (many && item.type === 'LIKE')
			? []
			: many
				? people(item)
				: item.actor
					? [{ text: `@${item.actor.username}`, username: item.actor.username }]
					: [];
	const extra = detail(item);
	const target = path(item);
	return {
		who,
		text: text(item),
		...(item.community && { community: item.community }),
		...(item.excerpt && { excerpt: item.excerpt }),
		...(extra && { detail: extra }),
		...(target && { path: target })
	};
}
