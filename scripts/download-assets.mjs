// Usage: node scripts/download-assets.mjs manifest.json
// manifest.json: { "https://example.com/img.png": "public/sites/site/img.png" }
//
// Checks the response content-type and the downloaded file's magic bytes.
// If the destination extension does not match the detected type, prints a
// warning with the suggested extension. Exits non-zero if any download fails.
import fs from "node:fs";
import path from "node:path";

const manifestPath = process.argv[2];
if (!manifestPath) {
  console.error("Usage: node scripts/download-assets.mjs <manifest.json>");
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

function detectType(buf, contentType) {
  if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: ".png", mime: "image/png" };
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: ".jpg", mime: "image/jpeg" };
  }
  if (buf.length >= 6 && buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) {
    return { ext: ".gif", mime: "image/gif" };
  }
  if (buf.length >= 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
    return { ext: ".webp", mime: "image/webp" };
  }
  if (buf.length >= 12 && buf.toString("ascii", 4, 8) === "ftyp") {
    const brand = buf.toString("ascii", 8, 12);
    if (brand === "avif" || brand === "avis") return { ext: ".avif", mime: "image/avif" };
  }
  const head = buf.toString("utf8", 0, Math.min(buf.length, 256)).trim().toLowerCase();
  if (head.startsWith("<svg") || (head.startsWith("<?xml") && head.includes("<svg"))) {
    return { ext: ".svg", mime: "image/svg+xml" };
  }
  if (contentType) {
    const ct = contentType.split(";")[0].trim().toLowerCase();
    const map = {
      "image/png": ".png",
      "image/jpeg": ".jpg",
      "image/jpg": ".jpg",
      "image/gif": ".gif",
      "image/webp": ".webp",
      "image/avif": ".avif",
      "image/svg+xml": ".svg",
      "text/css": ".css",
      "application/javascript": ".js",
      "text/javascript": ".js",
      "application/json": ".json",
      "text/html": ".html",
      "text/plain": ".txt",
    };
    if (map[ct]) return { ext: map[ct], mime: ct };
  }
  return null;
}

let failed = 0;
let mismatches = 0;

for (const [url, dest] of Object.entries(manifest)) {
  const dir = path.dirname(dest);
  fs.mkdirSync(dir, { recursive: true });
  try {
    const res = await fetch(url);
    if (!res.ok) {
      console.error(`FAIL ${res.status} ${url}`);
      failed++;
      continue;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(dest, buf);
    const contentType = res.headers.get("content-type") || "";
    const detected = detectType(buf, contentType);
    const destExt = path.extname(dest).toLowerCase();
    let note = `${buf.length} bytes`;
    if (detected) {
      note += `, detected ${detected.ext} (${detected.mime})`;
      if (destExt && detected.ext !== destExt) {
        mismatches++;
        const suggested = dest.slice(0, -destExt.length) + detected.ext;
        console.warn(`WARN ${url} -> ${dest}: content-type/magic bytes indicate ${detected.ext}, but destination uses ${destExt}. Suggested: ${suggested}`);
      }
    } else {
      console.warn(`WARN ${url} -> ${dest}: could not detect file type (content-type: ${contentType || "none"}).`);
    }
    console.log(`OK ${url} -> ${dest} (${note})`);
  } catch (err) {
    console.error(`FAIL ${url}: ${err.message}`);
    failed++;
  }
}

if (failed > 0) {
  console.error(`\n${failed} download(s) failed.`);
  process.exit(1);
}
if (mismatches > 0) {
  console.warn(`\n${mismatches} destination extension(s) did not match detected type.`);
}
console.log("\nAll downloads completed.");