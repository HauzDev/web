import { resolve } from '$app/paths';
import { isPublicPath } from './locale.ts';
import { localizeHref } from '#lib/paraglide/runtime.js';

/** Endereço interno; nas páginas públicas, no idioma atual. */
export const href = (path: string) =>
	(resolve as (p: string) => string)(trim(isPublicPath(path) ? localizeHref(path) : path));

/** Sem a barra final: `/en/` redireciona para `/en`, o que atrapalha a indexação. */
export const trim = (path: string) => path.replace(/(.)\/$/, '$1');

/** `resolve` sem checagem de rota (caminhos dinâmicos), sem localizar nem aparar. */
export const resolveRaw = (path: string) => (resolve as (p: string) => string)(path);
