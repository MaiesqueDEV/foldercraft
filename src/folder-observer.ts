import { App } from "obsidian";
import { FolderIconRenderer } from "./folder-icons";
import { FolderManager } from "./folder-manager";
import { FolderCraftSettings } from "./types";
import { normalizeFolderPath } from "./utils/path-utils";

const FOLDER_ITEM_SELECTOR = ".nav-folder";
const FOLDER_TITLE_SELECTOR = ".nav-folder-title";
const FOLDER_TITLE_CONTENT_SELECTOR = ".nav-folder-title-content";
const ICON_WRAPPER_CLASS = "fc-folder-icon";

/**
 * Observa com eficiência o DOM das visualizações do Explorador de Arquivos (`file-explorer`).
 * - Evita observadores duplicados.
 * - Atualiza apenas os nós afetados em lote via requestAnimationFrame (incremental).
 * - Preserva 100% os eventos originais, drag-and-drop, seleção e acessibilidade do Obsidian.
 * - Limpa completamente o DOM e os observadores ao desativar ou descarregar o plugin.
 */
export class FolderExplorerObserver {
	private observers = new Map<HTMLElement, MutationObserver>();
	private pendingTitles = new Set<HTMLElement>();
	private rafId: number | null = null;
	private isDestroyed = false;

	constructor(
		private app: App,
		private folderManager: FolderManager,
		private renderer: FolderIconRenderer,
		private getSettings: () => FolderCraftSettings
	) {}

	/**
	 * Sincroniza as visualizações ativas do Explorador de Arquivos e aplica estilos globais.
	 */
	syncFileExplorers(): void {
		if (this.isDestroyed) {
			return;
		}

		const settings = this.getSettings();
		this.applyGlobalCssVariables(settings);

		if (!settings.enabled) {
			this.disconnectAllObservers();
			this.removeAllInjectedIcons();
			return;
		}

		const activeContainers = new Set<HTMLElement>();
		const leaves = this.app.workspace.getLeavesOfType("file-explorer");

		for (const leaf of leaves) {
			const container = leaf?.view?.containerEl;
			if (!container || !container.isConnected) {
				continue;
			}
			activeContainers.add(container);
			this.attachObserver(container);
			this.processContainer(container);
		}

		// Remove observadores de folhas que foram fechadas ou desconectadas
		for (const [container, observer] of this.observers.entries()) {
			if (!activeContainers.has(container) || !container.isConnected) {
				observer.disconnect();
				this.observers.delete(container);
			}
		}
	}

	/**
	 * Reprocessa todos os ícones visíveis (ex.: após alteração de configurações globais ou regras).
	 */
	refreshAll(): void {
		const settings = this.getSettings();
		this.applyGlobalCssVariables(settings);

		if (!settings.enabled) {
			this.disconnectAllObservers();
			this.removeAllInjectedIcons();
			return;
		}

		this.syncFileExplorers();
	}

	/**
	 * Atualiza incrementalmente apenas as pastas cujo caminho foi alterado.
	 */
	refreshPaths(paths: string[]): void {
		const settings = this.getSettings();
		if (!settings.enabled || paths.length === 0) {
			return;
		}

		const normalizedSet = new Set(paths.map((p) => normalizeFolderPath(p)).filter(Boolean));
		if (normalizedSet.size === 0) {
			return;
		}

		for (const container of this.observers.keys()) {
			if (!container.isConnected) {
				continue;
			}
			const titles = container.querySelectorAll<HTMLElement>(FOLDER_TITLE_SELECTOR);
			for (let i = 0; i < titles.length; i++) {
				const titleEl = titles[i];
				const path = normalizeFolderPath(titleEl.getAttribute("data-path") ?? "");
				if (normalizedSet.has(path)) {
					this.enqueueTitle(titleEl);
				}
			}
		}
	}

	/**
	 * Processa um contêiner específico (usado também diretamente em testes).
	 */
	processContainer(container: HTMLElement): number {
		const settings = this.getSettings();
		if (!settings.enabled) {
			return 0;
		}

		const titles = container.querySelectorAll<HTMLElement>(FOLDER_TITLE_SELECTOR);
		let updated = 0;
		for (let i = 0; i < titles.length; i++) {
			if (this.decorateFolderTitle(titles[i])) {
				updated++;
			}
		}
		return updated;
	}

	/**
	 * Observa diretamente um contêiner do Explorador de Arquivos.
	 */
	attachObserver(container: HTMLElement): void {
		if (this.observers.has(container)) {
			return;
		}

		const observer = new MutationObserver((mutations) => {
			if (this.isDestroyed || !this.getSettings().enabled) {
				return;
			}

			for (const mutation of mutations) {
				if (mutation.type === "attributes") {
					const target = mutation.target as HTMLElement | null;
					if (!target || target.classList?.contains(ICON_WRAPPER_CLASS)) {
						continue;
					}

					if (target.classList?.contains("nav-folder")) {
						const titleEl = target.querySelector<HTMLElement>(
							`:scope > ${FOLDER_TITLE_SELECTOR}`
						);
						if (titleEl) {
							this.enqueueTitle(titleEl);
						}
					} else if (target.classList?.contains("nav-folder-title")) {
						this.enqueueTitle(target);
					}
				} else if (mutation.type === "childList") {
					const target = mutation.target as HTMLElement | null;
					if (target && target.closest(`.${ICON_WRAPPER_CLASS}`)) {
						continue;
					}

					for (let i = 0; i < mutation.addedNodes.length; i++) {
						const node = mutation.addedNodes[i];
						if (node.nodeType !== 1) {
							continue;
						}
						const el = node as HTMLElement;
						if (el.classList.contains(ICON_WRAPPER_CLASS)) {
							continue;
						}

						if (el.matches(FOLDER_TITLE_SELECTOR)) {
							this.enqueueTitle(el);
						} else {
							const nestedTitles = el.querySelectorAll<HTMLElement>(
								FOLDER_TITLE_SELECTOR
							);
							for (let j = 0; j < nestedTitles.length; j++) {
								this.enqueueTitle(nestedTitles[j]);
							}
						}
					}
				}
			}
		});

		observer.observe(container, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: ["class", "data-path"],
		});

