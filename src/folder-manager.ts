import { TFolder } from "obsidian";
import { FolderRuleEngine } from "./folder-rules";
import { IconLibrary } from "./icon-library";
import { FolderCraftStorage } from "./storage";
import {
	FolderCraftSettings,
	FolderCustomization,
	FolderVisualStyle,
	ResolvedFolderAppearance,
} from "./types";
import { normalizeHexColor } from "./utils/color-utils";
import { normalizeFolderPath } from "./utils/path-utils";

/**
 * Coordena a resolução de aparência, personalização manual, aplicação em subpastas
 * e sincronização com eventos do cofre (renomear, mover, excluir).
 */
export class FolderManager {
	constructor(
		private getSettings: () => FolderCraftSettings,
		private saveSettings: () => Promise<void>,
		private library: IconLibrary,
		private ruleEngine: FolderRuleEngine,
		private storage: FolderCraftStorage
	) {}

	/**
	 * Resolve a aparência efetiva de uma pasta seguindo estritamente a prioridade:
	 * 1. Personalização manual
	 * 2. Regra automática (por prioridade)
	 * 3. Aparência padrão do estilo configurado
	 */
	resolveAppearance(rawPath: string): ResolvedFolderAppearance {
		const settings = this.getSettings();
		const path = normalizeFolderPath(rawPath);
		const defaultStyle: FolderVisualStyle = settings.visualStyle;
		const defaultIconId = this.library.getDefaultFolderIconIdForStyle(defaultStyle);

		if (!settings.enableCustomIcons) {
			return {
				iconId: defaultIconId,
				color: settings.defaultFolderColor,
				style: defaultStyle,
				source: "default",
			};
		}

		// 1. Personalização manual tem sempre prioridade máxima
		const manual = path ? settings.folderCustomizations[path] : undefined;
		if (manual) {
			const effectiveStyle = manual.style ?? defaultStyle;
			const styleFolderId = this.library.getDefaultFolderIconIdForStyle(effectiveStyle);
			return {
				iconId: manual.iconId ?? styleFolderId,
				color: manual.color,
				style: effectiveStyle,
				source: "manual",
			};
		}

		// 2. Regras automáticas (quando habilitadas)
		if (settings.enableAutoRules && path) {
			const matchedRule = this.ruleEngine.matchFolder(path, settings.autoRules);
			if (matchedRule) {
				const effectiveStyle = matchedRule.style ?? defaultStyle;
				return {
					iconId: matchedRule.iconId,
					color: settings.enableAutoColors ? matchedRule.color : undefined,
					style: effectiveStyle,
					source: "rule",
					matchedRuleId: matchedRule.id,
				};
			}
		}

		// 3. Padrão global
		return {
			iconId: defaultIconId,
			color: settings.defaultFolderColor,
			style: defaultStyle,
			source: "default",
		};
	}

	getManualCustomization(rawPath: string): FolderCustomization | undefined {
		const path = normalizeFolderPath(rawPath);
		return path ? this.getSettings().folderCustomizations[path] : undefined;
	}

	hasManualCustomization(rawPath: string): boolean {
		return Boolean(this.getManualCustomization(rawPath));
	}

	/**
	 * Define ou atualiza a personalização manual de uma pasta.
	 */
	async setFolderCustomization(
		rawPath: string,
		customization: Partial<Omit<FolderCustomization, "updatedAt">>
	): Promise<void> {
		const path = normalizeFolderPath(rawPath);
		if (!path) {
			return;
		}

		const settings = this.getSettings();
		const existing = settings.folderCustomizations[path];
		const next: FolderCustomization = {
			iconId: customization.iconId !== undefined ? customization.iconId : existing?.iconId,
			color:
				customization.color !== undefined
					? customization.color
						? normalizeHexColor(customization.color) ?? undefined
						: undefined
					: existing?.color,
			style: customization.style !== undefined ? customization.style : existing?.style,
			updatedAt: Date.now(),
		};

		if (!next.iconId && !next.color && !next.style) {
			delete settings.folderCustomizations[path];
		} else {
			settings.folderCustomizations[path] = next;
		}

		await this.saveSettings();
	}

