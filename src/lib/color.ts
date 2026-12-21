export interface Hsl {
	h: number;
	s: number;
	l: number;
}

export function hexToHsl(hex: string): Hsl {
	const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
	const max = Math.max(r, g, b);
	const delta = max - Math.min(r, g, b);
	const l = max - delta / 2;
	let h = 0;
	if (delta) {
		if (max === r) h = ((g - b) / delta + 6) % 6;
		else if (max === g) h = (b - r) / delta + 2;
		else h = (r - g) / delta + 4;
	}
	const s = delta ? delta / (1 - Math.abs(2 * l - 1)) : 0;
	// Sem arredondar: hex -> HSL -> hex precisa devolver o mesmo hex, senão a cor escolhida "pula".
	return { h: h * 60, s: s * 100, l: l * 100 };
}

export function hslToHex({ h, s, l }: Hsl): string {
	const amount = (s / 100) * Math.min(l / 100, 1 - l / 100);
	const channel = (n: number) => {
		const k = (n + h / 30) % 12;
		const value = l / 100 - amount * Math.max(-1, Math.min(k - 3, 9 - k, 1));
		return Math.round(value * 255)
			.toString(16)
			.padStart(2, '0');
	};
	return `#${channel(0)}${channel(8)}${channel(4)}`;
}
