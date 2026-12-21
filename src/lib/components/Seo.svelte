<script lang="ts">
	import { page } from '$app/state';
	import { trim } from '#lib/nav.ts';
	import { baseLocale, getLocale, locales, localizeHref } from '#lib/paraglide/runtime.js';

	let {
		title,
		description,
		path,
		type = 'website',
		crumbs = [],
		data
	}: {
		/** Título completo, já com o nome do site. */
		title: string;
		description: string;
		/** Endereço sem idioma (/features/posts). */
		path: string;
		type?: 'website' | 'article';
		/** Trilha até a página, sem a home: vira BreadcrumbList. */
		crumbs?: { name: string; path: string }[];
		/** Dados estruturados extras (schema.org), sem @context. */
		data?: Record<string, unknown>;
	} = $props();

	const absolute = (locale: (typeof locales)[number], target = path) =>
		new URL(trim(localizeHref(target, { locale })), page.url.origin).href;
	const canonical = $derived(absolute(getLocale()));
	const image = $derived(new URL('/logo.png', page.url.origin).href);

	// "<" escapado para o texto nunca fechar o <script>.
	const structured = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@graph': [
				{
					'@type': 'WebPage',
					'@id': canonical,
					url: canonical,
					name: title,
					description,
					inLanguage: getLocale(),
					isPartOf: { '@type': 'WebSite', name: 'Hauz.dev', url: absolute(getLocale(), '/') },
					...data
				},
				{
					'@type': 'BreadcrumbList',
					itemListElement: [{ name: 'Hauz.dev', path: '/' }, ...crumbs].map((crumb, index) => ({
						'@type': 'ListItem',
						position: index + 1,
						name: crumb.name,
						item: absolute(getLocale(), crumb.path)
					}))
				}
			]
		}).replaceAll('<', '\\u003c')
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />
	{#each locales as locale (locale)}
		<link rel="alternate" hreflang={locale} href={absolute(locale)} />
	{/each}
	<link rel="alternate" hreflang="x-default" href={absolute(baseLocale)} />
	<meta property="og:type" content={type} />
	<meta property="og:site_name" content="Hauz.dev" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonical} />
	<meta property="og:locale" content={getLocale()} />
	<meta property="og:image" content={image} />
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={image} />
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- JSON próprio, com "<" escapado -->
	{@html `<script type="application/ld+json">${structured}</` + `script>`}
</svelte:head>
