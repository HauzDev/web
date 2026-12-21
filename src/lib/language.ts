import { api } from './api';
import { getLocale, isLocale, setLocale } from './paraglide/runtime.js';

/** Iguala o idioma deste navegador ao da conta; um ?lang= recém-usado vale mais e é gravado nela. */
export async function syncLanguage() {
	try {
		if (/(?:^|; )lang_save=1/.test(document.cookie)) {
			await api.me.language({ language: getLocale() });
			document.cookie = 'lang_save=; path=/; max-age=0';
			return;
		}
		const { language } = await api.me.language();
		// setLocale recarrega a página.
		if (isLocale(language) && language !== getLocale()) await setLocale(language);
	} catch {
		// Falhar aqui não impede o uso do app: fica o idioma do navegador.
	}
}
