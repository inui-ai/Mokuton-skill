// Usage: node scripts/download-assets.mjs manifest.json
// manifest.json: { "https://example.com/img.png": "public/sites/site/img.png" }
import fs from "node:fs";
import path from "node:path";

const manifestPath = process.argv[2];
if (!manifestPath) {
  console.error("Usage: node scripts/download-assets.mjs <manifest.json>");
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

for (const [url, dest] of Object.entries(manifest)) {
  const dir = path.dirname(dest);
  fs.mkdirSync(dir, { recursive: true });
  const res = await fetch(url);
  if (!res.ok) {
    console.error(`FAIL ${res.status} ${url}`);
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  console.log(`OK ${url} -> ${dest} (${buf.length} bytes)`);
}