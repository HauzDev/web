import { createContext } from 'svelte';

/** Abre, junto ao elemento, o menu de opções da comunidade que fica no layout. */
export const [communityMenuOpener, provideCommunityMenu] =
	createContext<(name: string, element: Element, onchange: () => void) => void>();
