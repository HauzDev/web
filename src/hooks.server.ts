import type { Cookies } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { sequence } from '@sveltejs/kit/hooks';
import { proxyApi } from '#lib/server/api-proxy.ts';
import { embedFor, embedTags } from '#lib/server/embed.ts';
import { isPublicPath } from '#lib/locale.ts';
import { cookieName, getTextDirection, locales, localizeHref } from '#lib/paraglide/runtime.js';
import { paraglideMiddleware } from '#lib/paraglide/server.js';
import { render } from 'svelte/server';
import { href, trim } from '#lib/nav.ts';
import { htmlAttributes, publicAppearance, readAppearance } from '#lib/themes.ts';
import Splash from '#lib/components/Splash.svelte';

// Telas do app não têm SSR: sem isto a página fica em branco até o JavaScript chegar.
// O (app)/+layout.svelte remove o elemento quando assume.
function splash() {
	const { head, body } = render(Splash);
	return `<div id="boot">${head}${body}</div>`;
}

// Os valores já passaram pela validação de readAppearance.
function appearance(cookies: Cookies, isPublic: boolean) {
	const chosen = isPublic ? publicAppearance : readAppearance((name) => cookies.get(name));
	return Object.entries(htmlAttributes(chosen))
		.filter(([, value]) => value)
		.map(([name, value]) => `${name}="${value}"`)
		.join(' ');
}

const handleParaglide: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ request, locale }) => {
		return resolve(
			{ ...event, request },
			{
				transformPageChunk: async ({ html }) => {
					const page = html
						.replace(
							'%appearance%',
							appearance(event.cookies, !!event.route.id?.startsWith('/(public)'))
						)
						.replace('%paraglide.lang%', locale)
						.replace('%paraglide.dir%', getTextDirection(locale))
						.replace('%splash%', () => (event.route.id?.startsWith('/(app)') ? splash() : ''));
					if (!page.includes('</head>')) return page;
					const embed = await embedFor(event);
					// Função no replace: o texto do post pode ter "$&" e afins.
					if (!embed) return page;
					const tagged = page.replace('</head>', () => `${embedTags(embed, event.url)}\n</head>`);
					if (!embed.community) return tagged;
					const link = href(`/c/${encodeURIComponent(embed.community)}`);
					return tagged.replace(
						'</body>',
						() => `<noscript><a href="${link}">c/${embed.community}</a></noscript>\n</body>`
					);
				}
			}
		);
	});

// ?lang=en escolhe o idioma e sai do endereço. /en/app virou /app.
const handleLanguage: Handle = ({ event, resolve }) => {
	const { pathname, search, searchParams } = event.url;
	const chosen = searchParams.get('lang');
	const lang = locales.find((locale) => locale === chosen);
	const bare = pathname.replace(/^\/(pt|en|es|fr)(?=\/|$)/, '') || '/';
	const open = isPublicPath(bare);
	if (!lang && (open || bare === pathname)) return resolve(event);

	const headers = new Headers();
	let target = bare + search;
	if (lang) {
		const rest = new URLSearchParams(searchParams);
		rest.delete('lang');
		const path = open ? trim(localizeHref(bare, { locale: lang })) : bare;
		target = path + (rest.size ? `?${rest}` : '');
		const cookie = 'Path=/; SameSite=Lax; Max-Age=';
		headers.append('set-cookie', `${cookieName}=${lang}; ${cookie}34560000`);
		// O app grava na conta assim que souber quem é (ver lib/language.ts).
		if (!open) headers.append('set-cookie', `lang_save=1; ${cookie}86400`);
	}
	// Sem "//" no começo: o navegador leria como outro site.
	headers.set('location', target.replace(/^\/{2,}/, '/'));
	return new Response(null, { status: 307, headers });
};

const handleApi: Handle = ({ event, resolve }) =>
	event.url.pathname.startsWith('/api/') ? proxyApi(event) : resolve(event);

export const handle: Handle = sequence(handleApi, handleLanguage, handleParaglide);
