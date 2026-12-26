import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const button = (p: Page, name: string | RegExp) =>
  p.getByRole("button", { name, exact: typeof name === "string" });
async function check(p: Page) {
  const { violations } = await new AxeBuilder({ page: p })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.map((v) => [v.id, v.nodes[0].target])).toEqual([]);
}
test("chat, context, preferences, saving and deleting", async ({ page: p }) => {
  await p.goto("/");
  await button(p, "Hide sidebar").click();
  await button(p, "Show sidebar").click();
  await button(p, "Brand sources").click();
  await p.keyboard.press("Escape");
  await button(p, "Dark theme").click();
  await check(p);
  await button(p, "Light theme").click();
  await button(p, "Filters").click();
  const d = p.getByRole("dialog");
  await d.getByLabel("Max price").fill("4000");
  await button(p, "Reset").click();
  await d.getByLabel("Category").selectOption("Headphones");
  await button(p, "Apply filters").click();
  await p.getByLabel("Shopping question").fill("Travel under ₹5,000");
  await p.getByLabel("Shopping question").press("Enter");
  await expect(p.locator(".card")).toHaveCount(3);
  await expect(p.locator(".card h3").first()).toHaveText(
    "boAt Rockerz Plus 450 ANC",
  );
  await button(p, "Save Rockerz Plus 450 ANC").click();
  await button(p, "Helpful").click();
  await expect(button(p, "Helpful")).toHaveAttribute("aria-pressed", "true");
  await button(p, "Not helpful").click();
  await button(p, "Copy answer").click();
  await button(p, "Regenerate").click();
  await expect(p.locator("section")).toHaveCount(1);
  await button(p, "Compare these").click();
  await expect(p.getByRole("table")).toBeVisible();
  await check(p);
  const exportFile = p.waitForEvent("download");
  await button(p, "Export chat").click();
  expect((await exportFile).suggestedFilename()).toBe("ShopMind-chat.txt");
  await button(p, "New chat").click();
  await p.reload();
  await p.getByLabel("Search chats").fill("zzzz");
  await expect(p.getByText("No matching chats")).toBeVisible();
  await p.getByLabel("Search chats").fill("travel");
  await p.locator(".history button").first().click();
  await expect(p.getByRole("table")).toBeVisible();
  await button(p, "Delete chat").click();
  await button(p, "Cancel").click();
  await button(p, "Delete chat").click();
  await button(p, "Confirm").click();
  await button(p, /Wishlist/).click();
  await expect(p.locator(".card")).toHaveCount(1);
  await button(p, "Save Rockerz Plus 450 ANC").click();
  await button(p, "Browse all products").click();
  await expect(p.locator(".card")).toHaveCount(14);
});
test("catalog search, filters, comparison and cleanup", async ({ page: p }) => {
  await p.goto("/");
  await button(p, "View all").click();
  await p.getByLabel("Search products").fill("JBL");
  await expect(p.locator(".card")).toHaveCount(2);
  await p.getByLabel("Search products").fill("");
  await p.getByLabel("Brand").selectOption("boAt");
  await p.getByLabel("Specification").selectOption("ANC");
  await p.getByLabel("Max price").fill("4000");
  await expect(p.locator(".card")).toHaveCount(1);
  await button(p, "Reset filters").click();
  await p.getByLabel("Category").selectOption("Laptops");
  await check(p);
  await p.locator(".card button.outline").nth(0).click();
  await p.locator(".card button.outline").nth(1).click();
  await button(p, "Compare (2)").click();
  await expect(p.getByRole("table")).toBeVisible();
  await p.locator("table button").first().click();
  await button(p, "Vivobook 15").click();
  await button(p, "Explore products").click();
  await button(p, "Clear comparison").click();
  await button(p, "Settings").click();
  await p.getByLabel("Answer style").selectOption("Expert");
  await p.getByRole("checkbox").first().uncheck();
  await button(p, "Erase local data").click();
  await button(p, "Confirm").click();
  await expect(button(p, /Wishlist/)).toContainText("0");
});
test("mobile, language, help, cancellation and network fallback", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto("/");
  await button(p, "Sneakers").click();
  await expect(p.locator(".card")).toHaveCount(3);
  await button(p, "Open navigation").click();
  await button(p, "Order & return help").click();
  await button(p, "Check refund status").click();
  await p.getByLabel("Response language").selectOption("తెలుగు");
  await button(p, "Send question").click();
  await expect(p.locator("section > p")).toContainText("రీఫండ్");
  await p.getByLabel("Shopping question").fill("Travel headphones under ₹5000");
  await button(p, "Send question").click();
  await expect(p.locator(".card")).toHaveCount(3);
  await button(p, "Compare these").click();
  await expect(p.getByRole("table")).toBeVisible();
  await expect(p.locator("header")).toBeInViewport({ ratio: 1 });
  expect(await p.evaluate(() => window.scrollY)).toBe(0);
  await button(p, "Open navigation").click();
  await button(p, "New chat").click();
  await p.route("**/api/chat", async (route) => {
    await new Promise((r) => setTimeout(r, 1000));
    await route.abort().catch(() => {});
  });
  await p.getByLabel("Shopping question").fill("Laptops");
  await button(p, "Send question").click();
  await button(p, "Stop generation").click();
  await expect(p.locator("section")).toHaveCount(0);
  await p.getByLabel("Response language").selectOption("हिन्दी");
  await p.getByLabel("Shopping question").fill("लैपटॉप");
  await button(p, "Send question").click();
  await expect(p.locator(".author").last()).toContainText("Offline");
  await expect(p.locator("section > p").last()).toContainText("कमी");
  await button(p, "Open navigation").click();
  await button(p, "New chat").click();
  for (const width of [320, 390, 768, 820, 1024, 1440]) {
    await p.setViewportSize({ width, height: 840 });
    expect(
      await p.locator("main").evaluate((e) => e.scrollWidth - e.clientWidth),
    ).toBeLessThanOrEqual(1);
  }
});

