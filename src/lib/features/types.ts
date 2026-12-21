export type Slug =
	| 'communities'
	| 'posts'
	| 'events'
	| 'acknowledgments'
	| 'profile'
	| 'organizations'
	| 'moderation'
	| 'security'
	| 'notifications'
	| 'github';

/** Um bloco da página: parágrafo, passos numerados ou pares de termo e explicação. */
export type Section = { title: string } & (
	{ text: string } | { steps: string[] } | { terms: [term: string, meaning: string][] }
);

export interface Feature {
	name: string;
	summary: string;
	sections: Section[];
}

export type Features = Record<Slug, Feature>;
