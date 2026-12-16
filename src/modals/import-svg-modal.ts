import { Modal, Notice } from "obsidian";
import type FolderCraftPlugin from "../main";
import { CustomSvgIcon } from "../types";
import { parseSvgToElement, sanitizeSvg } from "../utils/svg-sanitizer";

/**
 * Modal para importação segura de ícones SVG personalizados.
 * Sanitiza rigorosamente o código vetorial contra scripts e recursos externos.
 */
export class ImportSvgModal extends Modal {
	private iconName = "";
	private closedSvgRaw = "";
	private openSvgRaw = "";
	private colorable = true;

	private previewBoxEl!: HTMLElement;
	private statusEl!: HTMLElement;

	constructor(
		plugin: FolderCraftPlugin,
		private onImported: (icon: CustomSvgIcon) => Promise<void>
	) {
		super(plugin.app);
	}

	onOpen(): void {
		const { contentEl } = this;
		contentEl.empty();
		this.modalEl.addClass("fc-modal", "fc-import-svg-modal");

		contentEl.createEl("h2", { text: "Importar ícone SVG personalizado" });
		contentEl.createDiv({
			cls: "fc-modal-subtitle",
			text: "Todos os arquivos SVG passam por validação e sanitização de segurança antes de serem salvos.",
		});

		// Nome do ícone
		const nameField = contentEl.createDiv({ cls: "fc-form-field" });
		nameField.createEl("label", { text: "Nome do ícone" });
		const nameInput = nameField.createEl("input", {
			type: "text",
			placeholder: "Ex.: Meu Projeto Especial",
		});
		nameInput.addEventListener("input", () => {
			this.iconName = nameInput.value;
		});

		// Upload de arquivo .svg
		const fileField = contentEl.createDiv({ cls: "fc-form-field" });
		fileField.createEl("label", { text: "Carregar arquivo .svg (opcional)" });
		const fileInput = fileField.createEl("input", {
			type: "file",
			attr: { accept: ".svg,image/svg+xml" },
		});

		// Textarea SVG fechado
		const svgField = contentEl.createDiv({ cls: "fc-form-field" });
		svgField.createEl("label", { text: "Código SVG (estado fechado / padrão)" });
		const svgTextarea = svgField.createEl("textarea", {
			cls: "fc-code-textarea",
			attr: {
				rows: "5",
				placeholder: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">...</svg>',
			},
		});

		fileInput.addEventListener("change", async () => {
			const file = fileInput.files?.[0];
			if (!file) {
				return;
			}
			const text = await file.text();
			this.closedSvgRaw = text;
			svgTextarea.value = text;
			if (!this.iconName) {
				const baseName = file.name.replace(/\.svg$/i, "");
				this.iconName = baseName;
				nameInput.value = baseName;
			}
			this.updatePreview();
		});

		svgTextarea.addEventListener("input", () => {
			this.closedSvgRaw = svgTextarea.value;
			this.updatePreview();
		});

		// Textarea SVG aberto opcional
		const openField = contentEl.createDiv({ cls: "fc-form-field" });
		openField.createEl("label", { text: "Código SVG aberto (opcional)" });
		const openTextarea = openField.createEl("textarea", {
			cls: "fc-code-textarea",
			attr: {
				rows: "3",
				placeholder: "Opcional: versão exibida quando a pasta estiver expandida",
			},
		});
		openTextarea.addEventListener("input", () => {
			this.openSvgRaw = openTextarea.value;
		});

		// Checkbox colorível
		const colorCheckRow = contentEl.createDiv({ cls: "fc-checkbox-row" });
		const colorCheck = colorCheckRow.createEl("input", {
			type: "checkbox",
			attr: { id: "fc-custom-colorable" },
		});
		colorCheck.checked = this.colorable;
		colorCheck.addEventListener("change", () => {
			this.colorable = colorCheck.checked;
		});
		colorCheckRow.createEl("label", {
			attr: { for: "fc-custom-colorable" },
			text: "Permitir recolorização (recomendado para ícones com currentColor)",
		});

		// Pré-visualização e status de validação
		const previewCard = contentEl.createDiv({ cls: "fc-preview-card fc-svg-import-preview" });
		this.previewBoxEl = previewCard.createDiv({ cls: "fc-import-preview-slot" });
		this.statusEl = previewCard.createDiv({
			cls: "fc-import-status",
			text: "Cole ou selecione um arquivo SVG para visualizar.",
		});

		// Ações
		const footer = contentEl.createDiv({ cls: "fc-modal-footer" });
		footer.createDiv();
		const actions = footer.createDiv({ cls: "fc-modal-footer-right" });
		const cancelBtn = actions.createEl("button", { type: "button", text: "Cancelar" });
		cancelBtn.addEventListener("click", () => this.close());

		const importBtn = actions.createEl("button", {
			type: "button",
			cls: "mod-cta",
			text: "Importar ícone",
		});
		importBtn.addEventListener("click", async () => {
			const cleanName = this.iconName.trim();
			if (!cleanName) {
				new Notice("Informe um nome para o ícone.");
				return;
			}
			const closedResult = sanitizeSvg(this.closedSvgRaw);
			if (!closedResult.ok || !closedResult.sanitizedSvg) {
				new Notice(closedResult.error ?? "SVG inválido.");
				return;
			}

			let sanitizedOpen: string | undefined;
			if (this.openSvgRaw.trim()) {
				const openResult = sanitizeSvg(this.openSvgRaw);
				if (!openResult.ok || !openResult.sanitizedSvg) {
					new Notice(`SVG aberto inválido: ${openResult.error}`);
					return;
				}
				sanitizedOpen = openResult.sanitizedSvg;
			}

			const newIcon: CustomSvgIcon = {
				id: `custom-${Date.now()}`,
				name: cleanName,
				svg: closedResult.sanitizedSvg,
				openSvg: sanitizedOpen,
				colorable: this.colorable,
				createdAt: Date.now(),
			};

			await this.onImported(newIcon);
			new Notice(`Ícone "${cleanName}" importado com sucesso.`);
			this.close();
		});
	}

	private updatePreview(): void {
		this.previewBoxEl.empty();
		if (!this.closedSvgRaw.trim()) {
			this.statusEl.setText("Cole ou selecione um arquivo SVG para visualizar.");
			this.statusEl.removeClass("is-error", "is-ok");
			return;
		}

		const result = sanitizeSvg(this.closedSvgRaw);
		if (!result.ok || !result.sanitizedSvg) {
			this.statusEl.setText(result.error ?? "SVG inválido.");
			this.statusEl.addClass("is-error");
			this.statusEl.removeClass("is-ok");
			return;
		}

		const el = parseSvgToElement(result.sanitizedSvg);
		if (el) {
			el.classList.add("fc-folder-svg");
			this.previewBoxEl.appendChild(el);
		}
		this.statusEl.setText("SVG validado e sanitizado com segurança.");
		this.statusEl.addClass("is-ok");
		this.statusEl.removeClass("is-error");
	}

	onClose(): void {
		this.contentEl.empty();
	}
}
