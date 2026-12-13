import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdir } from "node:fs/promises";
const require = createRequire(resolve("frontend/package.json"));
const { chromium, expect } = require("@playwright/test");
const browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH });
await mkdir("docs/screenshots", { recursive: true });
const base = process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000";
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto(base);
  await expect(page.locator(".hero-photo .motion-media")).toHaveCSS("transform", "none");
  await page.screenshot({ path: "docs/screenshots/hero-desktop.png" });
  const story = page.getByRole("region", { name: "The organizer, in detail" });
  await story.getByRole("button", { name: /Details/ }).click();
  await expect(story.locator('.story-photo[data-current="true"]')).toHaveCSS("clip-path", "none");
  await page.waitForTimeout(1000);
  await page.mouse.move(1400, 950);
  await page.screenshot({ path: "docs/screenshots/organizer-story-desktop.png" });
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await mobile.goto(base);
  const mobileStory = mobile.getByRole("region", { name: "The organizer, in detail" });
  await mobileStory.getByRole("button", { name: /Details/ }).click();
  await expect(mobileStory.locator('.story-photo[data-current="true"]')).toHaveCSS("clip-path", "none");
  await mobileStory.locator(".story-photo-frame").evaluate(node => window.scrollTo({top: scrollY + node.getBoundingClientRect().top - 90, behavior: "instant"}));
  await mobile.screenshot({ path: "docs/screenshots/organizer-story-mobile.png" });
  console.log("Captured desktop hero and desktop/mobile detail chapters.");
} finally { await browser.close(); }
