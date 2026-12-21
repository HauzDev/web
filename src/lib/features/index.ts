import { getLocale } from '#lib/paraglide/runtime.js';
import pt from './pt.ts';
import en from './en.ts';
import es from './es.ts';
import fr from './fr.ts';
import type { Slug } from './types.ts';

const byLocale = { pt, en, es, fr };

export const features = () => byLocale[getLocale()];
export const slugs = Object.keys(pt) as Slug[];
export const isSlug = (value: string): value is Slug => Object.hasOwn(pt, value);
