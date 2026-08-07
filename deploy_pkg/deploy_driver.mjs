import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const BIN = "C:\\Users\\Christian\\AppData\\Roaming\\npm\\hostinger-hosting-mcp.cmd";
const DIR = "C:/Users/Christian/Desktop/pag prueba/thepainters-es/deploy_pkg";
const ZIP = DIR + "/site.zip";
const STATE = DIR + "/deploy_state.json";
const DOMAIN = "thepainters.es";

const sleep = ms => new Promise(r => setTimeout(r, ms));
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf8")) : {};
const saveState = () => writeFileSync(STATE, JSON.stringify(state, null, 2));

const child = spawn("cmd.exe", ["/c", BIN, "--stdio"], { stdio: ["pipe", "pipe", "pipe"] });
child.stderr.on("data", d => process.stderr.write("[conector] " + d));

let buf = ""; const pending = new Map();
child.stdout.on("data", d => {
  buf += d.toString("utf8"); let i;
  while ((i = buf.indexOf("\n")) >= 0) {
    const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
    if (!line) continue;
    let m; try { m = JSON.parse(line); } catch { continue; }
    if (m.id !== undefined && pending.has(m.id)) {
      const { resolve, reject } = pending.get(m.id); pending.delete(m.id);
      m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);
    }
  }
});
let idc = 0;
const rpc = (method, params, ms = 90000) => new Promise((resolve, reject) => {
  const id = ++idc; pending.set(id, { resolve, reject });
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
  setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error("timeout " + method)); } }, ms);
});
const notify = (method, params) => child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method, params }) + "\n");
const txt = r => (r?.content || []).map(c => c.text || "").join("\n");

async function main() {
  await rpc("initialize", { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "deploy", version: "1" } });
  notify("notifications/initialized", {});
  const tools = (await rpc("tools/list", {})).tools || [];
  const exact = n => tools.find(t => t.name === n);
  const call = (name, args) => rpc("tools/call", { name, arguments: args || {} });
  const listT = exact("hosting_listWebsitesV1");
  const deployT = exact("hosting_deployStaticWebsite");

  const listResult = txt(await call(listT.name, {}));
  console.log("LIST:", listResult);
  if (!listResult.includes(DOMAIN)) {
    throw new Error("El dominio " + DOMAIN + " no aparece en hosting_listWebsitesV1 — no se puede desplegar directamente.");
  }
  state.domain = DOMAIN;
  saveState();

  console.log("DEPLOY:", txt(await call(deployT.name, { domain: DOMAIN, archivePath: ZIP })));
  console.log("DONE_URL: https://" + DOMAIN + "/");
}
main().then(() => { child.kill(); process.exit(0); })
     .catch(e => { console.error("FATAL:", e.message); child.kill(); process.exit(1); });
