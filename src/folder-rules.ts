import { AutoFolderRule, RuleMatchType } from "./types";
import { getFolderName } from "./utils/path-utils";

/**
 * Motor de regras automáticas do FolderCraft.
 * Avalia nomes de pastas por prioridade e identifica o ícone/cor correspondente.
 */
export class FolderRuleEngine {
	private compiledRegexCache = new Map<string, RegExp | null>();

	clearCache(): void {
		this.compiledRegexCache.clear();
	}

	/**
	 * Ordena regras por prioridade decrescente (maior número = maior prioridade).
	 */
	sortRulesByPriority(rules: AutoFolderRule[]): AutoFolderRule[] {
		return [...rules].sort((a, b) => b.priority - a.priority);
	}

	/**
	 * Encontra a primeira regra ativa que corresponde à pasta informada.
	 */
	matchFolder(folderPath: string, rules: AutoFolderRule[]): AutoFolderRule | null {
		const folderName = getFolderName(folderPath);
		if (!folderName) {
			return null;
		}

		const sorted = this.sortRulesByPriority(rules);
		for (const rule of sorted) {
			if (!rule.enabled || !rule.pattern.trim()) {
				continue;
			}
			if (this.doesRuleMatch(folderName, rule)) {
				return rule;
			}
		}

		return null;
	}

	/**
	 * Verifica se uma regra específica casa com o nome de pasta.
	 */
	doesRuleMatch(folderName: string, rule: AutoFolderRule): boolean {
		const pattern = rule.pattern.trim();
		if (!pattern) {
			return false;
		}

		const target = rule.caseSensitive ? folderName : folderName.toLowerCase();
		const normalizedPattern = rule.caseSensitive ? pattern : pattern.toLowerCase();

		switch (rule.matchType) {
			case "exact":
				return target === normalizedPattern;
			case "contains":
				return target.includes(normalizedPattern);
			case "startsWith":
				return target.startsWith(normalizedPattern);
			case "endsWith":
				return target.endsWith(normalizedPattern);
			case "regex":
				return this.matchRegex(folderName, pattern, rule.caseSensitive);
			default:
				return false;
		}
	}

	private matchRegex(value: string, pattern: string, caseSensitive: boolean): boolean {
		// Proteção contra padrões excessivamente longos (evita ReDoS acidental)
		if (pattern.length > 200) {
			return false;
		}

		const flags = caseSensitive ? "" : "i";
		const cacheKey = `${flags}::${pattern}`;

		let regex = this.compiledRegexCache.get(cacheKey);
		if (regex === undefined) {
			try {
				regex = new RegExp(`^(?:${pattern})$`, flags);
			} catch {
				regex = null;
			}
			this.compiledRegexCache.set(cacheKey, regex);
		}

		if (!regex) {
			return false;
		}
		return regex.test(value);
	}

	/**
	 * Valida uma regra antes de salvar.
	 */
	validateRule(rule: Partial<AutoFolderRule>): { valid: boolean; error?: string } {
		if (!rule.name || !rule.name.trim()) {
			return { valid: false, error: "Informe um nome para a regra." };
		}
		if (!rule.pattern || !rule.pattern.trim()) {
			return { valid: false, error: "Informe um padrão de nome para correspondência." };
		}
		if (rule.pattern.trim().length > 200) {
			return { valid: false, error: "O padrão não pode ultrapassar 200 caracteres." };
		}
		if (rule.matchType === "regex") {
			try {
				new RegExp(rule.pattern.trim());
			} catch {
				return { valid: false, error: "A expressão regular informada é inválida." };
			}
		}
		if (!rule.iconId || !rule.iconId.trim()) {
			return { valid: false, error: "Selecione um ícone para a regra." };
		}
		return { valid: true };
	}
}

export const RULE_MATCH_TYPE_LABELS: Record<RuleMatchType, string> = {
	exact: "Nome exato",
	contains: "Contém o texto",
	startsWith: "Começa com",
	endsWith: "Termina com",
	regex: "Expressão regular (Regex)",
};
