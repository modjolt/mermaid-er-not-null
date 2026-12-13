// Renders erDiagrams with the built mermaid.min.js in headless Chrome, the way a web page uses Mermaid.
//
//   node er.mjs nn          a diagram using the NN (NOT NULL) key, alone and as "PK, NN", "FK, NN",
//                           "UK, NN", "PK, FK, NN", renders; each attribute row shows exactly its keys
//                           in the key column, aligned with the PK/FK/UK keys of the same entity,
//                           visible inside the entity box, comments still shown              (proof)
//   node er.mjs unchanged   erDiagrams stock already renders (docs example, every PK/FK/UK combination
//                           and spacing, comments, the "NN"-as-comment workaround, no keys) give SVG
//                           identical to stock mermaid@12.4.1 (stock-svg.json)                 (guard)
//   node er.mjs record      writes stock-svg.json (run on stock only)
//   node er.mjs shot <png>  renders the NN diagram on a page and saves a screenshot
//
// Needs the bundle built into $MODJOLT_BUILD/app/mermaid.min.js (the build command does that) and
// Chrome: set CHROME to the browser to start.
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { withNN, expectedKeys, expectedComments, unchanged } from "./diagrams.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const [mode, shotFile] = process.argv.slice(2);
if (!["nn", "unchanged", "record", "shot"].includes(mode) || (mode === "shot" && !shotFile)) {
  console.error("usage: node er.mjs nn|unchanged|record|shot <png>");
  process.exit(2);
}
const ROOT = path.join(process.env.MODJOLT_BUILD || process.env.APEX_BUILD || "", "app");
if (!fs.existsSync(path.join(ROOT, "mermaid.min.js"))) {
  console.error(`no built mermaid.min.js in ${ROOT} (run the build first)`);
  process.exit(2);
}
if (!process.env.CHROME) {
  console.error("set CHROME to the Chrome or Chromium executable to use");
  process.exit(2);
}
const BASELINE = path.join(HERE, "stock-svg.json");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let done = false;
const fail = (msg) => { console.error(`FAIL: ${msg}`); cleanup(); process.exit(1); };

