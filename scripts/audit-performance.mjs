import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdir, writeFile } from "node:fs/promises";
const require = createRequire(resolve("frontend/package.json"));
const { default: lighthouse } = await import(pathToFileURL(require.resolve("lighthouse")).href);
const { default: desktopConfig } = await import(pathToFileURL(require.resolve("lighthouse/core/config/desktop-config.js")).href);
const { launch } = await import(pathToFileURL(require.resolve("chrome-launcher")).href);
await mkdir("docs/audits", { recursive: true });
const modes = process.env.LIGHTHOUSE_PROFILE ? [process.env.LIGHTHOUSE_PROFILE] : ["desktop", "mobile"];
if (modes.some(mode => !["desktop", "mobile"].includes(mode))) throw new Error("Unknown Lighthouse profile");
for (const mode of modes) {
  const chrome = await launch({ chromePath: process.env.CHROME_PATH, chromeFlags: ["--headless", "--no-sandbox"] });
  try {
    const result = await lighthouse(process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000", { port: chrome.port, logLevel: "error", output: ["html", "json"], onlyCategories: ["performance", "accessibility", "best-practices", "seo"] }, mode === "desktop" ? desktopConfig : undefined);
    if (result.lhr.configSettings.formFactor !== mode) throw new Error(`Expected ${mode} audit configuration`);
    await writeFile(`docs/audits/home-${mode}.html`, result.report[0].replace(/^[ \t]+$/gm, ""));
    await writeFile(`docs/audits/home-${mode}.json`, result.report[1]);
    console.log(JSON.stringify({ mode, scores: Object.fromEntries(Object.entries(result.lhr.categories).map(([key, category]) => [key, Math.round(category.score * 100)])), lcp: result.lhr.audits["largest-contentful-paint"].numericValue, cls: result.lhr.audits["cumulative-layout-shift"].numericValue, tbt: result.lhr.audits["total-blocking-time"].numericValue }));
  } finally { await chrome.kill(); }
}
