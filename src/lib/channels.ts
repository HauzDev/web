import type { Channel } from '@hauzdev/js';
import { getLocale } from './paraglide/runtime.js';

const byPosition = (a: Channel, b: Channel) =>
	String(a.position).localeCompare(String(b.position), 'en', { numeric: true });

/** Canais soltos primeiro, depois cada categoria (type 2) com os seus canais. */
export function groupChannels(channels: Channel[]) {
	const sorted = [...channels].sort(byPosition);
	const categories = sorted.filter((channel) => channel.type === 2);
	const categoryIds = new Set(categories.map((category) => category.id));
	return {
		loose: sorted.filter((c) => c.type !== 2 && !categoryIds.has(c.parent_id ?? '')),
		categories: categories.map((category) => ({
			category,
			channels: sorted.filter((c) => c.type !== 2 && c.parent_id === category.id)
		}))
	};
}

/**
 * A lista como ficará depois de mover o canal, redistribuindo as posições que já existem,
 * como a API faz. Sem alvo, ele vai para o fim.
 */
export function movedChannels(
	channels: Channel[],
	id: string,
	to: { before_id?: string; after_id?: string; parent_id?: string; root?: true }
): Channel[] {
	const sorted = [...channels].sort(byPosition);
	const item = sorted.find((channel) => channel.id === id);
	if (!item) return channels;
	const order = sorted.filter((channel) => channel !== item);
	const targetId = to.before_id ?? to.after_id;
	const target = order.find((channel) => channel.id === targetId);
	const at = target ? order.indexOf(target) + (to.after_id ? 1 : 0) : order.length;
	const parent = target ? target.parent_id : to.parent_id;
	const moved = { ...item };
	if (parent) moved.parent_id = parent;
	else delete moved.parent_id;
	order.splice(at, 0, moved);
	return order.map((channel, index) => ({ ...channel, position: sorted[index].position }));
}

export type Destination =
	{ before_id: string } | { after_id: string } | { parent_id: string } | { root: true };

/** O que acontece ao soltar `item` sobre um canal, uma categoria ou o topo (sem alvo). */
export function channelDestination(
	channels: Channel[],
	item: Channel,
	target?: Channel
): Destination | undefined {
	const isCategory = item.type === 2;
	if (!target) return isCategory ? undefined : { root: true };
	if (target.id === item.id) return;
	if (target.type === 2 && !isCategory) return { parent_id: target.id };
	// Canal não ordena categoria, nem o contrário.
	if ((target.type === 2) !== isCategory) return;
	const { loose, categories } = groupChannels(channels);
	// Na ordem em que aparecem.
	const list = isCategory
		? categories.map(({ category }) => category)
		: [...loose, ...categories.flatMap((group) => group.channels)];
	const down = list.findIndex((c) => c.id === item.id) < list.findIndex((c) => c.id === target.id);
	// Vindo de outra categoria, o canal entra antes do alvo.
	return down && (isCategory || item.parent_id === target.parent_id)
		? { after_id: target.id }
		: { before_id: target.id };
}

type Translation = { en: string; es: string; fr: string };

/** Nomes dos modelos de comunidade (a API cria em português); os demais aparecem como digitados. */
const presetNames: Record<string, Translation> = {
	Informações: { en: 'Information', es: 'Información', fr: 'Informations' },
	Conversas: { en: 'Chat', es: 'Conversaciones', fr: 'Discussions' },
	Projeto: { en: 'Project', es: 'Proyecto', fr: 'Projet' },
	Estudos: { en: 'Studies', es: 'Estudios', fr: 'Études' },
	Carreira: { en: 'Career', es: 'Carrera', fr: 'Carrière' },
	Suporte: { en: 'Support', es: 'Soporte', fr: 'Assistance' },
	Produto: { en: 'Product', es: 'Producto', fr: 'Produit' },
	Desenvolvimento: { en: 'Development', es: 'Desarrollo', fr: 'Développement' },
	Projetos: { en: 'Projects', es: 'Proyectos', fr: 'Projets' },
	'boas-vindas': { en: 'welcome', es: 'bienvenida', fr: 'bienvenue' },
	informações: { en: 'information', es: 'información', fr: 'informations' },
	anúncios: { en: 'announcements', es: 'anuncios', fr: 'annonces' },
	geral: { en: 'general', es: 'general', fr: 'général' },
	sugestões: { en: 'suggestions', es: 'sugerencias', fr: 'suggestions' },
	'off-topic': { en: 'off-topic', es: 'fuera-de-tema', fr: 'hors-sujet' },
	'como-contribuir': { en: 'how-to-contribute', es: 'cómo-contribuir', fr: 'comment-contribuer' },
	releases: { en: 'releases', es: 'lanzamientos', fr: 'versions' },
	ajuda: { en: 'help', es: 'ayuda', fr: 'aide' },
	bugs: { en: 'bugs', es: 'errores', fr: 'bogues' },
	ideias: { en: 'ideas', es: 'ideas', fr: 'idées' },
	'pull-requests': { en: 'pull-requests', es: 'pull-requests', fr: 'pull-requests' },
	roadmap: { en: 'roadmap', es: 'hoja-de-ruta', fr: 'feuille-de-route' },
	apresentações: { en: 'introductions', es: 'presentaciones', fr: 'présentations' },
	dúvidas: { en: 'questions', es: 'dudas', fr: 'questions' },
	'code-review': { en: 'code-review', es: 'revisión-de-código', fr: 'revue-de-code' },
	desafios: { en: 'challenges', es: 'desafíos', fr: 'défis' },
	materiais: { en: 'resources', es: 'materiales', fr: 'ressources' },
	vagas: { en: 'jobs', es: 'vacantes', fr: 'offres-d’emploi' },
	'currículo-e-portfólio': {
		en: 'resume-and-portfolio',
		es: 'cv-y-portafolio',
		fr: 'cv-et-portfolio'
	},
	entrevistas: { en: 'interviews', es: 'entrevistas', fr: 'entretiens' },
	changelog: { en: 'changelog', es: 'cambios', fr: 'journal-des-modifications' },
	feedback: { en: 'feedback', es: 'opiniones', fr: 'retours' },
	'mostre-o-que-fez': {
		en: 'show-and-tell',
		es: 'muestra-lo-que-hiciste',
		fr: 'montrez-vos-créations'
	},
	programação: { en: 'programming', es: 'programación', fr: 'programmation' },
	'arte-e-áudio': { en: 'art-and-audio', es: 'arte-y-audio', fr: 'art-et-audio' },
	'game-design': { en: 'game-design', es: 'diseño-de-juegos', fr: 'conception-de-jeux' },
	devlogs: { en: 'devlogs', es: 'diarios-de-desarrollo', fr: 'journaux-de-dev' },
	playtests: { en: 'playtests', es: 'pruebas-de-juego', fr: 'tests-de-jeu' },
	'procurando-equipe': { en: 'looking-for-team', es: 'buscando-equipo', fr: 'recherche-équipe' },
	'game-jams': { en: 'game-jams', es: 'game-jams', fr: 'game-jams' }
};

/** O nome do canal ou categoria no idioma da tela. */
export function channelName(name: string): string {
	const locale = getLocale();
	if (locale === 'pt' || !Object.hasOwn(presetNames, name)) return name;
	return presetNames[name][locale];
}
