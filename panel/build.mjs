// Bundles panel/src/*.js (00-assets.js = Hearth font and icons, copied from hearth/cards) into the integration's frontend folder.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const src = join(root, "src");
const manifest = JSON.parse(readFileSync(join(root, "..", "custom_components", "hearth_energy", "manifest.json"), "utf8"));
const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("//")).join("\n");
const body = [...readdirSync(src).filter((f) => f.endsWith(".js")).sort().map((f) => readFileSync(join(src, f), "utf8"))].map(strip).join("\n");
const out = `/*! Hearth Energy panel v${manifest.version} - MIT. Figtree font (OFL), Lucide icons (ISC). */\n(() => {\n"use strict";\n${body}\n})();\n`;
const dest = join(root, "..", "custom_components", "hearth_energy", "frontend");
mkdirSync(dest, { recursive: true });
writeFileSync(join(dest, "hearth-energy-panel.js"), out);
console.log(`built hearth-energy-panel.js (${(out.length / 1024).toFixed(1)} KB)`);
