/**
 * Utilitários seguros para normalização e manipulação de caminhos no cofre do Obsidian.
 */

/**
 * Normaliza o caminho de uma pasta para formato padrão POSIX relativo ao cofre.
 * Remove barras iniciais/finais redundantes e espaços extras.
 */
export function normalizeFolderPath(rawPath: string): string {
	if (!rawPath || typeof rawPath !== "string") {
		return "";
	}
	const cleaned = rawPath
		.replace(/\\/g, "/")
		.replace(/\/+/g, "/")
		.replace(/^\/+/, "")
		.replace(/\/+$/, "")
		.trim();

	if (cleaned === "/" || cleaned === ".") {
		return "";
	}
	return cleaned;
}

/**
 * Valida se o caminho é seguro (sem travessia de diretórios `..` ou caracteres de controle).
 */
export function isValidVaultPath(rawPath: string): boolean {
	if (typeof rawPath !== "string") {
		return false;
	}
	if (rawPath.includes("\0")) {
		return false;
	}
	const segments = rawPath.replace(/\\/g, "/").split("/");
	for (const segment of segments) {
		if (segment === "..") {
			return false;
		}
	}
	return true;
}

/**
 * Retorna apenas o nome da pasta (último segmento do caminho).
 */
export function getFolderName(folderPath: string): string {
	const normalized = normalizeFolderPath(folderPath);
	if (!normalized) {
		return "";
	}
	const parts = normalized.split("/");
	return parts[parts.length - 1] ?? "";
}

/**
 * Verifica se `candidatePath` é subpasta (filha ou descendente) de `parentPath`.
 */
export function isDescendantPath(candidatePath: string, parentPath: string): boolean {
	const candidate = normalizeFolderPath(candidatePath);
	const parent = normalizeFolderPath(parentPath);

	if (!candidate) {
		return false;
	}
	if (!parent) {
		return true;
	}
	return candidate.startsWith(`${parent}/`);
}

/**
 * Recalcula o caminho de uma subpasta após renomeação ou movimentação de sua pasta pai.
 */
export function rebaseFolderPath(
	targetPath: string,
	oldBasePath: string,
	newBasePath: string
): string | null {
	const target = normalizeFolderPath(targetPath);
	const oldBase = normalizeFolderPath(oldBasePath);
	const newBase = normalizeFolderPath(newBasePath);

	if (!oldBase) {
		return null;
	}
	if (target === oldBase) {
		return newBase;
	}
	if (target.startsWith(`${oldBase}/`)) {
		const suffix = target.slice(oldBase.length);
		return normalizeFolderPath(`${newBase}${suffix}`);
	}
	return null;
}
