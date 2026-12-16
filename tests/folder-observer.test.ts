import { afterEach, describe, expect, it } from "vitest";
import { FolderIconRenderer } from "../src/folder-icons";
import { FolderManager } from "../src/folder-manager";
import { FolderExplorerObserver } from "../src/folder-observer";
import { FolderRuleEngine } from "../src/folder-rules";
import { IconLibrary } from "../src/icon-library";
import { createDefaultSettings } from "../src/settings";
import { FolderCraftStorage } from "../src/storage";

function createFolderDomNode(path: string, collapsed = true): HTMLElement {
	const folderEl = document.createElement("div");
	folderEl.className = collapsed ? "nav-folder tree-item is-collapsed" : "nav-folder tree-item";
	folderEl.setAttribute("data-path", path);

	const titleEl = document.createElement("div");
	titleEl.className = "nav-folder-title tree-item-self";
	titleEl.setAttribute("data-path", path);

	const collapseEl = document.createElement("div");
	collapseEl.className = "nav-folder-collapse-indicator collapse-icon";
	titleEl.appendChild(collapseEl);

	const contentEl = document.createElement("div");
	contentEl.className = "nav-folder-title-content";
	contentEl.textContent = path.split("/").pop() ?? path;
	titleEl.appendChild(contentEl);

	folderEl.appendChild(titleEl);
	return folderEl;
}

describe("FolderExplorerObserver (DOM, estados aberto/fechado e desempenho)", () => {
	afterEach(() => {
		document.body.innerHTML = "";
		document.body.className = "";
	});

	function createObserverSetup() {
		const container = document.createElement("div");
		container.className = "nav-files-container";
		document.body.appendChild(container);

		const settings = createDefaultSettings();
		const library = new IconLibrary();
		const ruleEngine = new FolderRuleEngine();
		const renderer = new FolderIconRenderer(library);
		const storage = new FolderCraftStorage({
			loadData: async () => settings,
			saveData: async () => {},
		});
		const manager = new FolderManager(
			() => settings,
			async () => {},
			library,
			ruleEngine,
			storage
		);

		const mockApp: any = {
			workspace: {
				getLeavesOfType: (type: string) =>
					type === "file-explorer" ? [{ view: { containerEl: container } }] : [],
			},
		};

		const observer = new FolderExplorerObserver(mockApp, manager, renderer, () => settings);
		return { container, settings, manager, observer };
	}

	it("injeta ícones corretamente, preserva seta de expansão e alterna entre fechada e aberta", () => {
		const { container, observer } = createObserverSetup();

		const folder = createFolderDomNode("Meus Arquivos", true);
		container.appendChild(folder);

		observer.syncFileExplorers();

		const titleEl = folder.querySelector<HTMLElement>(".nav-folder-title")!;
		const iconEl = titleEl.querySelector<HTMLElement>(".fc-folder-icon");
		expect(iconEl).not.toBeNull();
		expect(iconEl?.dataset.fcState).toBe("closed");
		expect(titleEl.querySelector(".nav-folder-collapse-indicator")).not.toBeNull();
		expect(observer.getActiveObserverCount()).toBe(1);

		// Evita duplicar observadores em múltiplas chamadas
		observer.syncFileExplorers();
		expect(observer.getActiveObserverCount()).toBe(1);
		expect(titleEl.querySelectorAll(".fc-folder-icon").length).toBe(1);

		// Simula expansão da pasta (remoção de is-collapsed)
		folder.classList.remove("is-collapsed");
		observer.decorateFolderTitle(titleEl);
		expect(iconEl?.dataset.fcState).toBe("open");

		// Desativação e limpeza completa no destroy()
		observer.destroy();
		expect(document.querySelectorAll(".fc-folder-icon").length).toBe(0);
		expect(observer.getActiveObserverCount()).toBe(0);
	});

	it("reage a criação de nova pasta via MutationObserver e a desativação via configuração", async () => {
		const { container, settings, observer } = createObserverSetup();
		observer.syncFileExplorers();

		// Adiciona nova pasta dinamicamente
		const newFolder = createFolderDomNode("Finanças", true);
		container.appendChild(newFolder);

		// Aguarda microtask do MutationObserver e força flush do lote
		await new Promise((r) => setTimeout(r, 30));
		observer.flushPending();

		const iconEl = newFolder.querySelector<HTMLElement>(".fc-folder-icon");
		expect(iconEl).not.toBeNull();
		expect(iconEl?.dataset.fcIconId).toBe("cat-finances");

		// Desativa plugin pelas configurações
		settings.enabled = false;
		observer.refreshAll();
		expect(container.querySelectorAll(".fc-folder-icon").length).toBe(0);
		expect(observer.getActiveObserverCount()).toBe(0);

		// Reativa plugin
		settings.enabled = true;
		observer.refreshAll();
		expect(container.querySelectorAll(".fc-folder-icon").length).toBe(1);

		observer.destroy();
	});

	it("suporta cofres grandes (2.000 pastas) rapidamente sem vazamento nem duplicação", () => {
		const { container, observer } = createObserverSetup();
		const fragment = document.createDocumentFragment();
		for (let i = 0; i < 2000; i++) {
			const name = i % 10 === 0 ? `Projetos/Sub_${i}` : `Pasta_${i}`;
			fragment.appendChild(createFolderDomNode(name, i % 2 === 0));
		}
		container.appendChild(fragment);

		const start = performance.now();
		const updated = observer.processContainer(container);
		const elapsed = performance.now() - start;

		expect(updated).toBe(2000);
		expect(container.querySelectorAll(".fc-folder-icon").length).toBe(2000);
		// Em segunda passada com assinatura idêntica, zero atualizações redundantes
		expect(observer.processContainer(container)).toBe(0);
		// Deve processar 2.000 pastas com folga de desempenho
		expect(elapsed).toBeLessThan(3000);

		observer.destroy();
	});
});
