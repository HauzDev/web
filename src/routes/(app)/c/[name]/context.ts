import { createContext } from 'svelte';
import type { Channel, Community } from '@hauzdev/js';

export const [getCommunity, setCommunity] = createContext<{
	readonly community: Community;
	readonly channels: Channel[];
	/** Busca de novo a comunidade depois de uma edição. */
	reload: () => Promise<void>;
}>();

/** Nome da comunidade em cuja tela o componente está; fora delas, nada. */
export function communityOnScreen(): string | undefined {
	try {
		return getCommunity().community.name;
	} catch {
		return undefined;
	}
}
