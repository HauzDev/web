/** Cada id tem um bloco em src/themes.css. */
export const themes = [
	'dark',
	'light',
	'black',
	'midnight',
	'ocean',
	'forest',
	'grape',
	'wine',
	'nord',
	'sepia',
	'rose',
	'sky',
	'aurora',
	'sunset',
	'nebula',
	'peach'
] as const;
export type Theme = (typeof themes)[number];

// Os mesmos que têm `color-scheme: light` em themes.css.
const light: readonly Theme[] = ['light', 'sepia', 'rose', 'sky', 'peach'];
export type Base = 'light' | 'dark';

export function baseOf(theme: Theme): Base {
	return light.includes(theme) ? 'light' : 'dark';
}

export function toTheme(value: string | undefined): Theme {
	return themes.find((theme) => theme === value) ?? 'dark';
}

export interface Gradient {
	from: string;
	to: string;
	angle: number;
}

export interface Appearance {
	theme: Theme;
	/** Sem valor, vale a cor do tema. */
	accent?: string;
	/** Sem valor, vale o do tema; 'off' tira o gradiente. */
	gradient?: Gradient | 'off';
}

const hex = /^#[0-9a-f]{6}$/;

/** Lê os cookies, descartando o que não for válido: o resultado vai para o HTML. */
export function readAppearance(cookie: (name: string) => string | undefined): Appearance {
	const accent = `#${cookie('accent')}`;
	const [from, to, angle] = (cookie('gradient') ?? '').split('-');
	const gradient = { from: `#${from}`, to: `#${to}`, angle: Number(angle) };
	return {
		theme: toTheme(cookie('theme')),
		accent: hex.test(accent) ? accent : undefined,
		gradient:
			from === 'off'
				? 'off'
				: hex.test(gradient.from) && hex.test(gradient.to) && gradient.angle >= 0
					? gradient
					: undefined
	};
}

/** Preto ou branco, o que contrastar mais com a cor. */
function onColor(color: string) {
	const [r, g, b] = [1, 3, 5].map((at) => {
		const channel = parseInt(color.slice(at, at + 2), 16) / 255;
		return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000000' : '#ffffff';
}

/** Atributos do <html>. Usado pelo servidor e pelo navegador. */
export function htmlAttributes({ theme, accent, gradient }: Appearance) {
	let style = '';
	if (accent) {
		style += `--accent:${accent};--on-accent:${onColor(accent)};`;
		style += `--accent-text:color-mix(in srgb,${accent} 60%,var(--text));`;
	}
	if (gradient && gradient !== 'off') {
		style += `--grad-a:${gradient.from};--grad-b:${gradient.to};--grad-angle:${gradient.angle}deg;`;
	}
	return {
		'data-theme': theme,
		'data-gradient': gradient ? (gradient === 'off' ? 'off' : 'on') : undefined,
		style: style || undefined
	};
}

/** As páginas públicas não seguem o tema da conta. */
export const publicAppearance: Appearance = { theme: 'dark' };

/** Aplica no <html> sem mexer na preferência salva. */
export function paintAppearance(appearance: Appearance) {
	for (const [name, value] of Object.entries(htmlAttributes(appearance))) {
		if (value) document.documentElement.setAttribute(name, value);
		else document.documentElement.removeAttribute(name);
	}
	window.dispatchEvent(new Event('themechange'));
}

/** Aplica já e grava em cookies, para o servidor entregar a página pronta. */
export function applyAppearance(appearance: Appearance) {
	const { theme, accent, gradient } = appearance;
	save('theme', theme);
	save('accent', accent?.slice(1));
	save(
		'gradient',
		gradient === 'off'
			? gradient
			: gradient && `${gradient.from.slice(1)}-${gradient.to.slice(1)}-${gradient.angle}`
	);
	paintAppearance(appearance);
}

function save(name: string, value: string | undefined) {
	const age = value ? 34560000 : 0;
	document.cookie = `${name}=${value ?? ''}; path=/; max-age=${age}; samesite=lax`;
}

export function savedAppearance(): Appearance {
	const cookies = new Map(
		document.cookie.split('; ').map((pair) => pair.split('=') as [string, string])
	);
	return readAppearance((name) => cookies.get(name));
}
