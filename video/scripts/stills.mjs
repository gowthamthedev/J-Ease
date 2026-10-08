// Renders preview stills at chosen frames: node scripts/stills.mjs 100 400 900 ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const frames = process.argv.slice(2).map(Number);
const browserExecutable = process.platform === "win32" ? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" : undefined;
mkdirSync(resolve(root, "out", "stills"), { recursive: true });

const serveUrl = await bundle({ entryPoint: resolve(root, "src/index.ts"), publicDir: resolve(root, "public") });
const id = process.env.COMP ?? "JEaseVSL";
const composition = await selectComposition({ serveUrl, id, browserExecutable });
for (const frame of frames) {
  const output = resolve(root, "out", "stills", `${id}-f${String(frame).padStart(4, "0")}.png`);
  await renderStill({ composition, serveUrl, output, frame, browserExecutable, scale: 0.5 });
  console.log(output);
}
