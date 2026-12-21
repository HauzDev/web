import type { Reroute } from '@sveltejs/kit/hooks';
import { deLocalizeUrl } from '#lib/paraglide/runtime.js';

export const reroute: Reroute = (request) => {
	const path = deLocalizeUrl(request.url).pathname;
	// /@username -> /u/username
	if (/^\/@[^/]+/.test(path)) return '/u/' + path.slice(2);
	return path;
};
