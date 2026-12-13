import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Exercise behavior across lifecycle boundaries, rather than counting internal tweens.
test("desktop story follows scroll, reveals detail imagery and preserves shopping links", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/lenis/);
  await expect(page.locator(".hero-photo")).toHaveCSS("clip-path", "none");
  const accessibility = await new AxeBuilder({ page }).withRules(["color-contrast", "label-content-name-mismatch"]).analyze();
  expect(accessibility.violations).toEqual([]);
  const story = page.getByRole("region", { name: "The organizer, in detail" });
  const details = story.getByRole("button", { name: /Details/ });
  const chapter = story.locator('[data-chapter="1"]');
  await chapter.evaluate(node => window.scrollTo({ top: window.scrollY + node.getBoundingClientRect().top - window.innerHeight * 0.45, behavior: "instant" }));
  await expect(details).toHaveAttribute("aria-pressed", "true");
  const photo = story.locator('.story-photo[data-current="true"]');
  await expect(photo).toHaveCSS("opacity", "1");
  await expect(photo).toHaveCSS("clip-path", "none");
  await expect(photo.locator("img")).toHaveAttribute("src", /detail/);
  await details.click();
  await expect.poll(() => chapter.evaluate(node => {
    const box = node.getBoundingClientRect();
    return (box.top + box.height / 2) / window.innerHeight;
  })).toBeCloseTo(0.55, 1);
  await expect(details).toHaveAttribute("aria-pressed", "true");
  await expect(photo.locator("img")).toHaveAttribute("src", /detail/);
  await story.getByRole("button", { name: /Personalize/ }).click();
  await expect(story.getByRole("button", { name: /Personalize/ })).toHaveAttribute("aria-pressed", "true");
  await story.getByRole("link", { name: "Explore the studio" }).click();
  await expect(page.getByRole("button", { name: "Add your design to bag" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("hover, live motion preferences, dialogs and repeated routes clean up correctly", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/");
  const card = page.locator(".featured-grid .product-card").first();
  await card.hover();
  await expect(card.locator(".card-alternate")).toHaveCSS("opacity", "1");
  await expect(card.getByRole("button", { name: "Add to bag", exact: true })).toBeVisible();
  const frame = await card.locator(".product-card-image").boundingBox();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  await expect(card.locator(".card-media")).toHaveCSS("transform", "none");
  await expect(card.locator(".card-alternate")).toHaveCSS("opacity", "0");
  await expect(page.locator(".hero-copy")).toHaveCSS("transform", "none");
  await expect(page.locator(".category-section .motion-line-inner")).toHaveCSS("transform", "none");
  expect(await card.locator(".product-card-image").boundingBox()).toEqual(frame);
  await card.getByRole("button", { name: "Add to bag", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Your bag" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(card.getByRole("button", { name: "Add to bag", exact: true })).toBeFocused();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveClass(/lenis/);
  await card.hover();
  await expect(card.locator(".card-alternate")).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "Search products" }).click();
  await expect(page.locator("html")).toHaveClass(/lenis-stopped/);
  await page.keyboard.press("Escape");
  await expect(page.locator("html")).not.toHaveClass(/lenis-stopped/);
  for (let index = 0; index < 3; index++) {
    await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Shop", exact: true }).click();
    await expect(page.locator(".catalog-grid .product-card")).toHaveCount(8);
    await page.getByRole("link", { name: "Objectory Studio home" }).click();
    await expect(page.locator('[data-motion-scope="home"]')).toHaveCount(1);
    await expect(page.locator(".hero-photo")).toHaveCSS("clip-path", "none");
  }
  expect(errors).toEqual([]);
});

test.describe("native touch motion", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("story chapters keep their layout and gallery controls remain usable", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("html")).not.toHaveClass(/lenis/);
    const story = page.getByRole("region", { name: "The organizer, in detail" });
    await story.scrollIntoViewIfNeeded();
    const size = await story.boundingBox();
    await story.getByRole("button", { name: /Details/ }).click();
    await expect(story.getByRole("heading", { name: "Look a little closer." })).toBeVisible();
    await expect(story.getByRole("heading", { name: "A place for everything." })).not.toBeVisible();
    await expect(story.locator('.story-photo[data-current="true"]')).toHaveCSS("clip-path", "none");
    await story.getByRole("button", { name: /Personalize/ }).click();
    await expect(story.getByRole("heading", { name: "Make it your own." })).toBeVisible();
    expect((await story.boundingBox())?.height).toBe(size?.height);
    await expect(page.locator(".pin-spacer")).toHaveCount(0);
    await story.getByRole("link", { name: "Meet the organizer" }).click();
    const main = page.getByRole("button", { name: "Enlarge Modular Desk Organizer image" });
    await page.getByRole("button", { name: "View image 2" }).click();
    await expect(main.locator("img")).toHaveAttribute("src", /detail/);
    await expect(main.locator(".gallery-media")).toHaveCSS("clip-path", "none");
    await page.getByRole("button", { name: "View image 1" }).click();
    await main.click();
    await expect(page.getByRole("dialog", { name: "Modular Desk Organizer" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(main).toBeFocused();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  });
});
