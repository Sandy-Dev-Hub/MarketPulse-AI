import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-390", width: 390, height: 844 },
];

for (const vp of VIEWPORTS) {
  test(`checkpoint1 hero renders, captures screenshot, and reports FPS at ${vp.name}`, async ({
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

    await expect(page.getByText("Beyond")).toBeVisible();
    await expect(page.getByText("Intelligence.")).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId("hero-candles")).toBeVisible();
    await expect(page.getByText("Educational use only. Not investment advice.")).toBeVisible();

    // Wait ~1.2s for requestAnimationFrame FPS measurement
    await page.waitForTimeout(1300);
    const fps = await page.getByTestId("hero-candles").getAttribute("data-fps");
    console.log(`[${vp.name}] HeroCandles FPS: ${fps}`);

    await page.screenshot({
      path: `test-results/checkpointA/hero-${vp.name}.png`,
      fullPage: false,
    });

    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });
}

test("checkpoint1 hero nav Soon pills are disabled and What-If slider works", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  await expect(page.getByText("Radar").first()).toHaveAttribute("aria-disabled", "true");
  await expect(page.getByText("Time Machine").first()).toHaveAttribute("aria-disabled", "true");

  const slider = page.locator("#what-if-slider");
  await slider.focus();
  await slider.press("ArrowRight");
  await expect(page.getByText("₹10,10,000")).toBeVisible();
});
