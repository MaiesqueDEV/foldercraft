import { Modal, Notice, TFolder } from "obsidian";
import { ICON_CATEGORY_LABELS } from "../icon-library";
import type FolderCraftPlugin from "../main";
import { COLOR_PALETTE_PRESETS, VISUAL_STYLE_LABELS } from "../settings";
import { FolderVisualStyle, IconCategory } from "../types";
import { isValidHexColor, normalizeHexColor } from "../utils/color-utils";

export type CustomizeModalFocusTab = "all" | "icon" | "color";

export class CustomizeFolderModal extends Modal {
	private selectedIconId: string | undefined;
	private selectedColor: string | undefined;
	private selectedStyle: FolderVisualStyle | undefined;
	private applyToSubfolders = false;

	private searchQuery = "";
	private activeCategory: IconCategory | "all" = "all";

	private previewClosedEl!: HTMLElement;
	private previewOpenEl!: HTMLElement;
	private iconGridEl!: HTMLElement;
	private colorInputEl?: HTMLInputElement;
	private hexInputEl?: HTMLInputElement;
	private colorSwatchesContainer?: HTMLElement;

	constructor(
		private plugin: FolderCraftPlugin,
		private folder: TFolder,
		private focusSection: CustomizeModalFocusTab = "all"
	) {
		super(plugin.app);

		const existing = plugin.folderManager.getManualCustomization(folder.path);
		if (existing) {
			this.selectedIconId = existing.iconId;
			this.selectedColor = existing.color;
			this.selectedStyle = existing.style;
		} else {
			const resolved = plugin.folderManager.resolveAppearance(folder.path);
			this.selectedIconId = resolved.source === "rule" ? resolved.iconId : undefined;
			this.selectedColor = resolved.source === "rule" ? resolved.color : undefined;
			this.selectedStyle = undefined;
		}
	}

