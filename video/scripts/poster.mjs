// Writes the brag poster (a settled frame) as a full-resolution JPEG: node scripts/poster.mjs <out.jpg>
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const cues = JSON.parse(readFileSync(resolve(root, "src/brag-cues.json"), "utf8"));
const browserExecutable = process.platform === "win32" ? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" : undefined;
const serveUrl = await bundle({ entryPoint: resolve(root, "src/index.ts"), publicDir: resolve(root, "public") });
const composition = await selectComposition({ serveUrl, id: "JEaseBrag", browserExecutable });
const output = resolve(process.argv[2] ?? resolve(root, "out", "brag.jpg"));
await renderStill({ composition, serveUrl, output, frame: cues.poster, imageFormat: "jpeg", jpegQuality: 92, browserExecutable });
console.log(output);
