import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdir, writeFile } from "node:fs/promises";
const require = createRequire(resolve("frontend/package.json"));
const { default: lighthouse } = await import(pathToFileURL(require.resolve("lighthouse")).href);
const { launch } = await import(pathToFileURL(require.resolve("chrome-launcher")).href);
await mkdir("docs/audits", { recursive: true });
const chrome = await launch({ chromePath: process.env.CHROME_PATH, chromeFlags: ["--headless", "--no-sandbox"] });
try {
  for (const mode of ["desktop", "mobile"]) {
    const result = await lighthouse(process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000", { port: chrome.port, logLevel: "error", output: ["html", "json"], onlyCategories: ["performance", "accessibility", "best-practices", "seo"], ...(mode === "desktop" ? { preset: "desktop" } : {}) });
    await writeFile(`docs/audits/home-${mode}.html`, result.report[0]);
    await writeFile(`docs/audits/home-${mode}.json`, result.report[1]);
    console.log(JSON.stringify({ mode, scores: Object.fromEntries(Object.entries(result.lhr.categories).map(([key, category]) => [key, Math.round(category.score * 100)])), lcp: result.lhr.audits["largest-contentful-paint"].numericValue, cls: result.lhr.audits["cumulative-layout-shift"].numericValue, tbt: result.lhr.audits["total-blocking-time"].numericValue }));
  }
} finally { await chrome.kill(); }
