import { getLocale } from '#lib/paraglide/runtime.js';
import pt from './pt.ts';
import en from './en.ts';
import es from './es.ts';
import fr from './fr.ts';

const byLocale = { pt, en, es, fr };

export const landing = () => byLocale[getLocale()];