test("official links, reviewed variants, MRP and no reuse of demo wishlist IDs", async ({
  page: p,
}) => {
  await p.addInitScript(() =>
    localStorage.setItem(
      "shopmind.v3",
      JSON.stringify({ saved: ["h1"], compare: [], chats: [] }),
    ),
  );
  await p.goto("/");
  await expect(button(p, /Wishlist/)).toContainText("0");
  await button(p, "Brand sources").click();
  await expect(p.getByRole("dialog")).toContainText("in.jbl.com");
  await p.keyboard.press("Escape");
  await button(p, "Explore").click();
  await expect(p.locator(".card a.brandlink")).toHaveCount(14);
  await p.getByLabel("Search products").fill("FX607VB-RL087WS");
  await expect(p.locator(".card h3")).toHaveText("ASUS TUF Gaming F16");
  await expect(p.locator("time")).toHaveAttribute(
    "datetime",
    /^20\d\d-\d\d-\d\d$/,
  );
  await expect(p.locator(".price")).toContainText("MRP");
  const link = p.getByRole("link", { name: /View on ASUS/ });
  await expect(link).toHaveAttribute(
    "href",
    "https://in.store.asus.com/gaming-laptop-asus-tuf-gaming-f16-fx607vb-rl087ws.html",
  );
  await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  await p
    .context()
    .route("https://in.store.asus.com/**", (route) =>
      route.fulfill({ status: 200, body: "External navigation fixture" }),
    );
  const popup = p.waitForEvent("popup");
  await link.click();
  const tab = await popup;
  expect(tab.url()).toBe(await link.getAttribute("href"));
  expect(await tab.evaluate(() => window.opener === null)).toBe(true);
  await tab.close();
  await button(p, "New chat").click();
  await p
    .getByLabel("Shopping question")
    .fill("Compare JBL Tune 520BT vs boAt Rockerz Plus 450 ANC");
  await button(p, "Send question").click();
  await expect(p.locator("table .brandlink")).toHaveCount(2);
  await expect(p.locator("table time")).toHaveCount(2);
});
