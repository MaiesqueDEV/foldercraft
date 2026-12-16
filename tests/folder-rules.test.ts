import { describe, expect, it } from "vitest";
import { FolderRuleEngine } from "../src/folder-rules";
import { DEFAULT_AUTO_RULES } from "../src/settings";
import { AutoFolderRule } from "../src/types";

describe("Motor de Regras Automáticas", () => {
	const engine = new FolderRuleEngine();

	it("identifica automaticamente pastas padrão em português e inglês", () => {
		expect(engine.matchFolder("Documentos", DEFAULT_AUTO_RULES)?.iconId).toBe("cat-documents");
		expect(engine.matchFolder("Trabalho/Finanças", DEFAULT_AUTO_RULES)?.iconId).toBe(
			"cat-finances"
		);
		expect(engine.matchFolder("Pessoal/Fotos", DEFAULT_AUTO_RULES)?.iconId).toBe("cat-photos");
		expect(engine.matchFolder("Projetos", DEFAULT_AUTO_RULES)?.iconId).toBe("cat-projects");
		expect(engine.matchFolder("Backup", DEFAULT_AUTO_RULES)?.iconId).toBe("cat-backup");
		expect(engine.matchFolder("Estudos/Aircrack-ng", DEFAULT_AUTO_RULES)?.iconId).toBe(
			"sec-wifi-audit"
		);
		expect(engine.matchFolder("Segurança", DEFAULT_AUTO_RULES)?.iconId).toBe("sec-crypto");
		expect(engine.matchFolder("Pentest", DEFAULT_AUTO_RULES)?.iconId).toBe("sec-pentest");
		expect(engine.matchFolder("Wireshark", DEFAULT_AUTO_RULES)?.iconId).toBe("sec-nmap");
		expect(engine.matchFolder("Kali", DEFAULT_AUTO_RULES)?.iconId).toBe("dev-linux");
	});

	it("respeita a prioridade decrescente quando múltiplas regras casam", () => {
		const rules: AutoFolderRule[] = [
			{
				id: "low",
				name: "Genérica",
				pattern: "projeto",
				matchType: "contains",
				caseSensitive: false,
				iconId: "cat-projects",
				priority: 20,
				enabled: true,
			},
			{
				id: "high",
				name: "Flutter Específica",
				pattern: "flutter",
				matchType: "contains",
				caseSensitive: false,
				iconId: "cat-flutter",
				priority: 90,
				enabled: true,
			},
		];

		const matched = engine.matchFolder("Projeto Flutter App", rules);
		expect(matched?.id).toBe("high");
		expect(matched?.iconId).toBe("cat-flutter");
	});

	it("ignora regras desativadas e trata regex inválida sem lançar exceção", () => {
		const rules: AutoFolderRule[] = [
			{
				id: "disabled",
				name: "Desativada",
				pattern: "Docs",
				matchType: "exact",
				caseSensitive: false,
				iconId: "cat-documents",
				priority: 100,
				enabled: false,
			},
			{
				id: "broken-regex",
				name: "Regex quebrada",
				pattern: "[unclosed(",
				matchType: "regex",
				caseSensitive: false,
				iconId: "cat-work",
				priority: 90,
				enabled: true,
			},
		];

		expect(engine.matchFolder("Docs", rules)).toBeNull();
		expect(engine.validateRule(rules[1]).valid).toBe(false);
	});

	it("suporta todos os modos de correspondência (exact, contains, startsWith, endsWith)", () => {
		const makeRule = (matchType: AutoFolderRule["matchType"], pattern: string): AutoFolderRule => ({
			id: "r1",
			name: "Teste",
			pattern,
			matchType,
			caseSensitive: false,
			iconId: "gen-tag",
			priority: 10,
			enabled: true,
		});

		expect(engine.doesRuleMatch("2026 - Relatórios", makeRule("startsWith", "2026"))).toBe(true);
		expect(engine.doesRuleMatch("Relatórios 2026", makeRule("endsWith", "2026"))).toBe(true);
		expect(engine.doesRuleMatch("Meus Relatórios", makeRule("contains", "relat"))).toBe(true);
		expect(engine.doesRuleMatch("Relatórios", makeRule("exact", "relatórios"))).toBe(true);
		expect(engine.doesRuleMatch("Relatórios 2", makeRule("exact", "relatórios"))).toBe(false);
	});
});