// ---- a tiny static server: the built bundle and a test page --------------------------------
const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>erDiagram</title>
<style>body{margin:24px;font-family:sans-serif;background:#fff} #out svg{max-width:none}</style></head>
<body><div id="out"></div><script src="/mermaid.min.js"></script><script>
mermaid.initialize({ startOnLoad: false, deterministicIds: true, deterministicIDSeed: "er-check", handDrawnSeed: 1, theme: "default" });
window.renderOne = async (id, text) => {
  try { const { svg } = await mermaid.render(id, text); return { svg }; }
  catch (e) { return { error: String(e && (e.message || e.str || e)).slice(0, 600) }; }
};
window.ready = true;
</script></body></html>`;
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p === "/check.html") { res.writeHead(200, { "content-type": "text/html" }); return res.end(PAGE); }
  if (p === "/mermaid.min.js") {
    res.writeHead(200, { "content-type": "text/javascript" });
    return fs.createReadStream(path.join(ROOT, "mermaid.min.js")).pipe(res);
  }
  res.writeHead(404); res.end();
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

// ---- headless Chrome over the DevTools protocol ----------------------------------------
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "er-chrome-"));
const chrome = spawn(process.env.CHROME, [
  // --no-sandbox: the check already runs inside the operating-system sandbox
  "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-crash-reporter", "--disable-breakpad",
  "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking",
  "--disable-sync", "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1200,900",
  `--user-data-dir=${profile}`, "--remote-debugging-port=0", "about:blank",
], { stdio: ["ignore", "ignore", "pipe"] });
let chromeErr = "";
chrome.stderr.on("data", (d) => (chromeErr += d));
function cleanup() {
  done = true;
  try { chrome.kill("SIGKILL"); } catch {}
  try { server.close(); } catch {}
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}
process.on("exit", cleanup);
process.on("unhandledRejection", (e) => fail(String(e?.stack || e)));
process.on("uncaughtException", (e) => fail(String(e?.stack || e)));
setTimeout(() => fail("timed out"), 240_000);
chrome.on("exit", (code, sig) => { if (!done) fail(`Chrome stopped (${code ?? sig}): ${chromeErr.slice(-800)}`); });

let port;
for (let i = 0; i < 300 && !port; i++) {
  const f = path.join(profile, "DevToolsActivePort");
  if (fs.existsSync(f)) port = fs.readFileSync(f, "utf8").split("\n")[0].trim() || undefined;
  if (!port) await sleep(100);
}
if (!port) fail(`Chrome did not start: ${chromeErr.slice(-500)}`);
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = targets.find((t) => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let nextId = 1;
const pending = new Map();
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
  }
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = nextId++;
  const timer = setTimeout(() => { pending.delete(id); reject(new Error(`no answer from Chrome to ${method}`)); }, 60_000);
  pending.set(id, { resolve: (v) => { clearTimeout(timer); resolve(v); }, reject: (e) => { clearTimeout(timer); reject(e); } });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
await send("Page.enable");
await send("Runtime.enable");
await send("Page.navigate", { url: `${origin}/check.html` });
for (let i = 0; i < 300; i++) { try { if (await evaluate("window.ready === true")) break; } catch {} await sleep(100); }
if (!(await evaluate("window.ready === true"))) fail("the test page did not load mermaid.min.js");

const render = (id, text) => evaluate(`renderOne(${JSON.stringify(id)}, ${JSON.stringify(text)})`);
// Only what can differ between two identical renders: nothing is expected to; numbers are rounded
// to 3 decimals so float printing noise cannot cause a false alarm.
const normalise = (svg) => svg.replace(/-?\d+\.\d{4,}/g, (n) => String(Math.round(parseFloat(n) * 1000) / 1000));

if (mode === "record" || mode === "unchanged") {
  const now = {};
  let i = 0;
  for (const [name, text] of Object.entries(unchanged)) {
    const r = await render(`guard${i++}`, text);
    if (r.error) fail(`"${name}" did not render: ${r.error}`);
    now[name] = normalise(r.svg);
  }
  if (mode === "record") {
    fs.writeFileSync(BASELINE, JSON.stringify(now, null, 1) + "\n");
    console.log(`recorded ${Object.keys(now).length} SVGs to ${path.basename(BASELINE)}`);
    cleanup(); process.exit(0);
  }
  const base = JSON.parse(fs.readFileSync(BASELINE, "utf8"));
  const bad = [];
  for (const [name, svg] of Object.entries(now)) {
    if (base[name] === undefined) { bad.push(`${name}: no stock baseline`); continue; }
    if (base[name] !== svg) {
      let k = 0; while (k < svg.length && svg[k] === base[name][k]) k++;
      bad.push(`${name}: differs from stock at char ${k}: stock "${base[name].slice(Math.max(0, k - 60), k + 80)}" now "${svg.slice(Math.max(0, k - 60), k + 80)}"`);
    }
  }
  if (bad.length) fail(bad.join("\n"));
  console.log(`ok: ${Object.keys(now).length} erDiagrams render byte-identical to stock`);
  cleanup(); process.exit(0);
}

// ---- nn / shot: render the NN diagram into the page and read what a person sees ---------------
const r = await render("nn", withNN);
if (r.error) fail(`the diagram using NN did not render: ${r.error}`);
await evaluate(`document.getElementById("out").innerHTML = ${JSON.stringify(r.svg)}; true`);
await sleep(300);
const seen = await evaluate(`(() => {
  const out = {};
  const vis = (el) => { const b = el.getBoundingClientRect(); const s = getComputedStyle(el);
    return b.width > 0 && b.height > 0 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity !== 0; };
  for (const node of document.querySelectorAll("#out svg g.node")) {
    const title = node.querySelector(".name")?.textContent.trim();
    const box = node.querySelector("path, rect")?.getBoundingClientRect();
    const nb = node.getBoundingClientRect();
    const col = (cls) => [...node.querySelectorAll("g." + cls)];
    const names = col("attribute-name"), keys = col("attribute-keys"), comments = col("attribute-comment");
    out[title] = names.map((n, i) => {
      const k = keys[i]; const kb = k.getBoundingClientRect();
      return { name: n.textContent.trim(), keys: k.textContent.trim(), keysVisible: k.textContent.trim() === "" || vis(k),
        keysX: Math.round(kb.left), keysInside: kb.left >= nb.left - 1 && kb.right <= nb.right + 1 && kb.top >= nb.top - 1 && kb.bottom <= nb.bottom + 1,
        keysRightOfName: kb.left >= n.getBoundingClientRect().right - 1,
        comment: comments[i]?.textContent.trim() ?? "" };
    });
  }
  return out;
})()`);
const problems = [];
for (const [entity, rows] of Object.entries(expectedKeys)) {
  const got = seen[entity];
  if (!got) { problems.push(`${entity}: entity not drawn (drawn: ${Object.keys(seen).join(", ")})`); continue; }
  if (got.length !== rows.length) problems.push(`${entity}: ${got.length} attribute rows drawn, expected ${rows.length}`);
  const xs = new Set(got.filter((g) => g.keys).map((g) => g.keysX));
  if (xs.size > 1) problems.push(`${entity}: keys not in one column (x = ${[...xs].join(", ")})`);
  rows.forEach(([name, keys], i) => {
    const g = got[i];
    if (!g) return;
    if (g.name !== name) problems.push(`${entity} row ${i + 1}: name "${g.name}", expected "${name}"`);
    if (g.keys !== keys) problems.push(`${entity}.${name}: key column shows "${g.keys}", expected "${keys}"`);
    if (keys && !(g.keysVisible && g.keysInside && g.keysRightOfName)) problems.push(`${entity}.${name}: keys "${g.keys}" not visible in the key column inside the entity box`);
    const c = expectedComments[name] ?? "";
    if (g.comment !== c) problems.push(`${entity}.${name}: comment "${g.comment}", expected "${c}"`);
  });
}
if (mode === "shot") {
  const { data } = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  fs.writeFileSync(shotFile, Buffer.from(data, "base64"));
  console.log("wrote", shotFile);
}
if (problems.length) fail(problems.join("\n"));
console.log(`ok: NN renders as a key in ${Object.keys(expectedKeys).length} entities (${Object.values(expectedKeys).flat().filter((r) => r[1].includes("NN")).length} rows with NN)`);
cleanup(); process.exit(0);
