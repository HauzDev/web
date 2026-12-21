/** Textos da página inicial, seção a seção, como em docs/roteiro-novo.md. */

type Pair = [title: string, text: string];

/** Cabeçalho comum aos cômodos (seções 3 a 12). */
interface Room {
	kicker: string;
	title: string;
	text: string;
	/** Frase que liga este cômodo ao próximo (ou fecha a seção). */
	close?: string;
	/** Descrição curta do visual para leitores de tela (seção 8 do roteiro). */
	alt: string;
}

export interface Landing {
	meta: { title: string; description: string; ogDescription: string };
	nav: {
		label: string;
		features: string;
		how: string;
		faq: string;
		login: string;
		haveInvite: string;
		openApp: string;
		wantInvite: string;
		skip: string;
	};
	hero: {
		eyebrow: string;
		title: string;
		text: string;
		primary: string;
		primaryHint: string;
		secondary: string;
		noInvite: string;
		/** Variação para quem chega por link de convite. */
		invited: { title: string; text: string; primary: string; note: string };
		demo: {
			alt: string;
			commits: string;
			branch: string;
			comment: string;
			thanks: string;
			minutes: string;
		};
	};
	name: {
		line: string;
		text: string;
		close: string;
		pronounce: string;
		pronunciation: string;
		alt: string;
	};
	feed: Room & {
		points: Pair[];
		tabs: [string, string];
		sorts: string[];
		actions: string[];
		posts: { text: string; poll: string; options: string[]; github: string };
	};
	communities: Room & {
		uses: [title: string, text: string, channels: string[]][];
		/** Categorias e canais da comunidade de exemplo. */
		categories: [category: string, channels: string[]][];
		points: Pair[];
		question: string;
		answers: [string, string];
		official: string;
		members: string;
		presence: [string, string, string, string];
	};
	table: Room & {
		poll: {
			kicker: string;
			open: string;
			text: string;
			question: string;
			options: [string, number][];
			ends: string;
		};
		event: {
			kicker: string;
			open: string;
			text: string;
			title: string;
			when: string;
			going: string;
			cancel: string;
			people: string;
		};
		pollAlt: string;
	};
	wall: Room & {
		recognition: [title: string, text: string, settings: string];
		quotes: [quote: string, by: string, approved: string][];
		tooltip: string;
		achievements: [title: string, text: string, count: string];
		verified: Pair;
		verifiedLabel: string;
		profile: [title: string, text: string];
		profileDemo: { name: string; pronouns: string; bio: string; org: string };
		achievementsAlt: string;
	};
	gate: Room & {
		roles: string[];
		groups: [string, string, string];
		permissions: string[];
		unsaved: string;
		save: string;
		questions: Pair[];
		hold: string;
		holding: string;
	};
	office: Room & {
		points: string[];
		org: string;
		post: string;
		by: string;
		switcher: [string, string];
	};
	workshop: Room & {
		github: string;
		steps: string[];
		apps: string;
		appPoints: string[];
		bots: Pair[];
		botsNote: string;
		appAlt: string;
		push: string;
	};
	lock: Room & {
		security: string;
		privacy: string;
		left: string[];
		right: string[];
		extra: string;
	};
	bell: Room & {
		details: string[];
		presence: string;
		columns: [string, string, string];
		rows: string[];
	};
	windows: Room & { themes: [string, string, string] };
	invite: {
		title: string;
		text: string;
		haveCode: [title: string, text: string, button: string];
		noCode: [title: string, text: string, button: string];
		steps: string[];
		hint: string;
		copied: string;
		/** Mensagem copiada junto com o link do Hauz.dev. */
		message: string;
	};
	faq: { title: string; items: Pair[]; getCode: string };
	final: { title: string; text: string; primary: string; secondary: string };
	footer: {
		tagline: string;
		home: string;
		features: string;
		login: string;
		register: string;
	};
	sticky: string;
}
