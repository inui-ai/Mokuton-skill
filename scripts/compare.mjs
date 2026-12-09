// Usage: node scripts/compare.mjs <source-url> <local-url> [widths...] [--out <dir>] [--threshold 0.02]
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const args = process.argv.slice(2);
let outDir = "docs/research/_compare";
let threshold = 0.02;
const urls = [];
const widths = [];
let i = 0;
while (i < args.length) {
  const a = args[i];
  if (a === "--out") { outDir = args[++i]; i++; continue; }
  if (a === "--threshold") { threshold = parseFloat(args[++i]); i++; continue; }
  if (/^\d+$/.test(a)) { widths.push(parseInt(a, 10)); i++; continue; }
  urls.push(a); i++;
}
if (urls.length < 2) {
  console.error("Usage: node scripts/compare.mjs <source-url> <local-url> [widths...] [--out <dir>] [--threshold 0.02]");
  process.exit(1);
}
const [sourceUrl, localUrl] = urls;
const widthsToUse = widths.length ? widths : [390, 768, 1280, 1920];

fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const results = [];

for (const width of widthsToUse) {
  const height = Math.round(width * 0.75) + 200;
  const page = await browser.newPage({ viewport: { width, height } });

  const capture = async (url) => {
    await page.goto(url, { waitUntil: "networkidle" });
    // wait for fonts
    await page.evaluate(() => document.fonts.ready);
    // settle animations
    await page.waitForTimeout(1500);
    return await page.screenshot({ fullPage: true });
  };

  const srcBuf = await capture(sourceUrl);
  const locBuf = await capture(localUrl);
  await page.close();

  const srcPng = PNG.sync.read(srcBuf);
  const locPng = PNG.sync.read(locBuf);

  // normalize dimensions to the smaller
  const w = Math.min(srcPng.width, locPng.width);
  const h = Math.min(srcPng.height, locPng.height);

  const crop = (png) => {
    if (png.width === w && png.height === h) return png;
    const out = new PNG({ width: w, height: h });
    PNG.bitblt(png, out, 0, 0, w, h, 0, 0);
    return out;
  };
  const s = crop(srcPng);
  const l = crop(locPng);

  const diff = new PNG({ width: w, height: h });
  const diffPixels = pixelmatch(s.data, l.data, diff.data, w, h, { threshold: 0.1 });
  const total = w * h;
  const pct = (diffPixels / total) * 100;

  const slug = `w${width}`;
  fs.writeFileSync(path.join(outDir, `${slug}-source.png`), PNG.sync.write(s));
  fs.writeFileSync(path.join(outDir, `${slug}-local.png`), PNG.sync.write(l));
  fs.writeFileSync(path.join(outDir, `${slug}-diff.png`), PNG.sync.write(diff));

  // side-by-side
  const gap = 20;
  const side = new PNG({ width: w * 3 + gap * 2, height: h });
  // fill white
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < side.width; x++) {
      const idx = (y * side.width + x) * 4;
      side.data[idx] = 255; side.data[idx + 1] = 255; side.data[idx + 2] = 255; side.data[idx + 3] = 255;
    }
  }
  PNG.bitblt(s, side, 0, 0, w, h, 0, 0);
  PNG.bitblt(l, side, 0, 0, w, h, w + gap, 0);
  PNG.bitblt(diff, side, 0, 0, w, h, (w + gap) * 2, 0);
  fs.writeFileSync(path.join(outDir, `${slug}-sidebyside.png`), PNG.sync.write(side));

  const pass = pct <= threshold * 100;
  results.push({ width, diffPixels, pct: pct.toFixed(2), pass });
  console.log(`${width}px: ${pct.toFixed(2)}% diff (${diffPixels}/${total}) ${pass ? "PASS" : "FAIL"}`);
}

await browser.close();

console.log("\nSummary:");
for (const r of results) console.log(`  ${r.width}px: ${r.pct}% ${r.pass ? "PASS" : "FAIL"}`);
const allPass = results.every((r) => r.pass);
console.log(allPass ? "\nAll viewports pass." : "\nSome viewports exceed threshold.");
process.exit(allPass ? 0 : 1);