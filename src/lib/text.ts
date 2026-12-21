import { ApiError, ChallengeError, NetworkError, PasskeyError } from '@hauzdev/js';
import { m } from '#lib/paraglide/messages.js';
import { getLocale } from '#lib/paraglide/runtime.js';

const messages = m as unknown as Record<string, (() => string) | undefined>;

/** Texto de uma chave montada em tempo de execução. */
export const label = (prefix: string, value: string) => messages[`${prefix}_${value}`]?.() ?? value;

// Motivos da API que compartilham a mesma explicação.
const aliases: Record<string, string> = {
	REQUEST_EXPIRED: 'INVALID_TOKEN',
	NO_ORGANIZATION_PERMISSION: 'FORBIDDEN',
	NOT_ORGANIZATION_OWNER: 'FORBIDDEN',
	INVALID_APP: 'NOT_FOUND',
	NO_COMMUNITY_PERMISSION: 'FORBIDDEN',
	NO_PLATFORM_PERMISSION: 'FORBIDDEN',
	AUTO_MODERATOR_BLOCKED: 'BLOCKED',
	PROFILE_SUSPENDED: 'SUSPENDED',
	INVITE_REVOKED: 'INVITE_REQUIRED',
	OWNS_COMMUNITIES: 'OWNS',
	OWNS_ORGANIZATIONS: 'OWNS'
};

/** Explicação para a pessoa: nunca expõe códigos, status ou o texto cru do servidor. */
export function errorText(error: unknown): string {
	if (error instanceof ApiError) {
		// A criação de comunidade responde 1001 para nome em uso ou reservado, sem mapear o motivo.
		if (error.operation === 'communities.create' && error.code === 1001) return m.err_NAME_IN_USE();
		// Na exclusão de organização, só comunidades bloqueiam (organização não possui organização).
		if (error.operation === 'organizations.delete' && error.reason === 'OWNS_COMMUNITIES')
			return m.err_ORG_OWNS();
		const reason =
			aliases[error.reason] ?? (error.reason.endsWith('NOT_FOUND') ? 'NOT_FOUND' : error.reason);
		return messages[`err_${reason}`]?.() ?? m.err_generic();
	}
	if (error instanceof NetworkError) return m.err_network();
	if (error instanceof PasskeyError) return m.err_passkey();
	if (error instanceof ChallengeError) return m.err_cancelled();
	return m.err_generic();
}

export const date = (value: string) =>
	new Date(value).toLocaleString(getLocale(), { dateStyle: 'short', timeStyle: 'short' });

/** Só o dia, sem hora: a data completa fica no title. */
export const day = (value: string) =>
	new Date(value).toLocaleDateString(getLocale(), { dateStyle: 'medium' });

/** Até 30 dias, o tempo decorrido ("há 3 dias"); depois disso, a data. */
export function ago(value: string): string {
	const seconds = Math.max(0, (Date.now() - new Date(value).getTime()) / 1000);
	if (seconds >= 30 * 86400) return date(value);
	const format = new Intl.RelativeTimeFormat(getLocale(), { numeric: 'auto' });
	if (seconds < 60) return format.format(0, 'second');
	if (seconds < 3600) return format.format(-Math.floor(seconds / 60), 'minute');
	if (seconds < 86400) return format.format(-Math.floor(seconds / 3600), 'hour');
	return format.format(-Math.floor(seconds / 86400), 'day');
}

/** Prazo de enquete: até 30 dias, a distância ("Acaba em 3 dias"); depois disso, a data. */
export function pollDeadline(value: string): string {
	const seconds = (new Date(value).getTime() - Date.now()) / 1000;
	const ended = seconds <= 0;
	const distance = Math.abs(seconds);
	if (distance >= 30 * 86400)
		return (ended ? m.poll_ended_on : m.poll_ends_on)({ date: day(value) });
	const [size, unit] =
		distance >= 86400
			? ([86400, 'day'] as const)
			: distance >= 3600
				? ([3600, 'hour'] as const)
				: ([60, 'minute'] as const);
	const amount = Math.max(1, Math.round(distance / size));
	const time = new Intl.RelativeTimeFormat(getLocale()).format(ended ? -amount : amount, unit);
	return (ended ? m.poll_ended : m.poll_ends)({ time });
}

export const lines = (value = '') =>
	value
		.split('\n')
		.map((line) => line.trim())
		.filter(Boolean);

/** Matiz estável (0–359) a partir de um nome, para monogramas. */
export function hue(value = ''): number {
	let total = 0;
	for (const char of value) total = (total * 31 + char.charCodeAt(0)) % 360;
	return total;
}

/** Duas letras para o monograma. */
export const initials = (value = '') => value.slice(0, 2).toUpperCase();

/** 1234 -> "1.23k" (trunca em até 2 casas); abaixo de 1000 mantém o número. */
export const compact = (n: number) => {
	const abs = Math.abs(n);
	return abs < 1000 ? String(abs) : `${+(Math.floor(abs / 10) / 100).toFixed(2)}k`;
};
