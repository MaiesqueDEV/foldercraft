import { Modal, Notice } from "obsidian";
import { RULE_MATCH_TYPE_LABELS } from "../folder-rules";
import type FolderCraftPlugin from "../main";
import { COLOR_PALETTE_PRESETS } from "../settings";
import { AutoFolderRule, RuleMatchType } from "../types";
import { normalizeHexColor } from "../utils/color-utils";

export class RuleEditorModal extends Modal {
	private draft: AutoFolderRule;
	private isEditing: boolean;
	private previewIconEl!: HTMLElement;
	private testResultEl!: HTMLElement;
	private iconGridEl!: HTMLElement;
	private searchQuery = "";

	constructor(
		private plugin: FolderCraftPlugin,
		existingRule: AutoFolderRule | null,
		private onSave: (rule: AutoFolderRule) => Promise<void>
	) {
		super(plugin.app);
		this.isEditing = existingRule !== null;
		this.draft = existingRule
			? { ...existingRule }
			: {
					id: `rule-${Date.now()}`,
					name: "",
					pattern: "",
					matchType: "contains",
					caseSensitive: false,
					iconId: "cat-documents",
					color: "#4C8BF5",
					priority: 50,
					enabled: true,
				};
	}

	onOpen(): void {
		const { contentEl } = this;
		contentEl.empty();
		this.modalEl.addClass("fc-modal", "fc-rule-modal");

		contentEl.createEl("h2", {
			text: this.isEditing ? "Editar regra automática" : "Nova regra automática",
		});

		// Pré-visualização rápida
		const previewRow = contentEl.createDiv({ cls: "fc-rule-preview-bar" });
		this.previewIconEl = previewRow.createSpan({ cls: "fc-preview-icon-slot" });
		const previewText = previewRow.createSpan({
			text: this.draft.name || "Prévia do ícone da regra",
		});

		// Nome da regra
		const nameRow = contentEl.createDiv({ cls: "fc-form-field" });
		nameRow.createEl("label", { text: "Nome da regra" });
		const nameInput = nameRow.createEl("input", {
			type: "text",
			placeholder: "Ex.: Projetos de Código",
			value: this.draft.name,
		});
		nameInput.addEventListener("input", () => {
			this.draft.name = nameInput.value;
			previewText.setText(this.draft.name || "Prévia do ícone da regra");
		});

		// Tipo de correspondência e padrão
		const matchGrid = contentEl.createDiv({ cls: "fc-form-grid-2" });

		const typeCol = matchGrid.createDiv({ cls: "fc-form-field" });
		typeCol.createEl("label", { text: "Tipo de correspondência" });
		const typeSelect = typeCol.createEl("select", { cls: "dropdown" });
		(Object.keys(RULE_MATCH_TYPE_LABELS) as RuleMatchType[]).forEach((key) => {
			const opt = typeSelect.createEl("option", {
				value: key,
				text: RULE_MATCH_TYPE_LABELS[key],
			});
			if (this.draft.matchType === key) {
				opt.selected = true;
			}
		});

		const priorityCol = matchGrid.createDiv({ cls: "fc-form-field" });
		priorityCol.createEl("label", { text: "Prioridade (maior = vence)" });
		const priorityInput = priorityCol.createEl("input", {
			type: "number",
			value: String(this.draft.priority),
			attr: { min: "1", max: "999" },
		});
		priorityInput.addEventListener("input", () => {
			const parsed = parseInt(priorityInput.value, 10);
			this.draft.priority = Number.isFinite(parsed) ? parsed : 50;
		});

		const patternRow = contentEl.createDiv({ cls: "fc-form-field" });
		patternRow.createEl("label", { text: "Padrão do nome da pasta" });
		const patternInput = patternRow.createEl("input", {
			type: "text",
			placeholder: "Ex.: projetos|projects (em Regex) ou Finanças",
			value: this.draft.pattern,
		});

		// Checkbox case sensitive
		const caseRow = contentEl.createDiv({ cls: "fc-checkbox-row" });
		const caseCheck = caseRow.createEl("input", {
			type: "checkbox",
			attr: { id: "fc-rule-case" },
		});
		caseCheck.checked = this.draft.caseSensitive;
		caseRow.createEl("label", {
			attr: { for: "fc-rule-case" },
			text: "Diferenciar maiúsculas de minúsculas",
		});

		// Teste ao vivo do padrão
		const testRow = contentEl.createDiv({ cls: "fc-form-field fc-rule-tester" });
		testRow.createEl("label", { text: "Testar com nome de pasta" });
		const testInput = testRow.createEl("input", {
			type: "text",
			placeholder: "Digite um nome de pasta para testar...",
		});
		this.testResultEl = testRow.createDiv({ cls: "fc-test-result" });

		const runTest = () => {
			const sample = testInput.value.trim();
			if (!sample) {
				this.testResultEl.setText("");
				return;
			}
			const matched = this.plugin.ruleEngine.doesRuleMatch(sample, this.draft);
			this.testResultEl.setText(
				matched ? `Corresponde à pasta "${sample}".` : `Não corresponde à pasta "${sample}".`
			);
			this.testResultEl.toggleClass("is-match", matched);
			this.testResultEl.toggleClass("is-miss", !matched);
		};

		patternInput.addEventListener("input", () => {
			this.draft.pattern = patternInput.value;
			runTest();
		});
		typeSelect.addEventListener("change", () => {
			this.draft.matchType = typeSelect.value as RuleMatchType;
			runTest();
		});
		caseCheck.addEventListener("change", () => {
			this.draft.caseSensitive = caseCheck.checked;
			runTest();
		});
		testInput.addEventListener("input", runTest);

		// Cor da regra
		const colorRow = contentEl.createDiv({ cls: "fc-form-field" });
		colorRow.createEl("label", { text: "Cor automática (opcional)" });
		const colorControls = colorRow.createDiv({ cls: "fc-custom-color-row" });
		const colorPicker = colorControls.createEl("input", {
			type: "color",
			cls: "fc-color-picker",
			value: this.draft.color ?? "#4C8BF5",
		});
		const colorHex = colorControls.createEl("input", {
			type: "text",
			cls: "fc-hex-input",
			placeholder: "Sem cor fixa",
			value: this.draft.color ?? "",
		});
		const clearBtn = colorControls.createEl("button", {
			type: "button",
			text: "Limpar",
		});

		const swatches = colorRow.createDiv({ cls: "fc-color-swatches fc-compact-swatches" });
		for (const preset of COLOR_PALETTE_PRESETS) {
			const s = swatches.createEl("button", {
				type: "button",
				cls: "fc-color-swatch",
				attr: { title: preset.name },
			});
			s.style.backgroundColor = preset.hex;
			s.addEventListener("click", () => {
				this.draft.color = preset.hex;
				colorPicker.value = preset.hex;
				colorHex.value = preset.hex;
				this.updatePreview();
			});
		}

		colorPicker.addEventListener("input", () => {
			const hex = normalizeHexColor(colorPicker.value);
			if (hex) {
				this.draft.color = hex;
				colorHex.value = hex;
				this.updatePreview();
			}
		});
		colorHex.addEventListener("change", () => {
			const raw = colorHex.value.trim();
			if (!raw) {
				this.draft.color = undefined;
				this.updatePreview();
				return;
			}
			const hex = normalizeHexColor(raw);
			if (hex) {
				this.draft.color = hex;
				colorPicker.value = hex;
				this.updatePreview();
			}
		});
		clearBtn.addEventListener("click", () => {
			this.draft.color = undefined;
			colorHex.value = "";
			this.updatePreview();
		});

		// Seleção de ícone
		const iconSection = contentEl.createDiv({ cls: "fc-form-field" });
		iconSection.createEl("label", { text: "Ícone da regra" });
		const searchInput = iconSection.createEl("input", {
			type: "search",
			cls: "fc-search-input",
			placeholder: "Buscar ícone...",
		});
		searchInput.addEventListener("input", () => {
			this.searchQuery = searchInput.value;
			this.renderIcons();
		});

		this.iconGridEl = iconSection.createDiv({ cls: "fc-icon-grid fc-icon-grid-compact" });
		this.renderIcons();

		// Rodapé
		const footer = contentEl.createDiv({ cls: "fc-modal-footer" });
		footer.createDiv();
		const actions = footer.createDiv({ cls: "fc-modal-footer-right" });

		const cancelBtn = actions.createEl("button", { type: "button", text: "Cancelar" });
		cancelBtn.addEventListener("click", () => this.close());

		const saveBtn = actions.createEl("button", {
			type: "button",
			cls: "mod-cta",
			text: "Salvar regra",
		});
		saveBtn.addEventListener("click", async () => {
			const validation = this.plugin.ruleEngine.validateRule(this.draft);
			if (!validation.valid) {
				new Notice(validation.error ?? "Regra inválida.");
				return;
			}
			await this.onSave({
				...this.draft,
				name: this.draft.name.trim(),
				pattern: this.draft.pattern.trim(),
			});
			this.close();
		});

		this.updatePreview();
	}

	private renderIcons(): void {
		this.iconGridEl.empty();
		const icons = this.plugin.iconLibrary.searchIcons(this.searchQuery, "all");
		for (const icon of icons) {
			const tile = this.iconGridEl.createEl("button", {
				type: "button",
				cls: `fc-icon-tile ${this.draft.iconId === icon.id ? "is-selected" : ""}`,
				attr: { title: icon.name },
			});
			const slot = tile.createDiv({ cls: "fc-icon-tile-svg" });
			this.plugin.renderer.renderIconInto(slot, icon.id, {
				color: icon.colorable ? this.draft.color ?? icon.defaultColor : undefined,
				size: 20,
			});
			tile.createSpan({ cls: "fc-icon-tile-label", text: icon.name });
			tile.addEventListener("click", () => {
				this.draft.iconId = icon.id;
				this.renderIcons();
				this.updatePreview();
			});
		}
	}

	private updatePreview(): void {
		this.plugin.renderer.renderIconInto(this.previewIconEl, this.draft.iconId, {
			color: this.draft.color,
			size: 22,
		});
	}

	onClose(): void {
		this.contentEl.empty();
	}
}
