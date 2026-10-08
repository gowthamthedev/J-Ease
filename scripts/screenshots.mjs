// Takes full-page screenshots of key screens with headless Microsoft Edge (no extra installs).
// Usage: node scripts/screenshots.mjs [outDir]   (needs `npm run dev` running)
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = process.argv[2] ?? join(tmpdir(), "jease-shots");
const EDGE = process.env.EDGE_PATH ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const PORT = 9333;
mkdirSync(OUT, { recursive: true });

const decode = (s) => s.replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&#x27;/g, "'");
async function sessionCookie(email) {
  const jar = new Map();
  const req = async (p, init = {}) => {
    const r = await fetch(BASE + p, { ...init, headers: { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") }, redirect: "manual" });
    for (const c of r.headers.getSetCookie()) {
      const [k, v] = c.split(";")[0].split("=");
      jar.set(k, v);
    }
    return r;
  };
  const html = await (await req("/login")).text();
  const form = html.split("<form").slice(1).map((f) => f.split("</form>")[0]).find((f) => f.includes('id="demo-persona"'));
  const fd = new FormData();
  for (const m of form.matchAll(/<input type="hidden" name="([^"]+)"(?: value="([^"]*)")?/g)) fd.append(decode(m[1]), decode(m[2] ?? ""));
  fd.set("email", email);
  fd.set("next", "/dashboard");
  await req("/login", { method: "POST", body: fd });
  return jar.get("jease_session");
}

const edge = spawn(EDGE, [
  "--headless=new",
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), "jease-edge-"))}`,
  "--hide-scrollbars",
  "--no-first-run",
  "about:blank",
]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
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
  new Promise((resolve) => {
    const id = nextId++;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });

await send("Page.enable");
await send("Network.enable");

async function shot(name, path, { width = 1280, height = 800, as, fullPage = true, wait = 2500, dark = false, click } = {}) {
  await send("Network.clearBrowserCookies");
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }] });
  if (as) await send("Network.setCookie", { name: "jease_session", value: await sessionCookie(as), url: BASE });
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send("Page.navigate", { url: BASE + path });
  await sleep(wait);
  if (click) {
    await send("Runtime.evaluate", { expression: "document.querySelector(" + JSON.stringify(click) + ")?.click()" });
    await sleep(900);
  }
  const evaluated = await send("Runtime.evaluate", { expression: "document.documentElement.scrollHeight", returnByValue: true });
  const fullHeight = Math.min(fullPage ? Number(evaluated.result?.result?.value) || height : height, 6000);
  const captured = await send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width, height: fullHeight, scale: 1 },
  });
  if (!captured.result?.data) throw new Error(`Screenshot failed for ${path}: ${JSON.stringify(captured.error)}`);
  const file = join(OUT, `${name}.png`);
  writeFileSync(file, Buffer.from(captured.result.data, "base64"));
  console.log(file);
}

const targets = JSON.parse(process.env.SHOTS ?? "null") ?? [
  ["home-desktop", "/", {}],
  ["home-mobile", "/", { width: 390, height: 844 }],
];
for (const [name, path, opts] of targets) await shot(name, path, opts);
ws.close();
edge.kill();
process.exit(0);
