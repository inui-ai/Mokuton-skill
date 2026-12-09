// Usage: node scripts/health-check.mjs [base-url] [route ...]
// If no routes are given, they are discovered from src/app.
// Example: node scripts/health-check.mjs http://localhost:3000
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

function discoverRoutes(appDir = "src/app") {
  const routes = [];
  const walk = (dir, segments) => {
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        const seg = /^\(.*\)$/.test(entry.name) ? [] : [entry.name];
        walk(full, segments.concat(seg));
      } else if (/^page\.(tsx|ts|jsx|js)$/.test(entry.name)) {
        if (segments.some((s) => s.includes("[") || s.includes("]"))) return;
        const route = "/" + segments.join("/");
        routes.push(route === "/" ? "/" : route.replace(/\/+$/, ""));
      }
    }
  };
  walk(appDir, []);
  return [...new Set(routes)];
}

const args = process.argv.slice(2);
const baseUrl = args[0] && args[0].startsWith("http") ? args[0] : "http://localhost:3000";
const providedRoutes = args[0] && args[0].startsWith("http") ? args.slice(1) : (args.length ? args : []);
const routes = providedRoutes.length ? providedRoutes : discoverRoutes();
const widths = [390, 1280];

if (!routes.length) {
  console.error("No routes found.");
  process.exit(1);
}

const browser = await chromium.launch();
let failed = 0;

for (const route of routes) {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const failedRequests = [];
    const consoleErrors = [];
    page.on("requestfailed", (r) => failedRequests.push(r.url()));
    page.on("response", (r) => { if (r.status() >= 400) failedRequests.push(`${r.status()} ${r.url()}`); });
    page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });

    await page.goto(baseUrl + (route === "/" ? "/" : route), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1000);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    const missingImages = await page.evaluate(() =>
      Array.from(document.images)
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.src)
    );

    const issues = [];
    if (overflow) issues.push("horizontal overflow");
    if (failedRequests.length) issues.push(`failed requests: ${failedRequests.length}`);
    if (consoleErrors.length) issues.push(`console errors: ${consoleErrors.length}`);
    if (missingImages.length) issues.push(`missing images: ${missingImages.length}`);

    const status = issues.length ? "FAIL" : "PASS";
    if (issues.length) failed++;
    console.log(`[${status}] ${route} @ ${width}px${issues.length ? " — " + issues.join("; ") : ""}`);
    if (failedRequests.length) failedRequests.forEach((u) => console.log(`      req: ${u}`));
    if (consoleErrors.length) consoleErrors.forEach((e) => console.log(`      err: ${e}`));
    if (missingImages.length) missingImages.forEach((u) => console.log(`      img: ${u}`));

    await page.close();
  }
}

await browser.close();
console.log(failed ? `\n${failed} failing checks.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);