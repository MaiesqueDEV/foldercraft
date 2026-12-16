import esbuild from "esbuild";
import process from "process";
import fs from "fs";
import path from "path";

const banner = `/*
FolderCraft – Custom Sidebar (Obsidian Plugin)
Arquivo compilado automaticamente. Código-fonte disponível no repositório.
Licença: MIT
*/
`;

const prod = process.argv[2] === "production";

function syncStyles() {
	const srcStyle = path.resolve("styles", "styles.css");
	const rootStyle = path.resolve("styles.css");
	if (fs.existsSync(srcStyle)) {
		fs.copyFileSync(srcStyle, rootStyle);
	}
}

const syncStylesPlugin = {
	name: "sync-styles",
	setup(build) {
		build.onEnd(() => {
			syncStyles();
		});
	},
};

const context = await esbuild.context({
	banner: {
		js: banner,
	},
	entryPoints: ["src/main.ts"],
	bundle: true,
	external: [
		"obsidian",
		"electron",
		"@codemirror/autocomplete",
		"@codemirror/collab",
		"@codemirror/commands",
		"@codemirror/language",
		"@codemirror/lint",
		"@codemirror/search",
		"@codemirror/state",
		"@codemirror/view",
		"@lezer/common",
		"@lezer/highlight",
		"@lezer/lr",
	],
	format: "cjs",
	target: "es2020",
	logLevel: "info",
	sourcemap: prod ? false : "inline",
	treeShaking: true,
	minify: prod,
	outfile: "main.js",
	loader: {
		".svg": "text",
	},
	plugins: [syncStylesPlugin],
});

if (prod) {
	await context.rebuild();
	process.exit(0);
} else {
	await context.watch();
}
