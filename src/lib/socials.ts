import type { Profile } from '@hauzdev/js';
import { siDiscord, siGithub, siInstagram, siReddit, siX, siYoutube } from 'simple-icons';

/** Redes do perfil: o campo da API, o ícone da marca, e o formato aceito. */
export const socials = [
	{
		name: 'twitter',
		label: 'X (Twitter)',
		icon: siX,
		prefix: '@',
		pattern: '[A-Za-z0-9_]{1,15}'
	},
	{
		name: 'youtube',
		label: 'YouTube',
		icon: siYoutube,
		prefix: '@',
		pattern: '[A-Za-z0-9._\\-]{3,30}'
	},
	{
		name: 'reddit',
		label: 'Reddit',
		icon: siReddit,
		prefix: 'u/',
		pattern: '[A-Za-z0-9_\\-]{3,20}'
	},
	{
		name: 'instagram',
		label: 'Instagram',
		icon: siInstagram,
		prefix: '@',
		pattern: '[A-Za-z0-9_](\\.?[A-Za-z0-9_]){0,29}'
	},
	{
		name: 'discord',
		label: 'Discord',
		icon: siDiscord,
		prefix: '@',
		pattern: '[A-Za-z0-9_.]{2,32}'
	},
	{
		name: 'github',
		label: 'GitHub',
		icon: siGithub,
		prefix: '@',
		pattern: '[A-Za-z0-9](\\-?[A-Za-z0-9]){0,38}'
	}
] as const satisfies { name: keyof Profile; [key: string]: unknown }[];
