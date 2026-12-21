import type { BetaFlag } from '@hauzdev/js';
import { session } from './session.svelte.ts';

/** A conta tem a flag de teste (recurso escondido). Vem de GET /user/me/flags. */
export const hasBeta = (flag: BetaFlag) =>
	session.flags[flag.toLowerCase() as Lowercase<BetaFlag>] === true;
