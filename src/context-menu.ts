import { Menu, Notice, TAbstractFile, TFolder } from "obsidian";
import type FolderCraftPlugin from "./main";
import { CustomizeFolderModal } from "./modals/customize-folder-modal";

/**
 * Acrescenta opções do FolderCraft ao menu de contexto nativo de pastas do Obsidian,
 * sem substituir nem interferir nos itens originais.
 */
export function registerFolderContextMenu(plugin: FolderCraftPlugin): void {
	plugin.registerEvent(
		plugin.app.workspace.on(
			"file-menu",
			(menu: Menu, file: TAbstractFile, _source: string) => {
				if (!plugin.settings.enabled) {
					return;
				}
				if (!(file instanceof TFolder)) {
					return;
				}
				// Ignora a raiz do cofre
				if (!file.path || file.path === "/") {
					return;
				}

				const hasCustom = plugin.folderManager.hasManualCustomization(file.path);

				menu.addSeparator();

				menu.addItem((item) => {
					item.setTitle("FolderCraft: Personalizar pasta...")
						.setIcon("palette")
						.onClick(() => {
							new CustomizeFolderModal(plugin, file, "all").open();
						});
				});

				menu.addItem((item) => {
					item.setTitle("FolderCraft: Escolher ícone...")
						.setIcon("folder-heart")
						.onClick(() => {
							new CustomizeFolderModal(plugin, file, "icon").open();
						});
				});

				menu.addItem((item) => {
					item.setTitle("FolderCraft: Escolher cor...")
						.setIcon("paintbrush")
						.onClick(() => {
							new CustomizeFolderModal(plugin, file, "color").open();
						});
				});

				const subfolderPaths = plugin.folderManager.collectSubfolderPaths(file);
				if (subfolderPaths.length > 0) {
					menu.addItem((item) => {
						item.setTitle("FolderCraft: Aplicar aos itens internos")
							.setIcon("folders")
							.onClick(async () => {
								const count = await plugin.folderManager.applyToSubfolders(file);
								plugin.observer.refreshPaths(subfolderPaths);
								new Notice(
									`Personalização aplicada a ${count} subpasta${count === 1 ? "" : "s"}.`
								);
							});
					});
				}

				if (hasCustom) {
					menu.addItem((item) => {
						item.setTitle("FolderCraft: Restaurar padrão")
							.setIcon("rotate-ccw")
							.onClick(async () => {
								await plugin.folderManager.resetFolderCustomization(file.path);
								plugin.observer.refreshPaths([file.path]);
								new Notice(`Aparência padrão restaurada para "${file.name}".`);
							});
					});
				}
			}
		)
	);
}