	onOpen(): void {
		const { contentEl } = this;
		contentEl.empty();
		this.modalEl.addClass("fc-modal", "fc-customize-modal");

		// Cabeçalho
		const headerEl = contentEl.createDiv({ cls: "fc-modal-header" });
		headerEl.createEl("h2", { text: `Personalizar pasta: ${this.folder.name}` });
		headerEl.createDiv({
			cls: "fc-modal-subtitle",
			text: `Caminho: ${this.folder.path}`,
		});

		// Pré-visualização ao vivo (Fechada / Aberta)
		const previewSection = contentEl.createDiv({ cls: "fc-preview-card" });
		previewSection.createDiv({ cls: "fc-section-label", text: "Pré-visualização" });

		const previewRow = previewSection.createDiv({ cls: "fc-preview-row" });

		const closedBox = previewRow.createDiv({ cls: "fc-preview-item" });
		closedBox.createSpan({ cls: "fc-preview-badge", text: "Fechada" });
		const closedLine = closedBox.createDiv({ cls: "fc-preview-folder-row" });
		this.previewClosedEl = closedLine.createSpan({ cls: "fc-preview-icon-slot" });
		closedLine.createSpan({ cls: "fc-preview-folder-name", text: this.folder.name });

		const openBox = previewRow.createDiv({ cls: "fc-preview-item" });
		openBox.createSpan({ cls: "fc-preview-badge", text: "Aberta" });
		const openLine = openBox.createDiv({ cls: "fc-preview-folder-row" });
		this.previewOpenEl = openLine.createSpan({ cls: "fc-preview-icon-slot" });
		openLine.createSpan({ cls: "fc-preview-folder-name", text: this.folder.name });

		// Estilo visual individual
		const styleSection = contentEl.createDiv({ cls: "fc-form-section" });
		styleSection.createDiv({ cls: "fc-section-label", text: "Estilo visual da pasta" });
		const styleSelect = styleSection.createEl("select", { cls: "dropdown fc-select" });
		styleSelect.createEl("option", {
			value: "",
			text: `Usar estilo global (${VISUAL_STYLE_LABELS[this.plugin.settings.visualStyle]})`,
		});
		(Object.keys(VISUAL_STYLE_LABELS) as FolderVisualStyle[]).forEach((styleKey) => {
			const opt = styleSelect.createEl("option", {
				value: styleKey,
				text: VISUAL_STYLE_LABELS[styleKey],
			});
			if (this.selectedStyle === styleKey) {
				opt.selected = true;
			}
		});
		styleSelect.addEventListener("change", () => {
			const val = styleSelect.value as FolderVisualStyle | "";
			this.selectedStyle = val || undefined;
			this.updatePreview();
		});

		// Seção de Cores
		const colorSection = contentEl.createDiv({ cls: "fc-form-section" });
		if (this.focusSection === "color") {
			colorSection.addClass("fc-section-highlighted");
		}
		const colorHeader = colorSection.createDiv({ cls: "fc-section-header-row" });
		colorHeader.createDiv({ cls: "fc-section-label", text: "Cor personalizada" });

		const clearColorBtn = colorHeader.createEl("button", {
			cls: "fc-link-btn",
			text: "Usar cor padrão",
			type: "button",
		});
		clearColorBtn.addEventListener("click", () => {
			this.selectedColor = undefined;
			this.syncColorControls();
			this.updatePreview();
		});

		this.colorSwatchesContainer = colorSection.createDiv({ cls: "fc-color-swatches" });
		this.renderColorSwatches();

		const customColorRow = colorSection.createDiv({ cls: "fc-custom-color-row" });
		this.colorInputEl = customColorRow.createEl("input", {
			type: "color",
			cls: "fc-color-picker",
			value: this.selectedColor ?? this.plugin.settings.defaultFolderColor,
		});
		this.hexInputEl = customColorRow.createEl("input", {
			type: "text",
			cls: "fc-hex-input",
			placeholder: "#F7C844",
			value: this.selectedColor ?? "",
		});

		this.colorInputEl.addEventListener("input", () => {
			const hex = normalizeHexColor(this.colorInputEl!.value);
			if (hex) {
				this.selectedColor = hex;
				if (this.hexInputEl) {
					this.hexInputEl.value = hex;
				}
				this.renderColorSwatches();
				this.updatePreview();
			}
		});

		this.hexInputEl.addEventListener("change", () => {
			const raw = this.hexInputEl!.value.trim();
			if (!raw) {
				this.selectedColor = undefined;
				this.renderColorSwatches();
				this.updatePreview();
				return;
			}
			const hex = normalizeHexColor(raw);
			if (hex) {
				this.selectedColor = hex;
				this.hexInputEl!.value = hex;
				if (this.colorInputEl) {
					this.colorInputEl.value = hex;
				}
				this.renderColorSwatches();
				this.updatePreview();
			} else {
				new Notice("Cor hexadecimal inválida. Use o formato #RRGGBB.");
			}
		});

		// Seção de Biblioteca de Ícones
		const iconSection = contentEl.createDiv({ cls: "fc-form-section" });
		if (this.focusSection === "icon") {
			iconSection.addClass("fc-section-highlighted");
		}
		const iconHeader = iconSection.createDiv({ cls: "fc-section-header-row" });
		iconHeader.createDiv({ cls: "fc-section-label", text: "Ícone da pasta" });

		const clearIconBtn = iconHeader.createEl("button", {
			cls: "fc-link-btn",
			text: "Usar pasta padrão do estilo",
			type: "button",
		});
		clearIconBtn.addEventListener("click", () => {
			this.selectedIconId = undefined;
			this.renderIconGrid();
			this.updatePreview();
		});

		const filterRow = iconSection.createDiv({ cls: "fc-icon-filter-row" });
		const searchInput = filterRow.createEl("input", {
			type: "search",
			cls: "fc-search-input",
			placeholder: "Pesquisar ícone (ex.: projetos, azul, finanças, código)...",
		});
		searchInput.addEventListener("input", () => {
			this.searchQuery = searchInput.value;
			this.renderIconGrid();
		});

		const categoryTabs = iconSection.createDiv({ cls: "fc-category-pills" });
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

		for (const cat of categories) {
			if (cat === "custom" && this.plugin.iconLibrary.getCustomCount() === 0) {
				continue;
			}
			const pill = categoryTabs.createEl("button", {
				type: "button",
				cls: `fc-pill ${this.activeCategory === cat ? "is-active" : ""}`,
				text: cat === "all" ? "Todos" : ICON_CATEGORY_LABELS[cat],
			});
			pill.addEventListener("click", () => {
				this.activeCategory = cat;
				categoryTabs.querySelectorAll(".fc-pill").forEach((el) => el.removeClass("is-active"));
				pill.addClass("is-active");
				this.renderIconGrid();
			});
		}

		this.iconGridEl = iconSection.createDiv({ cls: "fc-icon-grid" });
		this.renderIconGrid();

		// Opção de aplicar em subpastas
		const subfolders = this.plugin.folderManager.collectSubfolderPaths(this.folder);
		if (subfolders.length > 0) {
			const subRow = contentEl.createDiv({ cls: "fc-checkbox-row" });
			const checkbox = subRow.createEl("input", {
				type: "checkbox",
				attr: { id: "fc-apply-subfolders" },
			});
			checkbox.checked = this.applyToSubfolders;
			checkbox.addEventListener("change", () => {
				this.applyToSubfolders = checkbox.checked;
			});
			subRow.createEl("label", {
				attr: { for: "fc-apply-subfolders" },
				text: `Aplicar também às ${subfolders.length} subpasta${subfolders.length === 1 ? "" : "s"} interna${subfolders.length === 1 ? "" : "s"}`,
			});
		}

		// Rodapé com ações
		const footerEl = contentEl.createDiv({ cls: "fc-modal-footer" });

		const resetBtn = footerEl.createEl("button", {
			type: "button",
			cls: "mod-warning",
			text: "Restaurar padrão",
		});
		resetBtn.addEventListener("click", async () => {
			if (this.applyToSubfolders) {
				const count = await this.plugin.folderManager.resetSubtree(this.folder);
				this.plugin.observer.refreshPaths([this.folder.path, ...subfolders]);
				new Notice(`Aparência padrão restaurada em ${count} pasta${count === 1 ? "" : "s"}.`);
			} else {
				await this.plugin.folderManager.resetFolderCustomization(this.folder.path);
				this.plugin.observer.refreshPaths([this.folder.path]);
				new Notice(`Aparência padrão restaurada para "${this.folder.name}".`);
			}
			this.close();
		});

		const rightActions = footerEl.createDiv({ cls: "fc-modal-footer-right" });
		const cancelBtn = rightActions.createEl("button", {
			type: "button",
			text: "Cancelar",
		});
		cancelBtn.addEventListener("click", () => this.close());

		const applyBtn = rightActions.createEl("button", {
			type: "button",
			cls: "mod-cta",
			text: "Aplicar",
		});
		applyBtn.addEventListener("click", async () => {
			await this.saveCustomization(subfolders);
		});

		this.updatePreview();

		if (this.focusSection === "icon") {
			searchInput.focus();
		}
	}

