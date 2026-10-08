// Captures crisp (2x/3x) screenshots of the live site for the video, using headless Edge.
// Usage: npm run shots   (writes to public/shots)
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const BASE = process.env.BASE_URL ?? "https://jease.vercel.app";
const OUT = resolve(import.meta.dirname, "..", "public", "shots");
const EDGE = process.env.EDGE_PATH ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const PORT = 9341;
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SHOTS = [
  { name: "home-light", path: "/", w: 1440, h: 900 },
  { name: "home-dark", path: "/", w: 1440, h: 900, dark: true },
  { name: "search-light", path: "/search?q=tailoring&area=Madurai&km=20", w: 1440, h: 900 },
  { name: "search-dark", path: "/search?q=tailoring&area=Madurai&km=20", w: 1440, h: 900, dark: true },
  { name: "map-light", path: "/search?q=yoga&area=Peelamedu&km=50&view=map", w: 1440, h: 900, wait: 6500 },
  { name: "phone-home", path: "/", w: 390, h: 844, scale: 3 },
  { name: "phone-search", path: "/search?q=plumber&area=Anna%20Nagar", w: 390, h: 844, scale: 3 },
];

const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "jease-video-"))}`, "--hide-scrollbars", "--no-first-run", "about:blank"]);
let version;
for (let i = 0; i < 40 && !version; i++) {
  await sleep(250);
  version = await fetch(`http://127.0.0.1:${PORT}/json/version`).then((r) => r.json()).catch(() => null);
}
const target = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" }).then((r) => r.json());
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let nextId = 1;
const pending = new Map();
ws.addEventListener("message", (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
});
const send = (method, params = {}) =>
  new Promise((res) => {
    const id = nextId++;
    pending.set(id, res);
    ws.send(JSON.stringify({ id, method, params }));
  });

await send("Page.enable");
// No splash, no install banner, no animations mid-flight in stills.
await send("Page.addScriptToEvaluateOnNewDocument", {
  source: `try{sessionStorage.setItem("jease-splash","1");localStorage.setItem("jease-install-dismissed","1")}catch(e){}`,
});

for (const s of SHOTS) {
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: s.dark ? "dark" : "light" }, { name: "prefers-reduced-motion", value: "reduce" }] });
  await send("Emulation.setDeviceMetricsOverride", { width: s.w, height: s.h, deviceScaleFactor: s.scale ?? 2, mobile: s.w < 600 });
  await send("Page.navigate", { url: BASE + s.path });
  await sleep(s.wait ?? 4500);
  const shot = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(OUT, `${s.name}.png`), Buffer.from(shot.result.data, "base64"));
  console.log(`${s.name}.png`);
}
ws.close();
edge.kill();
process.exit(0);
