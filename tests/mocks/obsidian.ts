export const apiVersion = "1.7.0";

export class TAbstractFile {
	path: string;
	name: string;
	parent: TFolder | null = null;

	constructor(path = "") {
		this.path = path;
		const parts = path.split("/");
		this.name = parts[parts.length - 1] ?? path;
	}
}

export class TFolder extends TAbstractFile {
	children: TAbstractFile[] = [];

	constructor(path = "", children: TAbstractFile[] = []) {
		super(path);
		this.children = children;
		for (const child of children) {
			child.parent = this;
		}
	}

	isRoot(): boolean {
		return this.path === "" || this.path === "/";
	}
}

export class TFile extends TAbstractFile {
	extension = "md";
}

export class Notice {
	constructor(public message: string) {}
}

export class Plugin {
	app: any;
	manifest: any;
	constructor(app: any, manifest: any) {
		this.app = app;
		this.manifest = manifest;
	}
	registerEvent(_ref: any): void {}
	addCommand(_cmd: any): void {}
	addSettingTab(_tab: any): void {}
	async loadData(): Promise<any> {
		return {};
	}
	async saveData(_data: any): Promise<void> {}
}

export class Modal {
	app: any;
	contentEl: HTMLElement;
	modalEl: HTMLElement;
	constructor(app: any) {
		this.app = app;
		this.contentEl = document.createElement("div");
		this.modalEl = document.createElement("div");
	}
	open(): void {}
	close(): void {}
}

export class PluginSettingTab {
	containerEl: HTMLElement;
	constructor(public app: any, public plugin: any) {
		this.containerEl = document.createElement("div");
	}
	display(): void {}
}

export class Setting {
	constructor(_containerEl: HTMLElement) {}
	setName(_name: string) {
		return this;
	}
	setDesc(_desc: string) {
		return this;
	}
	addToggle(_cb: any) {
		return this;
	}
	addSlider(_cb: any) {
		return this;
	}
	addColorPicker(_cb: any) {
		return this;
	}
	addButton(_cb: any) {
		return this;
	}
}

export class Menu {
	addSeparator() {
		return this;
	}
	addItem(_cb: any) {
		return this;
	}
}
