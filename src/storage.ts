import { createDefaultSettings, SETTINGS_SCHEMA_VERSION } from "./settings";
import {
	AutoFolderRule,
	CustomSvgIcon,
	FolderCraftSettings,
	FolderCustomization,
	FolderVisualStyle,
} from "./types";
import { isValidHexColor, normalizeHexColor } from "./utils/color-utils";
import { isDescendantPath, isValidVaultPath, normalizeFolderPath, rebaseFolderPath } from "./utils/path-utils";
import { sanitizeSvg } from "./utils/svg-sanitizer";

const VALID_STYLES = new Set<FolderVisualStyle>(["win11", "minimal", "soft3d", "monochrome"]);
const VALID_MATCH_TYPES = new Set(["exact", "contains", "startsWith", "endsWith", "regex"]);

export interface StorageAdapter {
	loadData(): Promise<unknown>;
	saveData(data: unknown): Promise<void>;
}

/**
 * Gerencia carregamento, validação, persistência, migração e exportação/importação
 * das configurações do FolderCraft usando a API oficial do Obsidian (loadData / saveData).
 */
export class FolderCraftStorage {
	constructor(private adapter: StorageAdapter) {}

	async load(): Promise<FolderCraftSettings> {
		const raw = await this.adapter.loadData();
		return this.normalizeSettings(raw);
	}

	async save(settings: FolderCraftSettings): Promise<void> {
		const clean = this.normalizeSettings(settings);
		await this.adapter.saveData(clean);
	}

	/**
	 * Exporta as configurações em JSON formatado e seguro.
	 */
	exportToJson(settings: FolderCraftSettings): string {
		const normalized = this.normalizeSettings(settings);
		return JSON.stringify(normalized, null, 2);
	}

