export type Section = { title: string; text?: string[]; list?: string[] };

export type Document = { title: string; summary: string; sections: Section[] };

export type Legal = {
	/** Linha com a data da última atualização. */
	updated: string;
	terms: Document;
	privacy: Document;
};
