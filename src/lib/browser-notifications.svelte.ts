/*
 * Notificações do navegador para os avisos que chegam pelo socket, enquanto há uma aba da Hauz
 * aberta. A permissão é do navegador, então a escolha também fica nele (por conta).
 * Vão pelo service worker porque o Chrome no Android não aceita `new Notification`.
 */
import { asset } from '$app/paths';
import type { NotificationSettings } from '@hauzdev/js';
import { activeSlot } from '#lib/accounts.ts';
import { api } from '#lib/api.ts';
import { describe, type AppNotification } from '#lib/notification-text.ts';

/** As chaves das configurações, mais os avisos da moderação, que não se desligam na Hauz. */
export type BrowserKind =
	Exclude<keyof NotificationSettings, 'events' | 'email_important'> | 'moderation';

export const kindOf: Record<AppNotification['type'], BrowserKind> = {
	FOLLOW: 'follows',
	FOLLOW_REQUEST: 'follow_requests',
	FOLLOW_ACCEPTED: 'follow_accepted',
	BEST_FRIEND: 'best_friends',
	COMMENT: 'comments',
	MENTION: 'mentions',
	LIKE: 'likes',
	REPOST: 'reposts',
	QUOTE: 'quotes',
	POLL_VOTE: 'poll_votes',
	POLL_ENDED: 'poll_ended',
	INVITE_USED: 'invite_used',
	ACKNOWLEDGMENT: 'acknowledgments',
	ACKNOWLEDGMENT_APPROVED: 'acknowledgment_approved',
	ACKNOWLEDGMENT_COMMENT: 'acknowledgment_comments',
	EVENT_REMINDER: 'event_reminders',
	EVENT_STARTED: 'event_started',
	EVENT_UPDATED: 'event_updates',
	EVENT_ATTENDEE: 'event_attendees',
	INVITE_RECEIVED: 'invites',
	ORGANIZATION_INVITE: 'organization_invites',
	ORGANIZATION_MEMBER: 'organization_members',
	ORGANIZATION_MEMBERSHIP: 'organization_membership',
	COMMUNITY_MEMBER: 'community_members',
	COMMUNITY_REQUEST: 'community_requests',
	COMMUNITY_ROLE: 'community_roles',
	COMMUNITY_MODERATION: 'community_moderation',
	MODERATION: 'moderation'
};

export interface BrowserPreferences {
	enabled: boolean;
	/** Só os tipos desligados: um tipo novo começa ligado. */
	off: BrowserKind[];
}

const key = () => `hauz.browser-notifications.${activeSlot()}`;

export const supported = () =>
	typeof Notification !== 'undefined' && 'serviceWorker' in navigator && isSecureContext;

export function preferences(): BrowserPreferences {
	try {
		const saved = JSON.parse(localStorage.getItem(key()) ?? '{}') as Partial<BrowserPreferences>;
		return { enabled: saved.enabled === true, off: saved.off ?? [] };
	} catch {
		return { enabled: false, off: [] };
	}
}

export const savePreferences = (value: BrowserPreferences) =>
	localStorage.setItem(key(), JSON.stringify(value));

const worker = () => navigator.serviceWorker.register(asset('notifications-sw.js'));

/** Pede a permissão (precisa vir de um clique) e devolve a resposta do navegador. */
export async function enable(): Promise<NotificationPermission> {
	const permission = await Notification.requestPermission();
	if (permission === 'granted') {
		await worker();
		savePreferences({ ...preferences(), enabled: true });
	}
	return permission;
}

export async function display(
	title: string,
	options: NotificationOptions & { data?: { path?: string; id?: string } }
) {
	await worker();
	const registration = await navigator.serviceWorker.ready;
	await registration.showNotification(title, { icon: asset('logo.png'), ...options });
}

const FOCUS_LOCK = 'hauz-focused';

/**
 * Cada aba focada segura um lock: assim as outras sabem que a pessoa já está olhando a Hauz.
 * Devolve a função que desfaz.
 */
export function trackFocus() {
	if (!('locks' in navigator)) return () => {};
	let release: (() => void) | undefined;
	const blur = () => {
		release?.();
		release = undefined;
	};
	const focus = () => {
		if (release) return;
		const held = new Promise<void>((resolve) => (release = resolve));
		void navigator.locks.request(FOCUS_LOCK, { mode: 'shared' }, () => held);
	};
	window.addEventListener('focus', focus);
	window.addEventListener('blur', blur);
	if (document.hasFocus()) focus();
	return () => {
		window.removeEventListener('focus', focus);
		window.removeEventListener('blur', blur);
		blur();
	};
}

async function watching() {
	if (document.hasFocus()) return true;
	if (!('locks' in navigator)) return false;
	return (await navigator.locks.query()).held?.some((lock) => lock.name === FOCUS_LOCK) ?? false;
}

/** Mostra o aviso que acabou de chegar, se a pessoa pediu e não está olhando a Hauz. */
export async function announce(item: AppNotification, organization?: string) {
	const chosen = preferences();
	if (!chosen.enabled || chosen.off.includes(kindOf[item.type])) return;
	if (!supported() || Notification.permission !== 'granted' || (await watching())) return;
	const { who, text, community, detail, excerpt, path } = describe(item);
	const actor = who.map((part) => part.text).join('');
	const place = community ? `c/${community}` : '';
	const avatar = item.actor?.avatar;
	await display(
		[actor || place || 'Hauz', organization && `→ @${organization}`].filter(Boolean).join(' '),
		{
			body: [[text, place].filter(Boolean).join(' '), detail, excerpt && `“${excerpt}”`]
				.filter(Boolean)
				.join('\n'),
			// Várias abas recebem o mesmo aviso: com a mesma tag, ele aparece uma vez.
			tag: `hauz-${item.id}`,
			...(avatar && { icon: api.media.avatarUrl(avatar, 128) }),
			data: { id: String(item.id), ...(path && { path }) }
		}
	);
}
