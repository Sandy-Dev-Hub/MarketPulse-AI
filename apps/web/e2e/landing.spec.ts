import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-390", width: 390, height: 844 },
];

for (const vp of VIEWPORTS) {
  test(`landing page renders cleanly without overflow or console errors at ${vp.name}`, async ({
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
    await page.goto("/");

    await expect(page.getByText("Beyond Numbers. Into Intelligence.")).toBeVisible();
    await expect(page.getByText("How MarketPulse thinks")).toBeVisible();
    await expect(page.getByText("Seven Modules. One Terminal.")).toBeVisible();
    await expect(page.getByText("Hypothetical, not a forecast")).toBeVisible();
    await expect(page.getByText("Educational use only. Not investment advice.")).toBeVisible();

    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });
}

test("landing page what-if slider updates simulated portfolio value", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  const slider = page.locator("#what-if-slider");
  await slider.focus();
  await slider.press("ArrowRight");
  await expect(page.getByText("₹10,10,000")).toBeVisible();
});
