/**
 * Só o site aberto a buscadores tem o idioma no endereço (/en/features). No app o idioma vem da
 * conta, guardada no cookie do Paraglide. vite.config.ts repete esta divisão em routeStrategies.
 */
const PUBLIC = /^(\/(pt|en|es|fr))?\/?((features|legal)(\/|$)|$)/;

export const isPublicPath = (path: string) => PUBLIC.test(path.split(/[?#]/)[0] ?? path);
