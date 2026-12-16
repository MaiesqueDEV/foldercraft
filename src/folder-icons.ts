import { IconLibrary } from "./icon-library";
import { FolderCraftSettings, IconDefinition, ResolvedFolderAppearance } from "./types";
import { deriveFolderShades, normalizeHexColor } from "./utils/color-utils";
import { parseSvgToElement } from "./utils/svg-sanitizer";

/**
 * Responsável por renderizar de forma segura e performática os ícones SVG do FolderCraft.
 * Mantém cache de templates SVG parseados para evitar re-parsing em cofres grandes.
 */
export class FolderIconRenderer {
	private svgTemplateCache = new Map<string, SVGSVGElement>();

	constructor(private library: IconLibrary) {}

	clearCache(): void {
		this.svgTemplateCache.clear();
	}

	/**
	 * Retorna um clone pronto para o DOM do ícone solicitado.
	 */
	private cloneSvgFromString(cacheKey: string, svgString: string): SVGSVGElement | null {
		let template = this.svgTemplateCache.get(cacheKey);
		if (!template) {
			const parsed = parseSvgToElement(svgString);
			if (!parsed) {
				return null;
			}
			parsed.classList.add("fc-folder-svg");
			parsed.setAttribute("aria-hidden", "true");
			parsed.setAttribute("focusable", "false");
			this.svgTemplateCache.set(cacheKey, parsed);
			template = parsed;
		}
		return template.cloneNode(true) as SVGSVGElement;
	}

	/**
	 * Renderiza um ícone por ID diretamente dentro de um contêiner (usado em prévias e configurações).
	 */
	renderIconInto(
		container: HTMLElement,
		iconId: string,
		options: {
			isOpen?: boolean;
			color?: string;
			size?: number;
		} = {}
	): void {
		container.empty();
		const icon = this.library.getIconById(iconId) ?? this.library.getIconById("folder-win11");
		if (!icon) {
			return;
		}

		const useOpen = Boolean(options.isOpen && icon.openSvg);
		const svgRaw = useOpen && icon.openSvg ? icon.openSvg : icon.svg;
		const cacheKey = `${icon.id}:${useOpen ? "open" : "closed"}`;
		const svgEl = this.cloneSvgFromString(cacheKey, svgRaw);
		if (!svgEl) {
			return;
		}

		this.applyColorStyles(container, icon, options.color);
		if (options.size) {
			container.style.setProperty("--fc-icon-size", `${options.size}px`);
		}
		container.appendChild(svgEl);
	}

	/**
	 * Gera o elemento wrapper completo (.fc-folder-icon) para uma pasta no Explorador de Arquivos.
	 */
	createFolderIconElement(
		appearance: ResolvedFolderAppearance,
		isOpen: boolean,
		settings: FolderCraftSettings
	): HTMLElement {
		const wrapper = document.createElement("span");
		wrapper.className = "fc-folder-icon";
		wrapper.setAttribute("aria-hidden", "true");

		this.updateFolderIconElement(wrapper, appearance, isOpen, settings);
		return wrapper;
	}

	/**
	 * Atualiza incrementalmente um wrapper existente somente se o estado visual mudou.
	 */
	updateFolderIconElement(
		wrapper: HTMLElement,
		appearance: ResolvedFolderAppearance,
		isOpen: boolean,
		settings: FolderCraftSettings
	): boolean {
		const effectiveOpen = settings.enableOpenCloseState && isOpen;
		const icon = this.resolveIconDefinition(appearance);
		const useOpenVariant = Boolean(effectiveOpen && icon.openSvg);
		const effectiveColor = this.resolveEffectiveColor(icon, appearance, settings);

		const signature = `${icon.id}|${useOpenVariant ? "1" : "0"}|${effectiveColor ?? ""}|${appearance.style}`;
		if (wrapper.dataset.fcSignature === signature) {
			return false;
		}

		wrapper.dataset.fcSignature = signature;
		wrapper.dataset.fcIconId = icon.id;
		wrapper.dataset.fcState = effectiveOpen ? "open" : "closed";
		wrapper.dataset.fcStyle = appearance.style;

		while (wrapper.firstChild) {
			wrapper.removeChild(wrapper.firstChild);
		}

		const svgRaw = useOpenVariant && icon.openSvg ? icon.openSvg : icon.svg;
		const cacheKey = `${icon.id}:${useOpenVariant ? "open" : "closed"}`;
		const svgEl = this.cloneSvgFromString(cacheKey, svgRaw);

		this.applyColorStyles(wrapper, icon, effectiveColor);

		if (svgEl) {
			wrapper.appendChild(svgEl);
		}
		return true;
	}

	private resolveIconDefinition(appearance: ResolvedFolderAppearance): IconDefinition {
		const direct = this.library.getIconById(appearance.iconId);
		if (direct) {
			return direct;
		}
		const fallbackId = this.library.getDefaultFolderIconIdForStyle(appearance.style);
		return (
			this.library.getIconById(fallbackId) ??
			this.library.getIconById("folder-win11")!
		);
	}

	private resolveEffectiveColor(
		icon: IconDefinition,
		appearance: ResolvedFolderAppearance,
		settings: FolderCraftSettings
	): string | undefined {
		// Se o ícone preserva cores originais (ex.: Pasta Azul pronta), respeita cor original
		// salvo se o usuário sobrescreveu com um ícone colorível.
		if (icon.preserveOriginalColors && !icon.colorable) {
			return undefined;
		}

		if (appearance.color) {
			return normalizeHexColor(appearance.color) ?? undefined;
		}

		if (appearance.style === "monochrome") {
			return undefined;
		}

		if (icon.category === "folders") {
			return normalizeHexColor(settings.defaultFolderColor) ?? undefined;
		}

		if (settings.enableAutoColors && icon.defaultColor) {
			return normalizeHexColor(icon.defaultColor) ?? undefined;
		}

		return undefined;
	}

	private applyColorStyles(
		el: HTMLElement,
		icon: IconDefinition,
		colorHex?: string
	): void {
		el.style.removeProperty("color");
		el.style.removeProperty("--fc-folder-front");
		el.style.removeProperty("--fc-folder-back");
		el.style.removeProperty("--fc-folder-shadow");

		const normalized = colorHex ? normalizeHexColor(colorHex) : null;
		if (!normalized || (!icon.colorable && icon.preserveOriginalColors)) {
			return;
		}

		const shades = deriveFolderShades(normalized);
		el.style.color = shades.front;
		el.style.setProperty("--fc-folder-front", shades.front);
		el.style.setProperty("--fc-folder-back", shades.back);
		el.style.setProperty("--fc-folder-shadow", shades.shadow);
	}
}
