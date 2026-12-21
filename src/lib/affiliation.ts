import type { Profile } from '@hauzdev/js';
import { api } from './api';

// Muitos perfis apontam para a mesma organização: um pedido por organização enquanto o app estiver aberto.
const cache = new Map<string, Promise<Profile | null>>();

/** Perfil da organização de filiação; null se não der para buscar. */
export function affiliation(username: string) {
	let found = cache.get(username);
	if (!found) {
		found = api.profiles.get(username).catch(() => {
			// Falhas não ficam guardadas: a próxima exibição tenta de novo.
			cache.delete(username);
			return null;
		});
		cache.set(username, found);
	}
	return found;
}
