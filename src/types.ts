export type FolderVisualStyle = "win11" | "minimal" | "soft3d" | "monochrome";

export type IconCategory =
	| "folders"
	| "colors"
	| "categories"
	| "security"
	| "dev"
	| "generic"
	| "files"
	| "custom";

export type RuleMatchType = "exact" | "contains" | "startsWith" | "endsWith" | "regex";

export interface IconDefinition {
	id: string;
	name: string;
	category: IconCategory;
	tags: string[];
	svg: string;
	openSvg?: string;
	/** Se true, o SVG aceita recolorização via variáveis CSS ou currentColor */
	colorable: boolean;
	/** Se true, é um ícone de pasta colorido com cores próprias preservadas por padrão */
	preserveOriginalColors?: boolean;
	/** Cor sugerida padrão para o ícone */
	defaultColor?: string;
	/** Indica se foi importado pelo usuário */
	isCustom?: boolean;
}

export interface CustomSvgIcon {
	id: string;
	name: string;
	svg: string;
	openSvg?: string;
	colorable: boolean;
	createdAt: number;
}

export interface FolderCustomization {
	/** ID do ícone selecionado na biblioteca (ou vazio para usar pasta padrão do estilo) */
	iconId?: string;
	/** Cor em formato hexadecimal (#RRGGBB) */
	color?: string;
	/** Estilo visual específico para esta pasta (sobrescreve o estilo global) */
	style?: FolderVisualStyle;
	/** Se true, combina ícone temático como emblema/ícone principal com cor personalizada */
	updatedAt: number;
}

export interface AutoFolderRule {
	id: string;
	name: string;
	pattern: string;
	matchType: RuleMatchType;
	caseSensitive: boolean;
	iconId: string;
	color?: string;
	style?: FolderVisualStyle;
	priority: number;
	enabled: boolean;
}

export interface ColorPalettePreset {
	id: string;
	name: string;
	hex: string;
	folderIconId?: string;
}

export interface FolderCraftSettings {
	schemaVersion: number;
	enabled: boolean;
	enableCustomIcons: boolean;
	enableOpenCloseState: boolean;
	enableSubtleAnimations: boolean;
	enableAutoRules: boolean;
	enableAutoColors: boolean;
	iconSize: number;
	iconSpacing: number;
	visualStyle: FolderVisualStyle;
	defaultFolderColor: string;
	customPaletteColors: string[];
	folderCustomizations: Record<string, FolderCustomization>;
	autoRules: AutoFolderRule[];
	customIcons: CustomSvgIcon[];
}

export interface ResolvedFolderAppearance {
	iconId: string;
	color?: string;
	style: FolderVisualStyle;
	source: "manual" | "rule" | "default";
	matchedRuleId?: string;
}

export interface CompatibilityReport {
	obsidianVersion: string;
	pluginVersion: string;
	fileExplorerLeaves: number;
	detectedFoldersInDom: number;
	vaultFoldersCount: number;
	activeObserverCount: number;
	customizedFoldersCount: number;
	activeAutoRulesCount: number;
	customIconsCount: number;
	isDarkTheme: boolean;
	hasCollapseIndicator: boolean;
	status: "ok" | "warning";
	notes: string[];
}
