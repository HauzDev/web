import { error } from '@sveltejs/kit';
import { isSlug } from '#lib/features/index.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	if (!isSlug(params.slug)) error(404);
	return { slug: params.slug };
};
