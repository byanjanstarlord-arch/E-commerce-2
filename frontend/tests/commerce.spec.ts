import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

test("editorial homepage, working navigation and backend category filters", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Everyday objects.");
  await expect(page.getByRole("link", { name: "Explore Modular Desk Organizer", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Explore collection", exact: true }).click();
  await expect(page).toHaveURL(/\/shop/);
  await expect(page.locator(".catalog-grid .product-card")).toHaveCount(8);
  await page.getByLabel("Category", { exact: true }).selectOption("everyday-carry");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(page).toHaveURL(/category=everyday-carry/);
  await expect(page.locator(".catalog-grid .product-card")).toHaveCount(1);
  await page.getByRole("link", { name: "Clear filters" }).click();
  await page.getByLabel("Search objects").fill("impossible-object-query");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(page.getByRole("heading", { name: "A little too specific?" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("guest product, persistent bag, quantity, wishlist and validated demo checkout", async ({ page }) => {
  await page.goto("/products/minimalist-notebook");
  await page.getByRole("button", { name: "Save for later" }).click();
  await page.locator(".product-purchase").getByRole("button", { name: "Add to bag", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Your bag" })).toBeVisible();
  await page.getByRole("button", { name: "Increase The Everyday Notebook quantity" }).click();
  await expect(page.getByRole("dialog").locator(".quantity>span")).toHaveText("2");
  await page.getByRole("button", { name: "Close your bag" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Open bag, 2 items" }).click();
  await expect(page.getByRole("dialog").locator(".quantity>span")).toHaveText("2");
  await page.getByRole("link", { name: "Continue to checkout" }).click();
  await page.getByRole("button", { name: "Review demonstration checkout" }).click();
  await expect(page.getByText("Enter a valid 6-digit PIN code.")).toBeVisible();
  await page.getByLabel("Email address", { exact: true }).fill("sample@example.com");
  await page.getByLabel("Full name").fill("Aditi Rao");
  await page.getByLabel("Mobile number").fill("9876543210");
  await page.getByLabel("Street & building address").fill("12 Studio Road");
  await page.getByLabel("City", { exact: true }).fill("Bengaluru");
  await page.getByLabel("PIN code", { exact: true }).fill("560001");
  await page.getByLabel("State / union territory").selectOption("Karnataka");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Review demonstration checkout" }).click();
  await expect(page.getByRole("status").filter({ hasText: "no charge or paid order has been created" })).toBeVisible();
  await page.goto("/wishlist");
  await expect(page.locator(".catalog-grid .product-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Unsave The Everyday Notebook" }).click();
  await expect(page.getByRole("heading", { name: "Keep something in mind." })).toBeVisible();
  await page.goto("/cart");
  await page.getByRole("button", { name: "Remove The Everyday Notebook" }).click();
  await expect(page.getByRole("heading", { name: "A little room for possibility." })).toBeVisible();
});

test("studio validates option rules, saves, restores and updates configured cart lines", async ({ page }) => {
  await page.goto("/studio/modular-desk-organizer");
  await page.getByRole("button", { name: "Walnut" }).click();
  await expect(page.getByRole("button", { name: "Brushed" })).toBeDisabled();
  await page.getByRole("button", { name: "Extended" }).click();
  await expect(page.locator(".studio-price strong")).toHaveText("₹4,790");
  await page.getByRole("button", { name: "Save this configuration" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Configuration saved" })).toBeVisible();
  await page.getByRole("button", { name: "Add your design to bag" }).click();
  await expect(page.getByRole("dialog", { name: "Your bag" })).toBeVisible();
  await expect(page.getByRole("dialog").getByText("Olive / walnut / matte / extended / balanced")).toBeVisible();
  await page.getByRole("link", { name: "Edit configuration" }).click();
  await expect(page.getByRole("button", { name: "Walnut" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Standard" }).click();
  await page.getByRole("button", { name: "Update your bag" }).click();
  await expect(page.getByRole("dialog").getByText("₹4,190", { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "Close your bag" }).click();
  await page.goto("/account");
  await expect(page.getByRole("link", { name: "Return to the studio" })).toBeVisible();
});

test("registration reconciles guest cart, profile, address book, logout and returning account", async ({ page }) => {
  const email = `browser-${Date.now()}@example.com`;
  await page.goto("/products/magnetic-cable-organizer");
  await page.locator(".product-purchase").getByRole("button", { name: "Add to bag", exact: true }).click();
  await page.getByRole("button", { name: "Close your bag" }).click();
  await page.goto("/account");
  await page.getByRole("tab", { name: "Create an account" }).click();
  await page.getByLabel("Your name", { exact: true }).fill("Aditi Rao");
  await page.getByLabel("Email address", { exact: true }).fill(email);
  await page.getByLabel(/Password/).fill("IntentionalObjects!82");
  await page.getByRole("button", { name: "Create your account" }).click();
  await expect(page.getByRole("heading", { name: "Welcome back, Aditi Rao." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open bag, 1 items" })).toBeVisible();
  await page.getByRole("button", { name: "Add an address" }).click();
  await page.getByLabel("Full name").fill("Aditi Rao");
  await page.getByLabel("Mobile number").fill("9876543210");
  await page.getByLabel("Street & building address").fill("12 Studio Road");
  await page.getByLabel("City", { exact: true }).fill("Bengaluru");
  await page.getByLabel("PIN code", { exact: true }).fill("560001");
  await page.getByLabel("State / union territory").selectOption("Karnataka");
  await page.getByRole("button", { name: "Save address" }).click();
  await expect(page.locator(".address-card")).toContainText("560001");
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
  await page.getByLabel("Email address", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill("IntentionalObjects!82");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.locator(".address-card")).toContainText("560001");
  await expect(page.getByRole("button", { name: "Open bag, 1 items" })).toBeVisible();
});

test("newsletter consent, contact feedback and search dialog keyboard focus", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search products" }).click();
  const dialog = page.getByRole("dialog", { name: "Find your next everyday object." });
  await expect(dialog).toBeVisible();
  await page.getByLabel("Search the collection").fill("notebook");
  await page.getByLabel("Search the collection").press("Enter");
  await expect(page).toHaveURL(/q=notebook/);
  await page.goto("/");
  await page.getByLabel("Email address", { exact: true }).fill("newsletter-test@example.com");
  await page.getByRole("button", { name: "Subscribe to studio letters" }).click();
  await expect(page.getByText("Please agree to receive studio letters.")).toBeVisible();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Subscribe to studio letters" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Your consent has been saved" })).toBeVisible();
  await page.goto("/contact");
  await page.getByLabel("Your name").fill("Aditi Rao");
  await page.getByLabel("Email address").fill("contact-test@example.com");
  await page.getByLabel("What’s on your mind?").fill("A demonstration inquiry about the organizer materials.");
  await page.getByRole("button", { name: "Send your message" }).click();
  await expect(page.getByRole("status").filter({ hasText: "message has been saved" })).toBeVisible();
});

test("responsive widths, mobile navigation, reduced motion and accessibility", async ({ page }) => {
  await mkdir("../docs/screenshots", { recursive: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: width < 768 ? 850 : 1000 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
    await page.screenshot({ path: `../docs/screenshots/home-${width}.png`, fullPage: true });
    if (width === 375) {
      await page.getByRole("button", { name: "Open navigation menu" }).click();
      await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Shop", exact: true }).click();
      await expect(page.locator(".catalog-grid .product-card")).toHaveCount(8);
    }
    for (const path of ["/shop", "/studio/modular-desk-organizer", "/products/modular-desk-organizer"]) {
      await page.goto(path);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
    }
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const path of ["/", "/shop", "/products/modular-desk-organizer", "/studio/modular-desk-organizer", "/account", "/contact"]) {
    await page.goto(path);
    // Dynamic route metadata streams with the page; audit the settled document.
    await expect(page).toHaveTitle(/OBJECTORY STUDIO/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // Price validation changes disabled-control styles; audit its settled state.
    if (path.startsWith("/studio/")) await expect(page.getByRole("button", { name: "Save this configuration" })).toBeEnabled();
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(result.violations, `${path}: ${JSON.stringify(result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })))}`).toEqual([]);
  }
});
