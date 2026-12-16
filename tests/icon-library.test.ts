import { describe, expect, it } from "vitest";
import { IconLibrary } from "../src/icon-library";
import { sanitizeSvg } from "../src/utils/svg-sanitizer";

describe("Biblioteca de Ícones SVG", () => {
	const library = new IconLibrary();

	it("contém todos os estilos de pasta com versões fechada e aberta", () => {
		const folderStyles = library.getIconsByCategory("folders");
		expect(folderStyles.length).toBeGreaterThanOrEqual(4);
		for (const icon of folderStyles) {
			expect(icon.svg).toContain("<svg");
			expect(icon.openSvg).toBeTruthy();
			expect(icon.openSvg).toContain("<svg");
		}
	});

	it("contém todas as 9 pastas coloridas com versões fechada e aberta", () => {
		const colored = library.getIconsByCategory("colors");
		expect(colored.length).toBe(9);
		const ids = colored.map((c) => c.id);
		expect(ids).toEqual(
			expect.arrayContaining([
				"folder-yellow",
				"folder-blue",
				"folder-sky",
				"folder-green",
				"folder-red",
				"folder-purple",
				"folder-orange",
				"folder-pink",
				"folder-gray",
			])
		);
		for (const icon of colored) {
			expect(icon.openSvg).toBeTruthy();
		}
	});

	it("contém todos os 33 ícones de categorias temáticas obrigatórias", () => {
		const categories = library.getIconsByCategory("categories");
		expect(categories.length).toBe(33);
		const requiredIds = [
			"cat-work",
			"cat-projects",
			"cat-studies",
			"cat-school",
			"cat-university",
			"cat-documents",
			"cat-images",
			"cat-photos",
			"cat-videos",
			"cat-music",
			"cat-downloads",
			"cat-archives",
			"cat-programming",
			"cat-web-dev",
			"cat-wordpress",
			"cat-flutter",
			"cat-database",
			"cat-finances",
			"cat-money",
			"cat-health",
			"cat-family",
			"cat-personal",
			"cat-travel",
			"cat-ideas",
			"cat-notes",
			"cat-books",
			"cat-research",
			"cat-clients",
			"cat-companies",
			"cat-backup",
			"cat-settings",
			"cat-favorites",
			"cat-archive-box",
		];
		const actualIds = categories.map((c) => c.id);
		for (const id of requiredIds) {
			expect(actualIds).toContain(id);
		}
	});

	it("contém 18 ícones de Segurança & Redes e 12 ícones de Dev & Infra", () => {
		const security = library.getIconsByCategory("security");
		const dev = library.getIconsByCategory("dev");

		expect(security.length).toBe(18);
		expect(dev.length).toBe(12);
		expect(library.searchIcons("aircrack").some((i) => i.id === "sec-wifi-audit")).toBe(true);
		expect(library.searchIcons("wireshark").some((i) => i.id === "sec-packets")).toBe(true);
		expect(library.searchIcons("nmap").some((i) => i.id === "sec-nmap")).toBe(true);
		expect(library.searchIcons("java").some((i) => i.id === "dev-java")).toBe(true);
	});

	it("valida que todos os ícones embutidos são SVGs limpos e seguros", () => {
		const all = library.getAllIcons();
		expect(all.length).toBeGreaterThanOrEqual(88);

		for (const icon of all) {
			expect(icon.svg).toContain('viewBox="0 0 24 24"');
			expect(sanitizeSvg(icon.svg).ok).toBe(true);
			if (icon.openSvg) {
				expect(icon.openSvg).toContain('viewBox="0 0 24 24"');
				expect(sanitizeSvg(icon.openSvg).ok).toBe(true);
			}
		}
	});

	it("permite pesquisa ignorando acentos e maiúsculas", () => {
		const results = library.searchIcons("financas");
		expect(results.some((i) => i.id === "cat-finances")).toBe(true);

		const wpResults = library.searchIcons("WordPress");
		expect(wpResults.some((i) => i.id === "cat-wordpress")).toBe(true);
	});

	it("carrega ícones importados seguros e descarta SVGs maliciosos", () => {
		const customLib = new IconLibrary([
			{
				id: "custom-good",
				name: "Bom",
				svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="currentColor"/></svg>',
				colorable: true,
				createdAt: 1,
			},
			{
				id: "custom-bad",
				name: "Malicioso",
				svg: '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
				colorable: true,
				createdAt: 2,
			},
		]);

		expect(customLib.getIconById("custom-good")).toBeDefined();
		expect(customLib.getIconById("custom-bad")).toBeUndefined();
	});
});
