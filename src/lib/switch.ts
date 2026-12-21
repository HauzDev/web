/*
 * Troca de conta ou de identidade sem recarregar o site: carrega a sessão nova e só então
 * remonta a tela (session.epoch), para nada de uma conta aparecer na outra.
 */
import { goto } from '$app/navigation';
import { accounts, activeSlot, forgetAccount, freeSlot, setSlot } from './accounts.ts';
import { setActing, type Acting } from './acting.ts';
import { href } from './nav.ts';
import { postDialog } from './post-dialog.svelte.ts';
import { flushSeen } from './seen.ts';
import { loadSession, session } from './session.svelte.ts';

/** Sem `acting`, a conta volta como foi deixada; `null` é agir como a própria pessoa. */
export async function switchTo(slot: number, path = href('/app'), acting?: Acting | null) {
	if (session.switching) return;
	session.switching = true;
	try {
		// O que ainda não foi enviado é da conta que sai.
		flushSeen();
		postDialog.request = undefined;
		setSlot(slot);
		if (acting !== undefined) setActing(acting);
		await loadSession({ quiet: true });
		await goto(path);
	} finally {
		session.epoch++;
		session.switching = false;
	}
}

export function addAccount() {
	const slot = freeSlot();
	if (slot !== undefined) void switchTo(slot);
}

export async function removeAccount(slot: number) {
	await forgetAccount(slot);
	if (slot === activeSlot()) await switchTo(accounts()[0]?.slot ?? 0);
}
