import { HauzClient, type OrganizationSummary } from '@hauzdev/js';

export interface Account {
	slot: number;
	username: string;
	name?: string | undefined;
	avatar?: string | undefined;
}

const KEY = 'hauz.accounts';

export const activeSlot = () => Number(/(?:^|; )hauz_account=(\d)/.exec(document.cookie)?.[1] ?? 0);

export function accounts(): Account[] {
	try {
		return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Account[];
	} catch {
		return [];
	}
}

const save = (list: Account[]) => localStorage.setItem(KEY, JSON.stringify(list));

export function remember(username: string, name?: string, avatar?: string) {
	const slot = activeSlot();
	save(
		[...accounts().filter((a) => a.slot !== slot), { slot, username, name, avatar }].sort(
			(a, b) => a.slot - b.slot
		)
	);
}

/** Qual conta os próximos pedidos usam. A troca completa é a de switch.ts. */
export const setSlot = (slot: number) =>
	(document.cookie = `hauz_account=${slot}; Path=/; Max-Age=31536000; SameSite=Lax`);

/** Primeira posição livre para mais uma conta. */
export function freeSlot() {
	const used = new Set(accounts().map((a) => a.slot));
	return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find((n) => !used.has(n));
}

/** Encerra a sessão da conta e a tira da lista. */
export async function forgetAccount(slot: number) {
	await fetch(`/api/_account/${slot}`, {
		method: 'DELETE',
		headers: { 'x-hauz-account': String(slot) }
	});
	save(accounts().filter((a) => a.slot !== slot));
}

export function organizationsOf(slot: number): Promise<OrganizationSummary[]> {
	const client = new HauzClient({
		baseUrl: '/api/v1',
		headers: { 'x-hauz-account': String(slot) }
	});
	return client.organizations.list();
}
