import { describe, expect, it } from "vitest";
import { parseSvgToElement, sanitizeSvg } from "../src/utils/svg-sanitizer";

describe("Sanitizador de SVG (segurança)", () => {
	it("aceita um SVG vetorial limpo e garante viewBox", () => {
		const input =
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 2h20v20H2z" fill="currentColor"/></svg>';
		const result = sanitizeSvg(input);
		expect(result.ok).toBe(true);
		expect(result.sanitizedSvg).toContain("viewBox=\"0 0 24 24\"");
		expect(result.sanitizedSvg).toContain("<path");

		const el = parseSvgToElement(result.sanitizedSvg!);
		expect(el).not.toBeNull();
		expect(el?.tagName.toLowerCase()).toBe("svg");
	});

	it("bloqueia tags <script> dentro do SVG", () => {
		const malicious =
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><script>alert(1)</script><path d="M0 0h10v10z"/></svg>';
		const result = sanitizeSvg(malicious);
		expect(result.ok).toBe(false);
	});

	it("bloqueia <foreignObject>", () => {
		const malicious =
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><foreignObject><body><img src=x onerror=alert(1)></body></foreignObject><path d="M0 0h10v10z"/></svg>';
		const result = sanitizeSvg(malicious);
		expect(result.ok).toBe(false);
	});

	it("remove manipuladores de evento on*, href e style inline", () => {
		const dirty =
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" onload="alert(1)"><path d="M1 1h20v20H1z" onclick="evil()" style="fill:url(https://evil.test/x)" href="javascript:alert(1)"/></svg>';
		const result = sanitizeSvg(dirty);
		expect(result.ok).toBe(true);
		expect(result.sanitizedSvg).not.toContain("onload");
		expect(result.sanitizedSvg).not.toContain("onclick");
		expect(result.sanitizedSvg).not.toContain("javascript:");
		expect(result.sanitizedSvg).not.toContain("https://evil.test");
		expect(result.sanitizedSvg).not.toContain("style=");
	});

	it("rejeita XML inválido ou sem elementos desenháveis", () => {
		expect(sanitizeSvg("<div>não é svg</div>").ok).toBe(false);
		expect(sanitizeSvg('<svg xmlns="http://www.w3.org/2000/svg"></svg>').ok).toBe(false);
		expect(sanitizeSvg("").ok).toBe(false);
	});
});