	private renderColorSwatches(): void {
		if (!this.colorSwatchesContainer) {
			return;
		}
		this.colorSwatchesContainer.empty();

		const allColors: Array<{ name: string; hex: string }> = [
			...COLOR_PALETTE_PRESETS.map((p) => ({ name: p.name, hex: p.hex })),
			...this.plugin.settings.customPaletteColors.map((hex) => ({
				name: `Personalizada (${hex})`,
				hex,
			})),
		];

		for (const swatch of allColors) {
			const btn = this.colorSwatchesContainer.createEl("button", {
				type: "button",
				cls: "fc-color-swatch",
				attr: { "aria-label": swatch.name, title: swatch.name },
			});
			btn.style.backgroundColor = swatch.hex;
			if (
				this.selectedColor &&
				normalizeHexColor(this.selectedColor) === normalizeHexColor(swatch.hex)
			) {
				btn.addClass("is-selected");
			}
			btn.addEventListener("click", () => {
				this.selectedColor = normalizeHexColor(swatch.hex) ?? undefined;
				this.syncColorControls();
				this.renderColorSwatches();
				this.updatePreview();
			});
		}
	}

	private syncColorControls(): void {
		if (this.hexInputEl) {
			this.hexInputEl.value = this.selectedColor ?? "";
		}
		if (this.colorInputEl) {
			this.colorInputEl.value =
				this.selectedColor ?? this.plugin.settings.defaultFolderColor;
		}
	}

