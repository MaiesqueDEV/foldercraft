import { Notice, Plugin, TAbstractFile, TFolder, apiVersion } from "obsidian";
import { registerFolderContextMenu } from "./context-menu";
import { FolderIconRenderer } from "./folder-icons";
import { FolderManager } from "./folder-manager";
import { FolderExplorerObserver } from "./folder-observer";
import { FolderRuleEngine } from "./folder-rules";
import { IconLibrary } from "./icon-library";
import { CustomizeFolderModal } from "./modals/customize-folder-modal";
import { createDefaultSettings } from "./settings";
import { FolderCraftSettingTab } from "./settings-tab";
import { FolderCraftStorage } from "./storage";
import { CompatibilityReport, FolderCraftSettings } from "./types";

export default class FolderCraftPlugin extends Plugin {
	settings: FolderCraftSettings = createDefaultSettings();
	storage!: FolderCraftStorage;
	iconLibrary!: IconLibrary;
	ruleEngine!: FolderRuleEngine;
	renderer!: FolderIconRenderer;
	folderManager!: FolderManager;
	observer!: FolderExplorerObserver;

	async onload(): Promise<void> {
		this.storage = new FolderCraftStorage({
			loadData: () => this.loadData(),
			saveData: (data) => this.saveData(data),
		});

		this.settings = await this.storage.load();
		this.iconLibrary = new IconLibrary(this.settings.customIcons);
		this.ruleEngine = new FolderRuleEngine();
		this.renderer = new FolderIconRenderer(this.iconLibrary);
		this.folderManager = new FolderManager(
			() => this.settings,
			() => this.saveSettings(),
			this.iconLibrary,
			this.ruleEngine,
			this.storage
		);
		this.observer = new FolderExplorerObserver(
			this.app,
			this.folderManager,
			this.renderer,
			() => this.settings
		);

		// Central de Configurações nativa do Obsidian
		this.addSettingTab(new FolderCraftSettingTab(this.app, this));

		// Menu de contexto em pastas
		registerFolderContextMenu(this);

		// Comandos na paleta de comandos
		this.registerCommands();

		// Eventos de ciclo de vida do cofre (criação, renomeação, movimentação e exclusão)
		this.registerVaultEvents();

		// Eventos de layout para sincronizar o Explorador de Arquivos
		this.registerEvent(
			this.app.workspace.on("layout-change", () => {
				this.observer.syncFileExplorers();
			})
		);

		this.app.workspace.onLayoutReady(() => {
			this.observer.syncFileExplorers();
		});
	}

	onunload(): void {
		this.observer?.destroy();
		this.renderer?.clearCache();
		this.ruleEngine?.clearCache();
	}

	async saveSettings(): Promise<void> {
		await this.storage.save(this.settings);
	}

	/**
	 * Atualiza biblioteca de ícones customizados, caches e explorador de arquivos.
	 */
	async applySettingsUpdate(clearIconCache = false): Promise<void> {
		this.iconLibrary.setCustomIcons(this.settings.customIcons);
		if (clearIconCache) {
			this.renderer.clearCache();
		}
		this.ruleEngine.clearCache();
		await this.saveSettings();
		this.observer.refreshAll();
	}

	private registerCommands(): void {
		this.addCommand({
			id: "toggle-foldercraft",
			name: "Ativar ou desativar ícones de pastas",
			callback: async () => {
				this.settings.enabled = !this.settings.enabled;
				await this.applySettingsUpdate();
				new Notice(
					this.settings.enabled
						? "FolderCraft ativado."
						: "FolderCraft desativado temporariamente."
				);
			},
		});

		this.addCommand({
			id: "customize-active-file-folder",
			name: "Personalizar pasta da nota atual",
			checkCallback: (checking) => {
				const activeFile = this.app.workspace.getActiveFile();
				const parent = activeFile?.parent;
				if (!parent || !parent.path || parent.path === "/") {
					return false;
				}
				if (!checking) {
					new CustomizeFolderModal(this, parent, "all").open();
				}
				return true;
			},
		});

		this.addCommand({
			id: "refresh-file-explorer-icons",
			name: "Atualizar ícones do explorador de arquivos",
			callback: () => {
				this.observer.refreshAll();
				new Notice("Ícones do explorador de arquivos atualizados.");
			},
		});
	}

