import fs from "fs";
import path from "path";

const iconsRoot = path.resolve("assets", "icons");

function walk(dir) {
	const entries = fs.readdirSync(dir, { withFileTypes: true });
	const files = [];
	for (const entry of entries) {
		const fullPath = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			files.push(...walk(fullPath));
		} else if (entry.name.endsWith(".svg")) {
			files.push(fullPath);
		}
	}
	return files;
}

const svgFiles = walk(iconsRoot);
const errors = [];

for (const file of svgFiles) {
	const rel = path.relative(iconsRoot, file);
	const content = fs.readFileSync(file, "utf-8");

	if (!content.includes("<svg")) {
		errors.push(`${rel}: não contém tag <svg>`);
	}
	if (!/viewBox="0 0 (24 24|32 32)"/.test(content)) {
		errors.push(`${rel}: viewBox inconsistente (esperado 0 0 24 24 ou 0 0 32 32)`);
	}
	const contentWithoutXmlns = content.replace(
		/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g,
		""
	);
	if (
		/<script|onload=|onclick=|javascript:|foreignObject|<image|https?:\/\//i.test(
			contentWithoutXmlns
		)
	) {
		errors.push(`${rel}: conteúdo potencialmente inseguro ou recurso externo detectado`);
	}
	if (!/<(path|circle|ellipse|rect|line|polyline|polygon)\b/.test(content)) {
		errors.push(`${rel}: sem geometria vetorial`);
	}
}

if (errors.length > 0) {
	console.error(`Falha na verificação de SVGs (${errors.length} erros):`);
	for (const err of errors) {
		console.error(`  - ${err}`);
	}
	process.exit(1);
}

console.log(`OK: ${svgFiles.length} arquivos SVG validados com sucesso em assets/icons/.`);
