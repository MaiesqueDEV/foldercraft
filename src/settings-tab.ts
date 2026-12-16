import { App, Notice, PluginSettingTab, Setting, TFolder } from "obsidian";
import { RULE_MATCH_TYPE_LABELS } from "./folder-rules";
import { ICON_CATEGORY_LABELS } from "./icon-library";
import type FolderCraftPlugin from "./main";
import { CustomizeFolderModal } from "./modals/customize-folder-modal";
import { ImportSvgModal } from "./modals/import-svg-modal";
import { RuleEditorModal } from "./modals/rule-editor-modal";
import {
	COLOR_PALETTE_PRESETS,
	createDefaultSettings,
	DEFAULT_AUTO_RULES,
	DEFAULT_FOLDER_COLOR,
	VISUAL_STYLE_LABELS,
} from "./settings";
import { AutoFolderRule, FolderVisualStyle, IconCategory } from "./types";
import { normalizeHexColor } from "./utils/color-utils";

type SettingsSectionId = "appearance" | "colors" | "library" | "rules" | "advanced";

export class FolderCraftSettingTab extends PluginSettingTab {
	private activeSection: SettingsSectionId = "appearance";
	private librarySearch = "";
	private libraryCategory: IconCategory | "all" = "all";
	private selectedLibraryIconId = "folder-win11";

	constructor(app: App, private plugin: FolderCraftPlugin) {
		super(app, plugin);
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();
		containerEl.addClass("fc-settings-root");

		// Cabeçalho da Central de Personalização
		const hero = containerEl.createDiv({ cls: "fc-settings-hero" });
		const heroIcon = hero.createDiv({ cls: "fc-settings-hero-icon" });
		this.plugin.renderer.renderIconInto(heroIcon, "folder-win11", {
			color: this.plugin.settings.defaultFolderColor,
			size: 32,
		});
		const heroText = hero.createDiv({ cls: "fc-settings-hero-text" });
		heroText.createEl("h2", { text: "FolderCraft – Central de Personalização" });
		heroText.createDiv({
			cls: "fc-settings-hero-desc",
			text: "Personalize pastas, cores, estilos e regras automáticas do explorador de arquivos do Obsidian.",
		});

		// Barra de navegação por seções
		const nav = containerEl.createDiv({ cls: "fc-settings-nav" });
		const sections: Array<{ id: SettingsSectionId; label: string }> = [
			{ id: "appearance", label: "Aparência" },
			{ id: "colors", label: "Cores" },
			{ id: "library", label: "Biblioteca de Ícones" },
			{ id: "rules", label: "Regras Automáticas" },
			{ id: "advanced", label: "Avançado" },
		];

		for (const section of sections) {
			const btn = nav.createEl("button", {
				type: "button",
				cls: `fc-nav-tab ${this.activeSection === section.id ? "is-active" : ""}`,
				text: section.label,
			});
			btn.addEventListener("click", () => {
				this.activeSection = section.id;
				this.display();
			});
		}

		// Conteúdo da seção ativa
		const body = containerEl.createDiv({ cls: "fc-settings-body" });
		switch (this.activeSection) {
			case "appearance":
				this.renderAppearanceSection(body);
				break;
			case "colors":
				this.renderColorsSection(body);
				break;
			case "library":
				this.renderLibrarySection(body);
				break;
			case "rules":
				this.renderRulesSection(body);
				break;
			case "advanced":
				this.renderAdvancedSection(body);
				break;
		}
	}