	private registerVaultEvents(): void {
		this.registerEvent(
			this.app.vault.on("create", (file: TAbstractFile) => {
				if (file instanceof TFolder && this.settings.enabled) {
					// Aguarda o Obsidian inserir o nó na árvore do explorador
					window.setTimeout(() => {
						this.observer.refreshPaths([file.path]);
					}, 60);
				}
			})
		);

		this.registerEvent(
			this.app.vault.on("rename", async (file: TAbstractFile, oldPath: string) => {
				if (file instanceof TFolder) {
					const changed = await this.folderManager.handleFolderRename(
						oldPath,
						file.path
					);
					if (changed || this.settings.enabled) {
						window.setTimeout(() => {
							this.observer.refreshAll();
						}, 60);
					}
				}
			})
		);

		this.registerEvent(
			this.app.vault.on("delete", async (file: TAbstractFile) => {
				if (file instanceof TFolder) {
					await this.folderManager.handleFolderDelete(file.path);
				}
			})
		);
	}

	/**
	 * Gera um relatório de diagnóstico de compatibilidade com o ambiente atual do Obsidian.
	 */
	runCompatibilityDiagnostics(): CompatibilityReport {
		const leaves = this.app.workspace.getLeavesOfType("file-explorer");
		const allLoadedFiles = this.app.vault.getAllLoadedFiles();
		const vaultFoldersCount = allLoadedFiles.filter(
			(f) => f instanceof TFolder && f.path && f.path !== "/"
		).length;

		let detectedFoldersInDom = 0;
		let hasCollapseIndicator = false;
		for (const leaf of leaves) {
			const el = leaf?.view?.containerEl;
			if (!el) {
				continue;
			}
			const folderTitles = el.querySelectorAll(".nav-folder-title[data-path]");
			for (let i = 0; i < folderTitles.length; i++) {
				const p = folderTitles[i].getAttribute("data-path");
				if (p && p !== "/") {
					detectedFoldersInDom++;
				}
			}
			if (el.querySelector(".nav-folder-collapse-indicator")) {
				hasCollapseIndicator = true;
			}
		}

		const isDarkTheme = document.body.classList.contains("theme-dark");
		const notes: string[] = [];
		let status: "ok" | "warning" = "ok";

		if (leaves.length === 0) {
			status = "warning";
			notes.push(
				"Nenhuma aba do Explorador de Arquivos está aberta no momento. Abra a barra lateral de arquivos para ver os ícones."
			);
		}
		if (leaves.length > 0 && vaultFoldersCount > 0 && detectedFoldersInDom === 0) {
			status = "warning";
			notes.push(
				"O cofre possui pastas, mas nenhum seletor .nav-folder-title foi detectado no DOM. Um tema ou plugin pode estar alterando a estrutura padrão."
			);
		}
		if (!this.settings.enabled) {
			notes.push("O FolderCraft está atualmente desativado nas configurações de Aparência.");
		}
		if (notes.length === 0) {
			notes.push(
				"Estrutura do Explorador de Arquivos compatível e observação incremental operando normalmente."
			);
		}

		return {
			obsidianVersion: apiVersion ?? "desconhecida",
			pluginVersion: this.manifest.version,
			fileExplorerLeaves: leaves.length,
			detectedFoldersInDom,
			vaultFoldersCount,
			activeObserverCount: this.observer.getActiveObserverCount(),
			customizedFoldersCount: Object.keys(this.settings.folderCustomizations).length,
			activeAutoRulesCount: this.settings.autoRules.filter((r) => r.enabled).length,
			customIconsCount: this.settings.customIcons.length,
			isDarkTheme,
			hasCollapseIndicator,
			status,
			notes,
		};
	}
}