	/**
	 * Valida e importa configurações a partir de uma string JSON.
	 */
	importFromJson(rawJson: string): { ok: boolean; settings?: FolderCraftSettings; error?: string } {
		if (!rawJson || !rawJson.trim()) {
			return { ok: false, error: "O conteúdo JSON está vazio." };
		}
		if (rawJson.length > 512 * 1024) {
			return { ok: false, error: "O arquivo de configuração excede o limite de 512 KB." };
		}

		try {
			const parsed = JSON.parse(rawJson);
			if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
				return { ok: false, error: "Formato JSON inválido: esperado um objeto de configurações." };
			}
			const normalized = this.normalizeSettings(parsed);
			return { ok: true, settings: normalized };
		} catch {
			return { ok: false, error: "Não foi possível interpretar o JSON. Verifique a sintaxe." };
		}
	}

	/**
	 * Atualiza automaticamente todas as personalizações de pastas ao renomear ou mover uma pasta.
	 * Retorna true se houve alguma alteração.
	 */
	migrateRenamedPath(
		settings: FolderCraftSettings,
		oldPath: string,
		newPath: string
	): boolean {
		const cleanOld = normalizeFolderPath(oldPath);
		const cleanNew = normalizeFolderPath(newPath);
		if (!cleanOld || !cleanNew || cleanOld === cleanNew) {
			return false;
		}

		const nextMap: Record<string, FolderCustomization> = {};
		let changed = false;

		for (const [path, custom] of Object.entries(settings.folderCustomizations)) {
			const rebased = rebaseFolderPath(path, cleanOld, cleanNew);
			if (rebased !== null) {
				nextMap[rebased] = { ...custom };
				changed = true;
			} else {
				nextMap[path] = custom;
			}
		}

		if (changed) {
			settings.folderCustomizations = nextMap;
		}
		return changed;
	}

	/**
	 * Remove personalizações órfãs quando uma pasta (e suas subpastas) é excluída do cofre.
	 */
	removeDeletedPath(settings: FolderCraftSettings, deletedPath: string): boolean {
		const cleanDeleted = normalizeFolderPath(deletedPath);
		if (!cleanDeleted) {
			return false;
		}

		let changed = false;
		for (const path of Object.keys(settings.folderCustomizations)) {
			if (path === cleanDeleted || isDescendantPath(path, cleanDeleted)) {
				delete settings.folderCustomizations[path];
				changed = true;
			}
		}
		return changed;
	}

	/**
	 * Normaliza e higieniza qualquer objeto carregado ou importado para garantir integridade total.
	 */
	normalizeSettings(raw: unknown): FolderCraftSettings {
		const defaults = createDefaultSettings();
		if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
			return defaults;
		}

		const data = raw as Record<string, unknown>;

		const iconSize =
			typeof data.iconSize === "number" && Number.isFinite(data.iconSize)
				? Math.max(12, Math.min(32, Math.round(data.iconSize)))
				: defaults.iconSize;

		const iconSpacing =
			typeof data.iconSpacing === "number" && Number.isFinite(data.iconSpacing)
				? Math.max(2, Math.min(16, Math.round(data.iconSpacing)))
				: defaults.iconSpacing;

		const visualStyle: FolderVisualStyle =
			typeof data.visualStyle === "string" &&
			VALID_STYLES.has(data.visualStyle as FolderVisualStyle)
				? (data.visualStyle as FolderVisualStyle)
				: defaults.visualStyle;

		const defaultFolderColor =
			typeof data.defaultFolderColor === "string" && isValidHexColor(data.defaultFolderColor)
				? normalizeHexColor(data.defaultFolderColor) ?? defaults.defaultFolderColor
				: defaults.defaultFolderColor;

		// Paleta personalizada
		const customPaletteColors: string[] = [];
		if (Array.isArray(data.customPaletteColors)) {
			for (const entry of data.customPaletteColors) {
				if (typeof entry === "string") {
					const hex = normalizeHexColor(entry);
					if (hex && !customPaletteColors.includes(hex) && customPaletteColors.length < 24) {
						customPaletteColors.push(hex);
					}
				}
			}
		}

		// Personalizações por pasta
		const folderCustomizations: Record<string, FolderCustomization> = {};
		if (
			data.folderCustomizations &&
			typeof data.folderCustomizations === "object" &&
			!Array.isArray(data.folderCustomizations)
		) {
			for (const [rawPath, rawVal] of Object.entries(
				data.folderCustomizations as Record<string, unknown>
			)) {
				if (!isValidVaultPath(rawPath)) {
					continue;
				}
				const path = normalizeFolderPath(rawPath);
				if (!path || !rawVal || typeof rawVal !== "object") {
					continue;
				}
				const val = rawVal as Record<string, unknown>;
				const custom: FolderCustomization = {
					updatedAt: typeof val.updatedAt === "number" ? val.updatedAt : Date.now(),
				};
				if (typeof val.iconId === "string" && val.iconId.trim()) {
					custom.iconId = val.iconId.trim();
				}
				if (typeof val.color === "string" && isValidHexColor(val.color)) {
					custom.color = normalizeHexColor(val.color) ?? undefined;
				}
				if (
					typeof val.style === "string" &&
					VALID_STYLES.has(val.style as FolderVisualStyle)
				) {
					custom.style = val.style as FolderVisualStyle;
				}
				if (custom.iconId || custom.color || custom.style) {
					folderCustomizations[path] = custom;
				}
			}
		}

		// Regras automáticas
		let autoRules: AutoFolderRule[] = defaults.autoRules;
		if (Array.isArray(data.autoRules)) {
			const parsedRules: AutoFolderRule[] = [];
			for (const item of data.autoRules) {
				if (!item || typeof item !== "object") {
					continue;
				}
				const r = item as Record<string, unknown>;
				if (
					typeof r.id !== "string" ||
					typeof r.name !== "string" ||
					typeof r.pattern !== "string" ||
					typeof r.iconId !== "string"
				) {
					continue;
				}
				const matchType =
					typeof r.matchType === "string" && VALID_MATCH_TYPES.has(r.matchType)
						? (r.matchType as AutoFolderRule["matchType"])
						: "exact";

				parsedRules.push({
					id: r.id.trim() || `rule-${parsedRules.length + 1}`,
					name: r.name.trim(),
					pattern: r.pattern.trim(),
					matchType,
					caseSensitive: Boolean(r.caseSensitive),
					iconId: r.iconId.trim(),
					color:
						typeof r.color === "string" && isValidHexColor(r.color)
							? normalizeHexColor(r.color) ?? undefined
							: undefined,
					style:
						typeof r.style === "string" &&
						VALID_STYLES.has(r.style as FolderVisualStyle)
							? (r.style as FolderVisualStyle)
							: undefined,
					priority:
						typeof r.priority === "number" && Number.isFinite(r.priority)
							? Math.round(r.priority)
							: 50,
					enabled: r.enabled !== false,
				});
			}
			autoRules = parsedRules;
		}

		// Ícones SVG importados (sempre re-sanitizados!)
		const customIcons: CustomSvgIcon[] = [];
		if (Array.isArray(data.customIcons)) {
			for (const item of data.customIcons) {
				if (!item || typeof item !== "object") {
					continue;
				}
				const c = item as Record<string, unknown>;
				if (
					typeof c.id !== "string" ||
					typeof c.name !== "string" ||
					typeof c.svg !== "string"
				) {
					continue;
				}
				const cleanClosed = sanitizeSvg(c.svg);
				if (!cleanClosed.ok || !cleanClosed.sanitizedSvg) {
					continue;
				}
				let cleanOpen: string | undefined;
				if (typeof c.openSvg === "string" && c.openSvg.trim()) {
					const openRes = sanitizeSvg(c.openSvg);
					if (openRes.ok && openRes.sanitizedSvg) {
						cleanOpen = openRes.sanitizedSvg;
					}
				}
				customIcons.push({
					id: c.id.trim(),
					name: c.name.trim(),
					svg: cleanClosed.sanitizedSvg,
					openSvg: cleanOpen,
					colorable: c.colorable !== false,
					createdAt: typeof c.createdAt === "number" ? c.createdAt : Date.now(),
				});
			}
		}

		return {
			schemaVersion: SETTINGS_SCHEMA_VERSION,
			enabled: typeof data.enabled === "boolean" ? data.enabled : defaults.enabled,
			enableCustomIcons:
				typeof data.enableCustomIcons === "boolean"
					? data.enableCustomIcons
					: defaults.enableCustomIcons,
			enableOpenCloseState:
				typeof data.enableOpenCloseState === "boolean"
					? data.enableOpenCloseState
					: defaults.enableOpenCloseState,
			enableSubtleAnimations:
				typeof data.enableSubtleAnimations === "boolean"
					? data.enableSubtleAnimations
					: defaults.enableSubtleAnimations,
			enableAutoRules:
				typeof data.enableAutoRules === "boolean"
					? data.enableAutoRules
					: defaults.enableAutoRules,
			enableAutoColors:
				typeof data.enableAutoColors === "boolean"
					? data.enableAutoColors
					: defaults.enableAutoColors,
			iconSize,
			iconSpacing,
			visualStyle,
			defaultFolderColor,
			customPaletteColors,
			folderCustomizations,
			autoRules,
			customIcons,
		};
	}
}
