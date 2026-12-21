import { getLocale } from '#lib/paraglide/runtime.js';
import pt from './pt.ts';
import en from './en.ts';
import es from './es.ts';
import fr from './fr.ts';

const byLocale = { pt, en, es, fr };

export const docs = ['terms', 'privacy'] as const;

export const isDoc = (value: string): value is (typeof docs)[number] =>
	(docs as readonly string[]).includes(value);

export const legal = () => byLocale[getLocale()];
