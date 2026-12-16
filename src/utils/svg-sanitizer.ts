/**
 * Sanitizador rigoroso de SVG para prevenir XSS, execução de scripts e recursos externos.
 * Utiliza lista branca (allowlist) estrita de elementos e atributos vetoriais.
 */

const ALLOWED_ELEMENTS = new Set<string>([
	"svg",
	"g",
	"path",
	"circle",
	"ellipse",
	"rect",
	"line",
	"polyline",
	"polygon",
	"defs",
	"lineargradient",
	"radialgradient",
	"stop",
	"clippath",
	"title",
]);

const ALLOWED_ATTRIBUTES = new Set<string>([
	"xmlns",
	"viewbox",
	"width",
	"height",
	"fill",
	"fill-opacity",
	"fill-rule",
	"clip-rule",
	"stroke",
	"stroke-width",
	"stroke-linecap",
	"stroke-linejoin",
	"stroke-opacity",
	"stroke-dasharray",
	"stroke-dashoffset",
	"stroke-miterlimit",
	"opacity",
	"d",
	"x",
	"y",
	"x1",
	"y1",
	"x2",
	"y2",
	"cx",
	"cy",
	"r",
	"rx",
	"ry",
	"points",
	"offset",
	"stop-color",
	"stop-opacity",
	"gradientunits",
	"gradienttransform",
	"transform",
	"preserveaspectratio",
	"aria-hidden",
	"role",
]);

const DANGEROUS_VALUE_PATTERN =
	/(javascript:|vbscript:|data:|expression\s*\(|url\s*\(\s*['"]?\s*(https?:|ftp:|file:|data:|\/\/))/i;

const MAX_SVG_LENGTH = 32768;

export interface SvgSanitizeResult {
	ok: boolean;
	sanitizedSvg?: string;
	error?: string;
}

/**
 * Sanitiza uma string SVG e retorna um SVG vetorial limpo ou erro descritivo.
 */
export function sanitizeSvg(rawSvg: string): SvgSanitizeResult {
	if (!rawSvg || typeof rawSvg !== "string") {
		return { ok: false, error: "O conteúdo SVG está vazio." };
	}

	const trimmed = rawSvg.trim();
	if (trimmed.length > MAX_SVG_LENGTH) {
		return {
			ok: false,
			error: `O arquivo SVG excede o limite seguro de ${MAX_SVG_LENGTH} caracteres.`,
		};
	}

	// Bloqueia padrões obviamente perigosos antes mesmo do parsing
	if (/<script[\s>]/i.test(trimmed) || /<foreignobject[\s>]/i.test(trimmed)) {
		return {
			ok: false,
			error: "O SVG contém elementos inseguros (script ou foreignObject).",
		};
	}

	const parser = new DOMParser();
	const doc = parser.parseFromString(trimmed, "image/svg+xml");

	if (doc.querySelector("parsererror")) {
		return {
			ok: false,
			error: "O arquivo não é um SVG XML válido.",
		};
	}

	const root = doc.documentElement;
	if (!root || root.tagName.toLowerCase() !== "svg") {
		return {
			ok: false,
			error: "A raiz do arquivo deve ser um elemento <svg>.",
		};
	}

	// Garante viewBox consistente
	if (!root.getAttribute("viewBox")) {
		const w = parseFloat(root.getAttribute("width") ?? "24");
		const h = parseFloat(root.getAttribute("height") ?? "24");
		const safeW = Number.isFinite(w) && w > 0 ? w : 24;
		const safeH = Number.isFinite(h) && h > 0 ? h : 24;
		root.setAttribute("viewBox", `0 0 ${safeW} ${safeH}`);
	}

	// Remove atributos de dimensão fixa na raiz para escala fluida via CSS
	root.removeAttribute("width");
	root.removeAttribute("height");
	root.setAttribute("xmlns", "http://www.w3.org/2000/svg");

	const cleanTree = (node: Element): boolean => {
		const tag = node.tagName.toLowerCase();
		if (!ALLOWED_ELEMENTS.has(tag)) {
			return false;
		}

		// Sanitiza atributos
		const attrs = Array.from(node.attributes);
		for (const attr of attrs) {
			const attrName = attr.name.toLowerCase();
			const attrValue = attr.value.trim();

			// Remove qualquer manipulador de evento (onload, onclick, etc.) ou links
			if (
				attrName.startsWith("on") ||
				attrName === "href" ||
				attrName === "xlink:href" ||
				attrName === "style" ||
				attrName === "id" ||
				attrName === "class"
			) {
				node.removeAttribute(attr.name);
				continue;
			}

			if (!ALLOWED_ATTRIBUTES.has(attrName)) {
				node.removeAttribute(attr.name);
				continue;
			}

			if (DANGEROUS_VALUE_PATTERN.test(attrValue)) {
				node.removeAttribute(attr.name);
				continue;
			}
		}

		// Sanitiza filhos recursivamente
		const children = Array.from(node.childNodes);
		for (const child of children) {
			if (child.nodeType === 1) {
				const keep = cleanTree(child as Element);
				if (!keep) {
					node.removeChild(child);
				}
			} else if (child.nodeType === 8) {
				// Remove comentários
				node.removeChild(child);
			}
		}

		return true;
	};

	cleanTree(root);

	// Verifica se restou algum elemento gráfico desenhável
	const hasDrawable = root.querySelector(
		"path, circle, ellipse, rect, line, polyline, polygon"
	);
	if (!hasDrawable) {
		return {
			ok: false,
			error: "O SVG não possui elementos vetoriais desenháveis válidos.",
		};
	}

	const serializer = new XMLSerializer();
	const serialized = serializer.serializeToString(root);
	return { ok: true, sanitizedSvg: serialized };
}

/**
 * Converte uma string SVG já validada em um nó SVGElement pronto para inserção no DOM,
 * sem utilizar innerHTML.
 */
export function parseSvgToElement(svgString: string): SVGSVGElement | null {
	if (!svgString) {
		return null;
	}
	const parser = new DOMParser();
	const doc = parser.parseFromString(svgString.trim(), "image/svg+xml");
	if (doc.querySelector("parsererror")) {
		return null;
	}
	const svgEl = doc.documentElement;
	if (!svgEl || svgEl.tagName.toLowerCase() !== "svg") {
		return null;
	}
	return document.importNode(svgEl, true) as unknown as SVGSVGElement;
}
