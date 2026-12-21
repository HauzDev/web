import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { svelteDevtools } from '@sveltejs/vite-devtools-svelte';
import { enhancedImages } from '@sveltejs/enhanced-img';
import adapter from '@sveltejs/adapter-bun';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		svelteDevtools(),
		enhancedImages(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Envio de imagens: até 100 MB por arquivo, e a conversão na API pode passar do tempo padrão.
			adapter: adapter({
				serverOptions: { maxRequestBodySize: 101 * 1024 * 1024, idleTimeout: 255 }
			})
		}),

		paraglideVitePlugin({
			project: './project.inlang',
			outdir: './src/lib/paraglide',
			strategy: ['url', 'cookie', 'baseLocale'],
			// Ver src/lib/locale.ts. A primeira que casar vale.
			routeStrategies: [
				{ match: '/', strategy: ['url', 'cookie', 'baseLocale'] },
				{ match: '/:locale(pt|en|es|fr){/}?', strategy: ['url', 'cookie', 'baseLocale'] },
				{
					match: '{/:locale(pt|en|es|fr)}?/:section(features|legal){/:path(.*)}?',
					strategy: ['url', 'cookie', 'baseLocale']
				},
				{ match: '/:path(.*)?', strategy: ['cookie', 'preferredLanguage', 'baseLocale'] }
			],
			emitTsDeclarations: true
		})
	],
	// O Monaco (editor de markdown, carregado sob demanda) gera um chunk de ~2,8 MB que não dá para dividir.
	build: { chunkSizeWarningLimit: 3000 },
	devtools: { apply: 'serve', clientAuth: true }
});
