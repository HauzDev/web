import { slugs } from '#lib/features/index.ts';
import { docs } from '#lib/legal/index.ts';
import { trim } from '#lib/nav.ts';
import { locales, localizeHref } from '#lib/paraglide/runtime.js';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ url }) => {
	const absolute = (path: string, locale: (typeof locales)[number]) =>
		new URL(trim(localizeHref(path, { locale })), url.origin).href;

	const paths = [
		'/',
		...slugs.map((slug) => `/features/${slug}`),
		...docs.map((doc) => `/legal/${doc}`)
	];
	const entries = paths.flatMap((path) => {
		const alternates = locales
			.map(
				(locale) =>
					`<xhtml:link rel="alternate" hreflang="${locale}" href="${absolute(path, locale)}"/>`
			)
			.join('');
		return locales.map((locale) => `<url><loc>${absolute(path, locale)}</loc>${alternates}</url>`);
	});

	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.join('')}</urlset>`,
		{
			headers: {
				'content-type': 'application/xml',
				'cache-control': 'public, max-age=3600'
			}
		}
	);
};
