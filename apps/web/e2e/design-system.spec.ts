import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-390", width: 390, height: 844 },
];

for (const vp of VIEWPORTS) {
  test(`design-system renders without overflow or console errors at ${vp.name}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => {
      errors.push(err.message);
    });

    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto("/design-system");

    await expect(page.getByText("MarketPulse AI Design Language")).toBeVisible();
    await expect(page.getByText("Sample data").first()).toBeVisible();

    // Check zero horizontal overflow
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });
}

test("PillTabs and GlassTable keyboard navigation and expand/collapse", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/design-system");

  // PillTabs ArrowRight keyboard navigation
  const nseTab = page.getByRole("tab", { name: "NSE" });
  const bseTab = page.getByRole("tab", { name: "BSE" });
  await nseTab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(bseTab).toHaveAttribute("aria-selected", "true");

  // GlassTable expand/collapse ("See more details" -> "Show fewer details")
  const seeMoreBtn = page.getByRole("button", { name: /See more details/i }).first();
  await expect(seeMoreBtn).toBeVisible();
  await seeMoreBtn.click();
  await expect(page.getByRole("button", { name: /Show fewer details/i }).first()).toBeVisible();

  // GlassTable column keyboard navigation
  const xgbHeaderBtn = page.getByRole("button", { name: /XGBoost/i });
  await xgbHeaderBtn.focus();
  await expect(xgbHeaderBtn).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowLeft");
  const arimaHeaderBtn = page.getByRole("button", { name: /ARIMA/i });
  await expect(arimaHeaderBtn).toHaveAttribute("aria-pressed", "true");
});
