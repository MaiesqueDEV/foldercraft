/**
 * Utilitários para validação e geração de tons harmoniosos estilo Windows 11.
 */

export interface FolderColorShades {
	front: string;
	back: string;
	shadow: string;
}

const HEX_COLOR_REGEX = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

export function isValidHexColor(color: string | undefined | null): color is string {
	if (!color || typeof color !== "string") {
		return false;
	}
	return HEX_COLOR_REGEX.test(color.trim());
}

export function normalizeHexColor(color: string): string | null {
	if (!isValidHexColor(color)) {
		return null;
	}
	const trimmed = color.trim().toUpperCase();
	if (trimmed.length === 4) {
		const r = trimmed[1];
		const g = trimmed[2];
		const b = trimmed[3];
		return `#${r}${r}${g}${g}${b}${b}`;
	}
	return trimmed;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
	const normalized = normalizeHexColor(hex) ?? "#F7C844";
	const intVal = parseInt(normalized.slice(1), 16);
	return {
		r: (intVal >> 16) & 255,
		g: (intVal >> 8) & 255,
		b: intVal & 255,
	};
}

function rgbToHex(r: number, g: number, b: number): string {
	const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
	return (
		"#" +
		[clamp(r), clamp(g), clamp(b)]
			.map((v) => v.toString(16).padStart(2, "0"))
			.join("")
			.toUpperCase()
	);
}

/**
 * Ajusta o brilho de uma cor hexadecimal (factor < 1 escurece, factor > 1 clareia).
 */
export function shadeHexColor(hex: string, factor: number): string {
	const { r, g, b } = hexToRgb(hex);
	if (factor >= 1) {
		const amount = factor - 1;
		return rgbToHex(
			r + (255 - r) * amount,
			g + (255 - g) * amount,
			b + (255 - b) * amount
		);
	}
	return rgbToHex(r * factor, g * factor, b * factor);
}

/**
 * Gera automaticamente os três tons usados nas pastas (frente, aba traseira e sombra)
 * a partir de uma única cor principal.
 */
export function deriveFolderShades(baseHex: string): FolderColorShades {
	const normalized = normalizeHexColor(baseHex) ?? "#F7C844";
	return {
		front: normalized,
		back: shadeHexColor(normalized, 0.84),
		shadow: shadeHexColor(normalized, 0.68),
	};
}
