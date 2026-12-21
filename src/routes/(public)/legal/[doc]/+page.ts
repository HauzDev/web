import { error } from '@sveltejs/kit';
import { isDoc } from '#lib/legal/index.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	if (!isDoc(params.doc)) error(404);
	return { doc: params.doc };
};
