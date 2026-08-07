import { readFileSync } from "node:fs";

const configPath = "C:\\Users\\Christian\\AppData\\Roaming\\xdg.config\\.wrangler\\config\\default.toml";
const raw = readFileSync(configPath, "utf-8");
const token = raw.match(/oauth_token\s*=\s*"([^"]+)"/)[1];

const res = await fetch("https://api.cloudflare.com/client/v4/zones?name=thepainters.es", {
  headers: { Authorization: `Bearer ${token}` },
});
const data = await res.json();
console.log(JSON.stringify(data, null, 2));
