import { defineConfig } from "vitest/config";
import fs from "fs";
import path from "path";

function rawSvgPlugin() {
	return {
		name: "raw-svg-loader",
		enforce: "pre" as const,
		load(id: string) {
			const cleanId = id.split("?")[0];
			if (cleanId.endsWith(".svg") && fs.existsSync(cleanId)) {
				const content = fs.readFileSync(cleanId, "utf-8");
				return `export default ${JSON.stringify(content)};`;
			}
			return null;
		},
	};
}

export default defineConfig({
	plugins: [rawSvgPlugin()],
	resolve: {
		alias: {
			obsidian: path.resolve(__dirname, "tests/mocks/obsidian.ts"),
		},
	},
	test: {
		environment: "jsdom",
		globals: false,
		include: ["tests/**/*.test.ts"],
	},
});