	private renderIconGrid(): void {
		this.iconGridEl.empty();
		const icons = this.plugin.iconLibrary.searchIcons(this.searchQuery, this.activeCategory);

		if (icons.length === 0) {
			this.iconGridEl.createDiv({
				cls: "fc-empty-state",
				text: "Nenhum ícone encontrado para esta busca.",
			});
			return;
		}

		for (const icon of icons) {
			const card = this.iconGridEl.createEl("button", {
				type: "button",
				cls: `fc-icon-tile ${this.selectedIconId === icon.id ? "is-selected" : ""}`,
				attr: { title: icon.name, "aria-label": icon.name },
			});

			const previewSlot = card.createDiv({ cls: "fc-icon-tile-svg" });
			this.plugin.renderer.renderIconInto(previewSlot, icon.id, {
				color: icon.colorable ? this.selectedColor ?? icon.defaultColor : undefined,
				size: 22,
			});

			card.createSpan({ cls: "fc-icon-tile-label", text: icon.name });

			card.addEventListener("click", () => {
				this.selectedIconId = icon.id;
				// Se escolheu uma pasta colorida pronta, limpa cor forçada para preservar a paleta original
				if (icon.preserveOriginalColors && !icon.colorable) {
					this.selectedColor = undefined;
					this.syncColorControls();
					this.renderColorSwatches();
				}
				this.renderIconGrid();
				this.updatePreview();
			});
		}
	}

	private updatePreview(): void {
		const effectiveStyle = this.selectedStyle ?? this.plugin.settings.visualStyle;
		const effectiveIconId =
			this.selectedIconId ??
			this.plugin.iconLibrary.getDefaultFolderIconIdForStyle(effectiveStyle);

		const effectiveColor =
			this.selectedColor && isValidHexColor(this.selectedColor)
				? this.selectedColor
				: effectiveStyle === "monochrome"
					? undefined
					: this.plugin.settings.defaultFolderColor;

		this.plugin.renderer.renderIconInto(this.previewClosedEl, effectiveIconId, {
			isOpen: false,
			color: effectiveColor,
			size: Math.max(20, this.plugin.settings.iconSize),
		});

		this.plugin.renderer.renderIconInto(this.previewOpenEl, effectiveIconId, {
			isOpen: this.plugin.settings.enableOpenCloseState,
			color: effectiveColor,
			size: Math.max(20, this.plugin.settings.iconSize),
		});
	}

	private async saveCustomization(subfolders: string[]): Promise<void> {
		const payload = {
			iconId: this.selectedIconId,
			color: this.selectedColor,
			style: this.selectedStyle,
		};

		await this.plugin.folderManager.setFolderCustomization(this.folder.path, payload);

		const pathsToRefresh = [this.folder.path];
		if (this.applyToSubfolders && subfolders.length > 0) {
			await this.plugin.folderManager.applyToSubfolders(this.folder, payload);
			pathsToRefresh.push(...subfolders);
		}

		this.plugin.observer.refreshPaths(pathsToRefresh);
		new Notice(
			this.applyToSubfolders && subfolders.length > 0
				? `Personalização salva para "${this.folder.name}" e ${subfolders.length} subpasta${subfolders.length === 1 ? "" : "s"}.`
				: `Personalização salva para "${this.folder.name}".`
		);
		this.close();
	}

	onClose(): void {
		this.contentEl.empty();
	}
}
