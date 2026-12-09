// Usage: node scripts/compare.mjs <source-url> <local-url> [widths...] [--out <dir>] [--threshold 0.02]
//
// Limitations:
// - Captures full-page screenshots only. It does not capture pinned/scroll-linked
//   scenes reliably, and it does not capture hover, focus, or click states.
// - Animations are given a short settle time; complex motion may still differ.
// - Missing bottom content is counted as diff because images are padded to the
//   largest size with a magenta background instead of being cropped.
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

const HEIGHT_TOLERANCE = 0.05;
const PAD_COLOR = { r: 255, g: 0, b: 255 };

fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const results = [];

const scrollToLoad = async (page) => {
  await page.evaluate(async () => {
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const step = Math.max(window.innerHeight || 800, 400);
    let pos = 0;
    while (pos < document.body.scrollHeight) {
      window.scrollTo(0, pos);
      await sleep(80);
      pos += step;
    }
    window.scrollTo(0, document.body.scrollHeight);
    await sleep(300);
    window.scrollTo(0, 0);
    await sleep(300);
  });
};

const padTo = (png, w, h) => {
  if (png.width === w && png.height === h) return png;
  const out = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      out.data[idx] = PAD_COLOR.r;
      out.data[idx + 1] = PAD_COLOR.g;
      out.data[idx + 2] = PAD_COLOR.b;
      out.data[idx + 3] = 255;
    }
  }
  PNG.bitblt(png, out, 0, 0, png.width, png.height, 0, 0);
  return out;
};

for (const width of widthsToUse) {
  const height = Math.round(width * 0.75) + 200;
  const page = await browser.newPage({ viewport: { width, height } });

  const capture = async (url) => {
    await page.goto(url, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await scrollToLoad(page);
    await page.waitForTimeout(1500);
    return await page.screenshot({ fullPage: true });
  };

  const srcBuf = await capture(sourceUrl);
  const locBuf = await capture(localUrl);
  await page.close();

  const srcPng = PNG.sync.read(srcBuf);
  const locPng = PNG.sync.read(locBuf);

  const w = Math.max(srcPng.width, locPng.width);
  const h = Math.max(srcPng.height, locPng.height);

  const s = padTo(srcPng, w, h);
  const l = padTo(locPng, w, h);

  const diff = new PNG({ width: w, height: h });
  const diffPixels = pixelmatch(s.data, l.data, diff.data, w, h, { threshold: 0.1 });
  const total = w * h;
  const pct = (diffPixels / total) * 100;

  const heightDiff = Math.abs(srcPng.height - locPng.height);
  const heightPct = srcPng.height ? (heightDiff / srcPng.height) * 100 : 0;
  const heightFail = heightPct > HEIGHT_TOLERANCE * 100;

  const slug = `w${width}`;
  fs.writeFileSync(path.join(outDir, `${slug}-source.png`), PNG.sync.write(s));
  fs.writeFileSync(path.join(outDir, `${slug}-local.png`), PNG.sync.write(l));
  fs.writeFileSync(path.join(outDir, `${slug}-diff.png`), PNG.sync.write(diff));

  // side-by-side
  const gap = 20;
  const side = new PNG({ width: w * 3 + gap * 2, height: h });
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

  const pixelPass = pct <= threshold * 100;
  const pass = pixelPass && !heightFail;
  results.push({ width, diffPixels, pct: pct.toFixed(2), srcHeight: srcPng.height, locHeight: locPng.height, heightDiff, heightPct: heightPct.toFixed(2), pass, heightFail });
  console.log(`${width}px: ${pct.toFixed(2)}% diff (${diffPixels}/${total}) ${pass ? "PASS" : "FAIL"}`);
  console.log(`  height: source=${srcPng.height}px local=${locPng.height}px diff=${heightDiff}px (${heightPct.toFixed(2)}% of source)${heightFail ? " — FAIL: height difference exceeds 5% tolerance" : ""}`);
}

await browser.close();

console.log("\nSummary:");
for (const r of results) {
  console.log(`  ${r.width}px: ${r.pct}% ${r.pass ? "PASS" : "FAIL"} (source ${r.srcHeight}px vs local ${r.locHeight}px, diff ${r.heightDiff}px)`);
}
const allPass = results.every((r) => r.pass);
console.log(allPass ? "\nAll viewports pass." : "\nSome viewports exceed threshold or height tolerance.");
process.exit(allPass ? 0 : 1);