	// =========================================================================
	// 1. APARÊNCIA
	// =========================================================================
	private renderAppearanceSection(container: HTMLElement): void {
		new Setting(container)
			.setName("Ativar FolderCraft")
			.setDesc("Liga ou desliga a exibição dos ícones personalizados na barra lateral.")
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.enabled).onChange(async (value) => {
					this.plugin.settings.enabled = value;
					await this.plugin.applySettingsUpdate();
				})
			);

		new Setting(container)
			.setName("Ativar ícones personalizados por pasta")
			.setDesc(
				"Quando desativado, todas as pastas exibem apenas o ícone padrão do estilo visual escolhido."
			)
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.enableCustomIcons)
					.onChange(async (value) => {
						this.plugin.settings.enableCustomIcons = value;
						await this.plugin.applySettingsUpdate();
					})
			);

		new Setting(container)
			.setName("Diferenciar pastas abertas e fechadas")
			.setDesc(
				"Alterna automaticamente entre o ícone de pasta fechada e aberta quando você expande ou recolhe uma pasta."
			)
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.enableOpenCloseState)
					.onChange(async (value) => {
						this.plugin.settings.enableOpenCloseState = value;
						await this.plugin.applySettingsUpdate();
					})
			);

		new Setting(container)
			.setName("Animações discretas")
			.setDesc("Adiciona transições suaves ao passar o mouse e alternar o estado das pastas.")
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.enableSubtleAnimations)
					.onChange(async (value) => {
						this.plugin.settings.enableSubtleAnimations = value;
						await this.plugin.applySettingsUpdate();
					})
			);

		// Seletor visual de estilo de pasta
		const styleBlock = container.createDiv({ cls: "fc-style-picker-block" });
		styleBlock.createEl("h3", { text: "Estilo visual padrão das pastas" });
		styleBlock.createDiv({
			cls: "fc-muted-text",
			text: "Escolha a linguagem visual aplicada às pastas sem estilo individual definido.",
		});

		const cardsGrid = styleBlock.createDiv({ cls: "fc-style-cards" });
		const styleEntries: Array<{
			style: FolderVisualStyle;
			iconId: string;
			desc: string;
		}> = [
			{
				style: "win11",
				iconId: "folder-win11",
				desc: "Inspirado no Windows 11, com brilho superior suave e camadas limpas.",
			},
			{
				style: "soft3d",
				iconId: "folder-soft3d",
				desc: "Profundidade tridimensional discreta com sombra e folha interna.",
			},
			{
				style: "minimal",
				iconId: "folder-minimal",
				desc: "Traços leves e translúcidos para máximo foco no texto.",
			},
			{
				style: "monochrome",
				iconId: "folder-mono",
				desc: "Adapta-se à cor neutra do tema claro ou escuro do Obsidian.",
			},
		];

		for (const item of styleEntries) {
			const card = cardsGrid.createEl("button", {
				type: "button",
				cls: `fc-style-card ${this.plugin.settings.visualStyle === item.style ? "is-selected" : ""}`,
			});

			const iconsPreview = card.createDiv({ cls: "fc-style-card-icons" });
			const closedSlot = iconsPreview.createSpan();
			const openSlot = iconsPreview.createSpan();
			const previewColor =
				item.style === "monochrome" ? undefined : this.plugin.settings.defaultFolderColor;

			this.plugin.renderer.renderIconInto(closedSlot, item.iconId, {
				isOpen: false,
				color: previewColor,
				size: 24,
			});
			this.plugin.renderer.renderIconInto(openSlot, item.iconId, {
				isOpen: true,
				color: previewColor,
				size: 24,
			});

			card.createDiv({ cls: "fc-style-card-title", text: VISUAL_STYLE_LABELS[item.style] });
			card.createDiv({ cls: "fc-style-card-desc", text: item.desc });

			card.addEventListener("click", async () => {
				this.plugin.settings.visualStyle = item.style;
				await this.plugin.applySettingsUpdate();
				this.display();
			});
		}

		// Tamanho dos ícones
		const sizeSetting = new Setting(container)
			.setName(`Tamanho dos ícones (${this.plugin.settings.iconSize}px)`)
			.setDesc("Define a altura e largura proporcionais dos ícones ao lado do nome da pasta.");

		sizeSetting.addSlider((slider) =>
			slider
				.setLimits(14, 26, 1)
				.setValue(this.plugin.settings.iconSize)
				.setDynamicTooltip()
				.onChange(async (value) => {
					this.plugin.settings.iconSize = value;
					sizeSetting.setName(`Tamanho dos ícones (${value}px)`);
					await this.plugin.applySettingsUpdate();
				})
		);

		// Espaçamento
		const spacingSetting = new Setting(container)
			.setName(`Espaçamento entre ícone e texto (${this.plugin.settings.iconSpacing}px)`)
			.setDesc("Ajusta a distância horizontal entre o ícone e o título da pasta.");

		spacingSetting.addSlider((slider) =>
			slider
				.setLimits(2, 14, 1)
				.setValue(this.plugin.settings.iconSpacing)
				.setDynamicTooltip()
				.onChange(async (value) => {
					this.plugin.settings.iconSpacing = value;
					spacingSetting.setName(`Espaçamento entre ícone e texto (${value}px)`);
					await this.plugin.applySettingsUpdate();
				})
		);
	}

	// =========================================================================
	// 2. CORES
	// =========================================================================
	private renderColorsSection(container: HTMLElement): void {
		const previewWrap = container.createDiv({ cls: "fc-preview-card" });
		previewWrap.createDiv({ cls: "fc-section-label", text: "Prévia da cor padrão" });
		const previewRow = previewWrap.createDiv({ cls: "fc-preview-row" });
		const closedSlot = previewRow.createDiv({ cls: "fc-preview-icon-slot" });
		const openSlot = previewRow.createDiv({ cls: "fc-preview-icon-slot" });

		const updateDefaultColorPreview = () => {
			const iconId = this.plugin.iconLibrary.getDefaultFolderIconIdForStyle(
				this.plugin.settings.visualStyle
			);
			this.plugin.renderer.renderIconInto(closedSlot, iconId, {
				isOpen: false,
				color: this.plugin.settings.defaultFolderColor,
				size: 28,
			});
			this.plugin.renderer.renderIconInto(openSlot, iconId, {
				isOpen: true,
				color: this.plugin.settings.defaultFolderColor,
				size: 28,
			});
		};
		updateDefaultColorPreview();

		new Setting(container)
			.setName("Cor padrão das pastas")
			.setDesc("Cor base usada nas pastas sem cor manual ou regra automática.")
			.addColorPicker((picker) =>
				picker
					.setValue(this.plugin.settings.defaultFolderColor)
					.onChange(async (hex) => {
						const normalized = normalizeHexColor(hex);
						if (!normalized) {
							return;
						}
						this.plugin.settings.defaultFolderColor = normalized;
						updateDefaultColorPreview();
						await this.plugin.applySettingsUpdate();
					})
			)
			.addButton((btn) =>
				btn.setButtonText("Amarelo padrão").onClick(async () => {
					this.plugin.settings.defaultFolderColor = DEFAULT_FOLDER_COLOR;
					await this.plugin.applySettingsUpdate();
					this.display();
				})
			);

		new Setting(container)
			.setName("Aplicar cores automáticas")
			.setDesc(
				"Quando ativado, ícones de categorias e regras automáticas recebem cores temáticas harmoniosas automaticamente."
			)
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.enableAutoColors)
					.onChange(async (value) => {
						this.plugin.settings.enableAutoColors = value;
						await this.plugin.applySettingsUpdate();
					})
			);

		// Paleta rápida predefinida
		const presetSection = container.createDiv({ cls: "fc-form-section" });
		presetSection.createEl("h3", { text: "Paleta de cores inspirada no Windows 11" });
		presetSection.createDiv({
			cls: "fc-muted-text",
			text: "Clique em qualquer cor para defini-la como cor padrão das pastas.",
		});
		const swatchesGrid = presetSection.createDiv({ cls: "fc-color-swatches" });

		for (const preset of COLOR_PALETTE_PRESETS) {
			const swatch = swatchesGrid.createEl("button", {
				type: "button",
				cls: `fc-color-swatch ${
					normalizeHexColor(this.plugin.settings.defaultFolderColor) ===
					normalizeHexColor(preset.hex)
						? "is-selected"
						: ""
				}`,
				attr: { title: `${preset.name} (${preset.hex})` },
			});
			swatch.style.backgroundColor = preset.hex;
			swatch.addEventListener("click", async () => {
				this.plugin.settings.defaultFolderColor = preset.hex;
				await this.plugin.applySettingsUpdate();
				this.display();
			});
		}

		// Cores personalizadas salvas na paleta do usuário
		const customPaletteSection = container.createDiv({ cls: "fc-form-section" });
		customPaletteSection.createEl("h3", { text: "Suas cores personalizadas" });
		customPaletteSection.createDiv({
			cls: "fc-muted-text",
			text: "Adicione cores favoritas para reutilizar rapidamente ao personalizar qualquer pasta.",
		});

		let newColorValue = "#2563EB";
		new Setting(customPaletteSection)
			.setName("Adicionar cor à paleta")
			.addColorPicker((picker) =>
				picker.setValue(newColorValue).onChange((val) => {
					newColorValue = val;
				})
			)
			.addButton((btn) =>
				btn
					.setButtonText("Adicionar")
					.setCta()
					.onClick(async () => {
						const hex = normalizeHexColor(newColorValue);
						if (!hex) {
							return;
						}
						if (this.plugin.settings.customPaletteColors.includes(hex)) {
							new Notice("Esta cor já está na sua paleta personalizada.");
							return;
						}
						this.plugin.settings.customPaletteColors.push(hex);
						await this.plugin.saveSettings();
						this.display();
					})
			);

		if (this.plugin.settings.customPaletteColors.length > 0) {
			const userSwatches = customPaletteSection.createDiv({
				cls: "fc-custom-palette-list",
			});
			for (const hex of this.plugin.settings.customPaletteColors) {
				const chip = userSwatches.createDiv({ cls: "fc-palette-chip" });
				const dot = chip.createSpan({ cls: "fc-palette-chip-dot" });
				dot.style.backgroundColor = hex;
				chip.createSpan({ text: hex });
				const del = chip.createEl("button", {
					type: "button",
					cls: "fc-chip-remove",
					text: "×",
					attr: { title: "Remover cor" },
				});
				del.addEventListener("click", async () => {
					this.plugin.settings.customPaletteColors =
						this.plugin.settings.customPaletteColors.filter((c) => c !== hex);
					await this.plugin.saveSettings();
					this.display();
				});
			}
		}

		new Setting(container)
			.setName("Restaurar configurações de cor")
			.setDesc("Volta para o amarelo padrão, ativa cores automáticas e limpa a paleta extra.")
			.addButton((btn) =>
				btn.setButtonText("Restaurar cores").onClick(async () => {
					this.plugin.settings.defaultFolderColor = DEFAULT_FOLDER_COLOR;
					this.plugin.settings.enableAutoColors = true;
					this.plugin.settings.customPaletteColors = [];
					await this.plugin.applySettingsUpdate();
					new Notice("Configurações de cores restauradas.");
					this.display();
				})
			);
	}

	// =========================================================================
	// 3. BIBLIOTECA DE ÍCONES
	// =========================================================================
	private renderLibrarySection(container: HTMLElement): void {
		const topBar = container.createDiv({ cls: "fc-library-topbar" });
		const info = topBar.createDiv();
		info.createEl("h3", {
			text: `Biblioteca de Ícones (${this.plugin.iconLibrary.getAllIcons().length} disponíveis)`,
		});
		info.createDiv({
			cls: "fc-muted-text",
			text: "Explore todos os ícones SVG originais, pré-visualize e importe seus próprios SVGs com segurança.",
		});

		const importBtn = topBar.createEl("button", {
			type: "button",
			cls: "mod-cta",
			text: "Importar SVG personalizado",
		});
		importBtn.addEventListener("click", () => {
			new ImportSvgModal(this.plugin, async (newIcon) => {
				this.plugin.settings.customIcons.push(newIcon);
				this.selectedLibraryIconId = newIcon.id;
				await this.plugin.applySettingsUpdate(true);
				this.display();
			}).open();
		});

		// Prévia detalhada do ícone selecionado
		const selectedIcon =
			this.plugin.iconLibrary.getIconById(this.selectedLibraryIconId) ??
			this.plugin.iconLibrary.getAllIcons()[0];

		if (selectedIcon) {
			const detailCard = container.createDiv({ cls: "fc-library-detail-card" });
			const previewSlots = detailCard.createDiv({ cls: "fc-library-detail-icons" });
			const closedWrap = previewSlots.createDiv({ cls: "fc-library-detail-box" });
			this.plugin.renderer.renderIconInto(closedWrap, selectedIcon.id, {
				isOpen: false,
				color: selectedIcon.colorable ? selectedIcon.defaultColor : undefined,
				size: 32,
			});

			if (selectedIcon.openSvg) {
				const openWrap = previewSlots.createDiv({ cls: "fc-library-detail-box" });
				this.plugin.renderer.renderIconInto(openWrap, selectedIcon.id, {
					isOpen: true,
					color: selectedIcon.colorable ? selectedIcon.defaultColor : undefined,
					size: 32,
				});
			}

			const detailMeta = detailCard.createDiv({ cls: "fc-library-detail-meta" });
			detailMeta.createDiv({ cls: "fc-library-detail-title", text: selectedIcon.name });
			detailMeta.createDiv({
				cls: "fc-muted-text",
				text: `ID: ${selectedIcon.id} • Categoria: ${ICON_CATEGORY_LABELS[selectedIcon.category]}${
					selectedIcon.openSvg ? " • Suporta estados fechada/aberta" : ""
				}`,
			});

			const detailActions = detailCard.createDiv({ cls: "fc-library-detail-actions" });
			const folders = this.getVaultFolders();
			if (folders.length > 0) {
				const folderSelect = detailActions.createEl("select", { cls: "dropdown" });
				folderSelect.createEl("option", { value: "", text: "Aplicar à pasta..." });
				for (const folder of folders) {
					folderSelect.createEl("option", { value: folder.path, text: folder.path });
				}
				folderSelect.addEventListener("change", async () => {
					const targetPath = folderSelect.value;
					if (!targetPath) {
						return;
					}
					await this.plugin.folderManager.setFolderCustomization(targetPath, {
						iconId: selectedIcon.id,
					});
					this.plugin.observer.refreshPaths([targetPath]);
					new Notice(`Ícone "${selectedIcon.name}" aplicado à pasta "${targetPath}".`);
					folderSelect.value = "";
				});
			}

			if (selectedIcon.isCustom) {
				const removeCustomBtn = detailActions.createEl("button", {
					type: "button",
					cls: "mod-warning",
					text: "Remover ícone",
				});
				removeCustomBtn.addEventListener("click", async () => {
					this.plugin.settings.customIcons = this.plugin.settings.customIcons.filter(
						(c) => c.id !== selectedIcon.id
					);
					this.selectedLibraryIconId = "folder-win11";
					await this.plugin.applySettingsUpdate(true);
					new Notice(`Ícone importado "${selectedIcon.name}" removido.`);
					this.display();
				});
			}
		}

		// Pesquisa e categorias
		const searchInput = container.createEl("input", {
			type: "search",
			cls: "fc-search-input fc-library-search",
			placeholder: "Pesquisar ícones por nome ou palavra-chave...",
			value: this.librarySearch,
		});

		const pills = container.createDiv({ cls: "fc-category-pills" });
		const categories: Array<IconCategory | "all"> = [
			"all",
			"folders",
			"colors",
			"security",
			"dev",
			"categories",
			"generic",
			"files",
			"custom",
		];

		const grid = container.createDiv({ cls: "fc-icon-grid fc-icon-grid-large" });

		const renderGrid = () => {
			grid.empty();
			const icons = this.plugin.iconLibrary.searchIcons(
				this.librarySearch,
				this.libraryCategory
			);
			if (icons.length === 0) {
				grid.createDiv({
					cls: "fc-empty-state",
					text: "Nenhum ícone corresponde aos filtros informados.",
				});
				return;
			}
			for (const icon of icons) {
				const tile = grid.createEl("button", {
					type: "button",
					cls: `fc-icon-tile ${this.selectedLibraryIconId === icon.id ? "is-selected" : ""}`,
					attr: { title: icon.name },
				});
				const slot = tile.createDiv({ cls: "fc-icon-tile-svg" });
				this.plugin.renderer.renderIconInto(slot, icon.id, {
					color: icon.colorable ? icon.defaultColor : undefined,
					size: 24,
				});
				tile.createSpan({ cls: "fc-icon-tile-label", text: icon.name });
				tile.addEventListener("click", () => {
					this.selectedLibraryIconId = icon.id;
					this.display();
				});
			}
		};

		for (const cat of categories) {
			const pill = pills.createEl("button", {
				type: "button",
				cls: `fc-pill ${this.libraryCategory === cat ? "is-active" : ""}`,
				text: cat === "all" ? "Todos" : ICON_CATEGORY_LABELS[cat],
			});
			pill.addEventListener("click", () => {
				this.libraryCategory = cat;
				pills.querySelectorAll(".fc-pill").forEach((el) => el.removeClass("is-active"));
				pill.addClass("is-active");
				renderGrid();
			});
		}

		searchInput.addEventListener("input", () => {
			this.librarySearch = searchInput.value;
			renderGrid();
		});

		renderGrid();
	}

	// =========================================================================
	// 4. REGRAS AUTOMÁTICAS
	// =========================================================================
	private renderRulesSection(container: HTMLElement): void {
		new Setting(container)
			.setName("Ativar identificação automática por nome")
			.setDesc(
				"Atribui ícones e cores automaticamente com base no nome da pasta. Personalizações manuais sempre têm prioridade."
			)
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.enableAutoRules)
					.onChange(async (value) => {
						this.plugin.settings.enableAutoRules = value;
						await this.plugin.applySettingsUpdate();
					})
			);

		const actionsRow = container.createDiv({ cls: "fc-rules-header-actions" });
		const addRuleBtn = actionsRow.createEl("button", {
			type: "button",
			cls: "mod-cta",
			text: "+ Nova regra",
		});
		addRuleBtn.addEventListener("click", () => {
			new RuleEditorModal(this.plugin, null, async (newRule) => {
				this.plugin.settings.autoRules.push(newRule);
				await this.plugin.applySettingsUpdate();
				new Notice(`Regra "${newRule.name}" criada.`);
				this.display();
			}).open();
		});

		const restoreRulesBtn = actionsRow.createEl("button", {
			type: "button",
			text: "Restaurar regras padrão",
		});
		restoreRulesBtn.addEventListener("click", async () => {
			this.plugin.settings.autoRules = DEFAULT_AUTO_RULES.map((r) => ({ ...r }));
			await this.plugin.applySettingsUpdate();
			new Notice("Regras automáticas padrão restauradas.");
			this.display();
		});

		const sortedRules = this.plugin.ruleEngine.sortRulesByPriority(
			this.plugin.settings.autoRules
		);

		if (sortedRules.length === 0) {
			container.createDiv({
				cls: "fc-empty-state",
				text: "Nenhuma regra automática cadastrada. Clique em '+ Nova regra' para começar.",
			});
			return;
		}

		const list = container.createDiv({ cls: "fc-rules-list" });
		for (const rule of sortedRules) {
			this.renderRuleRow(list, rule);
		}
	}

	private renderRuleRow(container: HTMLElement, rule: AutoFolderRule): void {
		const row = container.createDiv({
			cls: `fc-rule-item ${rule.enabled ? "" : "is-disabled"}`,
		});

		const iconSlot = row.createDiv({ cls: "fc-rule-icon" });
		this.plugin.renderer.renderIconInto(iconSlot, rule.iconId, {
			color: rule.color,
			size: 20,
		});

		const info = row.createDiv({ cls: "fc-rule-info" });
		const titleLine = info.createDiv({ cls: "fc-rule-title-line" });
		titleLine.createSpan({ cls: "fc-rule-name", text: rule.name });
		titleLine.createSpan({
			cls: "fc-rule-priority-badge",
			text: `Prioridade ${rule.priority}`,
		});

		info.createDiv({
			cls: "fc-rule-meta",
			text: `${RULE_MATCH_TYPE_LABELS[rule.matchType]}: "${rule.pattern}"`,
		});

		const controls = row.createDiv({ cls: "fc-rule-controls" });

		// Aumentar prioridade
		const upBtn = controls.createEl("button", {
			type: "button",
			text: "↑",
			attr: { title: "Aumentar prioridade (+5)" },
		});
		upBtn.addEventListener("click", async () => {
			const target = this.plugin.settings.autoRules.find((r) => r.id === rule.id);
			if (target) {
				target.priority += 5;
				await this.plugin.applySettingsUpdate();
				this.display();
			}
		});

		// Diminuir prioridade
		const downBtn = controls.createEl("button", {
			type: "button",
			text: "↓",
			attr: { title: "Diminuir prioridade (-5)" },
		});
		downBtn.addEventListener("click", async () => {
			const target = this.plugin.settings.autoRules.find((r) => r.id === rule.id);
			if (target) {
				target.priority = Math.max(1, target.priority - 5);
				await this.plugin.applySettingsUpdate();
				this.display();
			}
		});

		// Toggle ativo
		const toggleBtn = controls.createEl("button", {
			type: "button",
			text: rule.enabled ? "Ativa" : "Inativa",
		});
		toggleBtn.addEventListener("click", async () => {
			const target = this.plugin.settings.autoRules.find((r) => r.id === rule.id);
			if (target) {
				target.enabled = !target.enabled;
				await this.plugin.applySettingsUpdate();
				this.display();
			}
		});

		// Editar
		const editBtn = controls.createEl("button", {
			type: "button",
			text: "Editar",
		});
		editBtn.addEventListener("click", () => {
			new RuleEditorModal(this.plugin, rule, async (updated) => {
				const idx = this.plugin.settings.autoRules.findIndex((r) => r.id === rule.id);
				if (idx >= 0) {
					this.plugin.settings.autoRules[idx] = updated;
					await this.plugin.applySettingsUpdate();
					new Notice(`Regra "${updated.name}" atualizada.`);
					this.display();
				}
			}).open();
		});

		// Excluir
		const delBtn = controls.createEl("button", {
			type: "button",
			cls: "mod-warning",
			text: "Excluir",
		});
		delBtn.addEventListener("click", async () => {
			this.plugin.settings.autoRules = this.plugin.settings.autoRules.filter(
				(r) => r.id !== rule.id
			);
			await this.plugin.applySettingsUpdate();
			new Notice(`Regra "${rule.name}" removida.`);
			this.display();
		});
	}

	// =========================================================================
	// 5. AVANÇADO E DIAGNÓSTICO
	// =========================================================================
	private renderAdvancedSection(container: HTMLElement): void {
		// Pastas personalizadas manualmente
		const customEntries = Object.entries(this.plugin.settings.folderCustomizations);
		const customSection = container.createDiv({ cls: "fc-form-section" });
		customSection.createEl("h3", {
			text: `Pastas personalizadas manualmente (${customEntries.length})`,
		});

		if (customEntries.length === 0) {
			customSection.createDiv({
				cls: "fc-muted-text",
				text: "Nenhuma pasta personalizada manualmente ainda. Clique com o botão direito em qualquer pasta na barra lateral para personalizar.",
			});
		} else {
			const list = customSection.createDiv({ cls: "fc-custom-folders-list" });
			for (const [folderPath, custom] of customEntries) {
				const item = list.createDiv({ cls: "fc-custom-folder-row" });
				const slot = item.createDiv({ cls: "fc-rule-icon" });
				const resolved = this.plugin.folderManager.resolveAppearance(folderPath);
				this.plugin.renderer.renderIconInto(slot, resolved.iconId, {
					color: custom.color ?? resolved.color,
					size: 18,
				});
				item.createSpan({ cls: "fc-custom-folder-path", text: folderPath });

				const btns = item.createDiv({ cls: "fc-rule-controls" });
				const folderObj = this.app.vault.getAbstractFileByPath(folderPath);
				if (folderObj instanceof TFolder) {
					const editBtn = btns.createEl("button", { type: "button", text: "Editar" });
					editBtn.addEventListener("click", () => {
						new CustomizeFolderModal(this.plugin, folderObj, "all").open();
					});
				}
				const remBtn = btns.createEl("button", {
					type: "button",
					cls: "mod-warning",
					text: "Remover",
				});
				remBtn.addEventListener("click", async () => {
					await this.plugin.folderManager.resetFolderCustomization(folderPath);
					this.plugin.observer.refreshPaths([folderPath]);
					this.display();
				});
			}
		}

		// Exportar configurações
		new Setting(container)
			.setName("Exportar configurações")
			.setDesc("Baixa um arquivo JSON com todas as suas personalizações, regras e paleta.")
			.addButton((btn) =>
				btn.setButtonText("Baixar JSON").onClick(() => {
					const json = this.plugin.storage.exportToJson(this.plugin.settings);
					const blob = new Blob([json], { type: "application/json" });
					const url = URL.createObjectURL(blob);
					const a = document.createElement("a");
					a.href = url;
					a.download = "foldercraft-config.json";
					document.body.appendChild(a);
					a.click();
					a.remove();
					URL.revokeObjectURL(url);
					new Notice("Configurações exportadas com sucesso.");
				})
			)
			.addButton((btn) =>
				btn.setButtonText("Copiar JSON").onClick(async () => {
					const json = this.plugin.storage.exportToJson(this.plugin.settings);
					try {
						await navigator.clipboard.writeText(json);
						new Notice("JSON copiado para a área de transferência.");
					} catch {
						new Notice("Não foi possível acessar a área de transferência.");
					}
				})
			);

		// Importar configurações
		const importSetting = new Setting(container)
			.setName("Importar configurações")
			.setDesc("Carregue um arquivo JSON exportado anteriormente pelo FolderCraft.");

		importSetting.addButton((btn) =>
			btn.setButtonText("Selecionar arquivo JSON").onClick(() => {
				const input = document.createElement("input");
				input.type = "file";
				input.accept = ".json,application/json";
				input.addEventListener("change", async () => {
					const file = input.files?.[0];
					if (!file) {
						return;
					}
					const rawText = await file.text();
					const result = this.plugin.storage.importFromJson(rawText);
					if (!result.ok || !result.settings) {
						new Notice(result.error ?? "Falha ao importar configurações.");
						return;
					}
					this.plugin.settings = result.settings;
					await this.plugin.applySettingsUpdate(true);
					new Notice("Configurações importadas e aplicadas com sucesso.");
					this.display();
				});
				input.click();
			})
		);

		// Redefinir tudo
		new Setting(container)
			.setName("Redefinir todas as configurações")
			.setDesc(
				"Restaura o FolderCraft para o estado inicial de fábrica (remove todas as personalizações de pastas e ícones importados)."
			)
			.addButton((btn) =>
				btn
					.setButtonText("Redefinir tudo")
					.setWarning()
					.onClick(async () => {
						this.plugin.settings = createDefaultSettings();
						await this.plugin.applySettingsUpdate(true);
						new Notice("Todas as configurações do FolderCraft foram redefinidas.");
						this.display();
					})
			);

		// Diagnóstico de compatibilidade
		const diagSection = container.createDiv({ cls: "fc-diag-card" });
		const diagHeader = diagSection.createDiv({ cls: "fc-section-header-row" });
		diagHeader.createEl("h3", { text: "Diagnóstico de compatibilidade" });

		const refreshDiagBtn = diagHeader.createEl("button", {
			type: "button",
			text: "Executar diagnóstico",
		});
		const diagBody = diagSection.createDiv({ cls: "fc-diag-body" });

		const renderDiagnostics = () => {
			diagBody.empty();
			const report = this.plugin.runCompatibilityDiagnostics();

			const statusBadge = diagBody.createDiv({
				cls: `fc-diag-status ${report.status === "ok" ? "is-ok" : "is-warn"}`,
				text:
					report.status === "ok"
						? "Status: Compatível e operacional"
						: "Status: Atenção necessária",
			});
			statusBadge.setAttribute("role", "status");

			const grid = diagBody.createDiv({ cls: "fc-diag-grid" });
			const metrics: Array<[string, string]> = [
				["Versão do FolderCraft", report.pluginVersion],
				["API do Obsidian", report.obsidianVersion],
				["Tema detectado", report.isDarkTheme ? "Escuro" : "Claro"],
				["Exploradores de arquivos abertos", String(report.fileExplorerLeaves)],
				["Observadores DOM ativos", String(report.activeObserverCount)],
				["Pastas no cofre", String(report.vaultFoldersCount)],
				["Pastas detectadas no DOM", String(report.detectedFoldersInDom)],
				["Pastas personalizadas", String(report.customizedFoldersCount)],
				["Regras automáticas ativas", String(report.activeAutoRulesCount)],
				["Ícones SVG importados", String(report.customIconsCount)],
			];

			for (const [label, value] of metrics) {
				const cell = grid.createDiv({ cls: "fc-diag-cell" });
				cell.createSpan({ cls: "fc-diag-label", text: label });
				cell.createSpan({ cls: "fc-diag-value", text: value });
			}

			const notesList = diagBody.createEl("ul", { cls: "fc-diag-notes" });
			for (const note of report.notes) {
				notesList.createEl("li", { text: note });
			}
		};

		refreshDiagBtn.addEventListener("click", () => {
			this.plugin.observer.syncFileExplorers();
			renderDiagnostics();
			new Notice("Diagnóstico atualizado.");
		});

		renderDiagnostics();
	}

	private getVaultFolders(): TFolder[] {
		return this.app.vault
			.getAllLoadedFiles()
			.filter((f): f is TFolder => f instanceof TFolder && Boolean(f.path) && f.path !== "/")
			.sort((a, b) => a.path.localeCompare(b.path));
	}
}
