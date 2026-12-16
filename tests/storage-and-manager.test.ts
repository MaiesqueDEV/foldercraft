import { describe, expect, it } from "vitest";
import { TFolder } from "obsidian";
import { FolderManager } from "../src/folder-manager";
import { FolderRuleEngine } from "../src/folder-rules";
import { IconLibrary } from "../src/icon-library";
import { FolderCraftStorage } from "../src/storage";
import { FolderCraftSettings } from "../src/types";

function createInMemoryHarness() {
	let persistedData: unknown = null;
	const storage = new FolderCraftStorage({
		loadData: async () => (persistedData ? JSON.parse(JSON.stringify(persistedData)) : null),
		saveData: async (data) => {
			persistedData = JSON.parse(JSON.stringify(data));
		},
	});

	let settings!: FolderCraftSettings;
	const library = new IconLibrary();
	const ruleEngine = new FolderRuleEngine();

	return {
		storage,
		library,
		ruleEngine,
		async init() {
			settings = await storage.load();
			const manager = new FolderManager(
				() => settings,
				async () => storage.save(settings),
				library,
				ruleEngine,
				storage
			);
			return {
				getSettings: () => settings,
				setSettings: (s: FolderCraftSettings) => {
					settings = s;
				},
				manager,
			};
		},
	};
}

describe("FolderManager e Persistência (FolderCraftStorage)", () => {
	it("prioriza personalização manual sobre regras automáticas e padrão", async () => {
		const harness = createInMemoryHarness();
		const { manager } = await harness.init();

		// Sem manual, "Projetos" cai na regra automática
		const autoResolved = manager.resolveAppearance("Projetos");
		expect(autoResolved.source).toBe("rule");
		expect(autoResolved.iconId).toBe("cat-projects");

		// Com personalização manual, sobrescreve a regra automática
		await manager.setFolderCustomization("Projetos", {
			iconId: "cat-flutter",
			color: "#38BDF8",
			style: "soft3d",
		});

		const manualResolved = manager.resolveAppearance("Projetos");
		expect(manualResolved.source).toBe("manual");
		expect(manualResolved.iconId).toBe("cat-flutter");
		expect(manualResolved.color).toBe("#38BDF8");
		expect(manualResolved.style).toBe("soft3d");

		// Pasta comum cai no padrão
		const defaultResolved = manager.resolveAppearance("Pasta Qualquer");
		expect(defaultResolved.source).toBe("default");
		expect(defaultResolved.iconId).toBe("folder-win11");
	});

	it("persiste configurações após reinicialização simulada", async () => {
		const harness = createInMemoryHarness();
		const session1 = await harness.init();
		await session1.manager.setFolderCustomization("Trabalho/Clientes", {
			iconId: "folder-blue",
			color: "#4C8BF5",
		});

		// Simula reinicialização do Obsidian carregando novamente do storage
		const session2 = await harness.init();
		const resolved = session2.manager.resolveAppearance("Trabalho/Clientes");
		expect(resolved.source).toBe("manual");
		expect(resolved.iconId).toBe("folder-blue");
		expect(resolved.color).toBe("#4C8BF5");
	});

	it("aplica personalização recursivamente às subpastas e restaura subárvore", async () => {
		const harness = createInMemoryHarness();
		const { manager } = await harness.init();

		const makeFolder = (path: string, children: TFolder[] = []): TFolder => {
			const folder = new TFolder();
			folder.path = path;
			folder.name = path.split("/").pop() ?? path;
			folder.children = children;
			for (const child of children) {
				child.parent = folder;
			}
			return folder;
		};

		const leafSub = makeFolder("Projetos/Web/Frontend");
		const midSub = makeFolder("Projetos/Web", [leafSub]);
		const root = makeFolder("Projetos", [midSub]);

		await manager.setFolderCustomization("Projetos", {
			iconId: "folder-purple",
			color: "#9B67F7",
		});

		const updatedCount = await manager.applyToSubfolders(root);
		expect(updatedCount).toBe(2);
		expect(manager.resolveAppearance("Projetos/Web").iconId).toBe("folder-purple");
		expect(manager.resolveAppearance("Projetos/Web/Frontend").iconId).toBe("folder-purple");

		const removedCount = await manager.resetSubtree(root);
		expect(removedCount).toBe(3);
		expect(manager.hasManualCustomization("Projetos")).toBe(false);
		expect(manager.hasManualCustomization("Projetos/Web/Frontend")).toBe(false);
	});

	it("acompanha renomeação, movimentação e exclusão de pastas e subpastas", async () => {
		const harness = createInMemoryHarness();
		const { manager } = await harness.init();

		await manager.setFolderCustomization("Estudos", { iconId: "cat-studies", color: "#4C8BF5" });
		await manager.setFolderCustomization("Estudos/Matemática", {
			iconId: "cat-books",
			color: "#34C76A",
		});
		await manager.setFolderCustomization("OutraPasta", { iconId: "folder-red" });

		// Renomeação + Movimentação para dentro de Arquivo/
		const renamed = await manager.handleFolderRename("Estudos", "Arquivo/Faculdade");
		expect(renamed).toBe(true);
		expect(manager.hasManualCustomization("Estudos")).toBe(false);
		expect(manager.hasManualCustomization("Estudos/Matemática")).toBe(false);
		expect(manager.resolveAppearance("Arquivo/Faculdade").iconId).toBe("cat-studies");
		expect(manager.resolveAppearance("Arquivo/Faculdade/Matemática").iconId).toBe("cat-books");
		expect(manager.resolveAppearance("OutraPasta").iconId).toBe("folder-red");

		// Exclusão remove a pasta e suas subpastas
		const deleted = await manager.handleFolderDelete("Arquivo/Faculdade");
		expect(deleted).toBe(true);
		expect(manager.hasManualCustomization("Arquivo/Faculdade")).toBe(false);
		expect(manager.hasManualCustomization("Arquivo/Faculdade/Matemática")).toBe(false);
		expect(manager.hasManualCustomization("OutraPasta")).toBe(true);
	});

	it("exporta e importa JSON com validação e rejeita JSON inválido", async () => {
		const harness = createInMemoryHarness();
		const { manager, getSettings } = await harness.init();

		await manager.setFolderCustomization("Finanças", {
			iconId: "cat-money",
			color: "#16A34A",
		});
		getSettings().iconSize = 22;

		const json = harness.storage.exportToJson(getSettings());
		const imported = harness.storage.importFromJson(json);

		expect(imported.ok).toBe(true);
		expect(imported.settings?.iconSize).toBe(22);
		expect(imported.settings?.folderCustomizations["Finanças"]?.iconId).toBe("cat-money");

		// JSON corrompido ou inválido
		expect(harness.storage.importFromJson("{invalido").ok).toBe(false);
		expect(harness.storage.importFromJson("[]").ok).toBe(false);
	});
});