		this.observers.set(container, observer);
	}

	/**
	 * Decora um único elemento `.nav-folder-title` de forma segura e idempotente.
	 */
	decorateFolderTitle(titleEl: HTMLElement): boolean {
		if (!titleEl || !titleEl.isConnected) {
			return false;
		}

		const settings = this.getSettings();
		if (!settings.enabled) {
			return false;
		}

		const rawPath = titleEl.getAttribute("data-path");
		if (rawPath === null) {
			return false;
		}

		const normalizedPath = normalizeFolderPath(rawPath);
		// Ignora o contêiner raiz invisível do cofre (`data-path=""` ou `"/"`)
		if (!normalizedPath) {
			return false;
		}

		const folderNode = titleEl.closest<HTMLElement>(FOLDER_ITEM_SELECTOR);
		const isOpen = folderNode ? !folderNode.classList.contains("is-collapsed") : false;
		const appearance = this.folderManager.resolveAppearance(normalizedPath);

		const existingIcon = titleEl.querySelector<HTMLElement>(
			`:scope > .${ICON_WRAPPER_CLASS}`
		);
		if (existingIcon) {
			return this.renderer.updateFolderIconElement(
				existingIcon,
				appearance,
				isOpen,
				settings
			);
		}

		const iconWrapper = this.renderer.createFolderIconElement(
			appearance,
			isOpen,
			settings
		);

		const titleContent = titleEl.querySelector<HTMLElement>(
			`:scope > ${FOLDER_TITLE_CONTENT_SELECTOR}`
		);
		if (titleContent) {
			titleEl.insertBefore(iconWrapper, titleContent);
		} else {
			titleEl.prepend(iconWrapper);
		}

		titleEl.classList.add("fc-has-folder-icon");
		return true;
	}

	private enqueueTitle(titleEl: HTMLElement): void {
		this.pendingTitles.add(titleEl);
		if (this.rafId !== null) {
			return;
		}

		const schedule =
			typeof window !== "undefined" && typeof window.requestAnimationFrame === "function"
				? window.requestAnimationFrame.bind(window)
				: (cb: FrameRequestCallback) => window.setTimeout(() => cb(Date.now()), 16);

		this.rafId = schedule(() => {
			this.rafId = null;
			this.flushPending();
		});
	}

	flushPending(): void {
		if (this.pendingTitles.size === 0) {
			return;
		}
		const batch = Array.from(this.pendingTitles);
		this.pendingTitles.clear();

		for (const titleEl of batch) {
			this.decorateFolderTitle(titleEl);
		}
	}

	applyGlobalCssVariables(settings: FolderCraftSettings): void {
		if (typeof document === "undefined" || !document.body) {
			return;
		}
		document.body.classList.toggle("fc-enabled", settings.enabled);
		document.body.classList.toggle(
			"fc-animations",
			settings.enabled && settings.enableSubtleAnimations
		);
		document.body.style.setProperty("--fc-icon-size", `${settings.iconSize}px`);
		document.body.style.setProperty("--fc-icon-spacing", `${settings.iconSpacing}px`);
	}

	removeAllInjectedIcons(): void {
		if (typeof document === "undefined") {
			return;
		}
		const injected = document.querySelectorAll(`.${ICON_WRAPPER_CLASS}`);
		for (let i = 0; i < injected.length; i++) {
			injected[i].remove();
		}
		const marked = document.querySelectorAll(".fc-has-folder-icon");
		for (let i = 0; i < marked.length; i++) {
			marked[i].classList.remove("fc-has-folder-icon");
		}
	}

	disconnectAllObservers(): void {
		for (const observer of this.observers.values()) {
			observer.disconnect();
		}
		this.observers.clear();
		this.pendingTitles.clear();
		if (this.rafId !== null && typeof window !== "undefined") {
			if (typeof window.cancelAnimationFrame === "function") {
				window.cancelAnimationFrame(this.rafId);
			} else {
				window.clearTimeout(this.rafId);
			}
			this.rafId = null;
		}
	}

	getActiveObserverCount(): number {
		return this.observers.size;
	}

	getInjectedIconCount(): number {
		if (typeof document === "undefined") {
			return 0;
		}
		return document.querySelectorAll(`.${ICON_WRAPPER_CLASS}`).length;
	}

	destroy(): void {
		this.isDestroyed = true;
		this.disconnectAllObservers();
		this.removeAllInjectedIcons();
		if (typeof document !== "undefined" && document.body) {
			document.body.classList.remove("fc-enabled", "fc-animations");
			document.body.style.removeProperty("--fc-icon-size");
			document.body.style.removeProperty("--fc-icon-spacing");
		}
	}
}