	/**
	 * Remove a personalização manual de uma pasta (restaura padrão / regra automática).
	 */
	async resetFolderCustomization(rawPath: string): Promise<boolean> {
		const path = normalizeFolderPath(rawPath);
		if (!path) {
			return false;
		}
		const settings = this.getSettings();
		if (settings.folderCustomizations[path]) {
			delete settings.folderCustomizations[path];
			await this.saveSettings();
			return true;
		}
		return false;
	}

	/**
	 * Coleta recursivamente todos os caminhos de subpastas a partir de um TFolder.
	 */
	collectSubfolderPaths(folder: TFolder): string[] {
		const paths: string[] = [];
		const visit = (current: TFolder) => {
			for (const child of current.children) {
				if (child instanceof TFolder) {
					const normalized = normalizeFolderPath(child.path);
					if (normalized) {
						paths.push(normalized);
					}
					visit(child);
				}
			}
		};
		visit(folder);
		return paths;
	}

	/**
	 * Aplica uma personalização (ou a personalização atual da pasta pai) a todas as subpastas.
	 * Retorna o número de subpastas atualizadas.
	 */
	async applyToSubfolders(
		folder: TFolder,
		explicitCustomization?: Partial<Omit<FolderCustomization, "updatedAt">>
	): Promise<number> {
		const settings = this.getSettings();
		const parentPath = normalizeFolderPath(folder.path);
		const sourceCustom = explicitCustomization ?? settings.folderCustomizations[parentPath];

		const subfolders = this.collectSubfolderPaths(folder);
		if (subfolders.length === 0) {
			return 0;
		}

		const now = Date.now();
		if (!sourceCustom || (!sourceCustom.iconId && !sourceCustom.color && !sourceCustom.style)) {
			// Se não há customização explícita nem manual, aplica a aparência efetiva resolvida
			const resolved = this.resolveAppearance(parentPath);
			for (const subPath of subfolders) {
				settings.folderCustomizations[subPath] = {
					iconId: resolved.iconId,
					color: resolved.color,
					style: resolved.style,
					updatedAt: now,
				};
			}
		} else {
			for (const subPath of subfolders) {
				settings.folderCustomizations[subPath] = {
					iconId: sourceCustom.iconId,
					color: sourceCustom.color
						? normalizeHexColor(sourceCustom.color) ?? undefined
						: undefined,
					style: sourceCustom.style,
					updatedAt: now,
				};
			}
		}

		await this.saveSettings();
		return subfolders.length;
	}

	/**
	 * Remove personalizações da pasta e de todas as suas subpastas.
	 */
	async resetSubtree(folder: TFolder): Promise<number> {
		const settings = this.getSettings();
		const targets = [normalizeFolderPath(folder.path), ...this.collectSubfolderPaths(folder)];
		let removed = 0;

		for (const path of targets) {
			if (path && settings.folderCustomizations[path]) {
				delete settings.folderCustomizations[path];
				removed++;
			}
		}

		if (removed > 0) {
			await this.saveSettings();
		}
		return removed;
	}

	/**
	 * Atualiza personalizações ao renomear ou mover uma pasta no cofre.
	 */
	async handleFolderRename(oldPath: string, newPath: string): Promise<boolean> {
		const settings = this.getSettings();
		const changed = this.storage.migrateRenamedPath(settings, oldPath, newPath);
		if (changed) {
			await this.saveSettings();
		}
		return changed;
	}

	/**
	 * Limpa personalizações ao excluir uma pasta no cofre.
	 */
	async handleFolderDelete(deletedPath: string): Promise<boolean> {
		const settings = this.getSettings();
		const changed = this.storage.removeDeletedPath(settings, deletedPath);
		if (changed) {
			await this.saveSettings();
		}
		return changed;
	}
}
