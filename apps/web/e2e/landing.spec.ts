import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-390", width: 390, height: 844 },
];

for (const vp of VIEWPORTS) {
  test(`checkpointB landing sections render without overflow or console errors at ${vp.name}`, async ({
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

    await expect(page.getByRole("heading", { name: /Beyond Numbers\./i })).toBeVisible();
    await expect(page.getByText("Core Modules")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Beyond numbers", exact: true })).toBeVisible();
    await expect(page.getByText("Everything in One Terminal")).toBeVisible();
    await expect(page.getByText("Honest Walk-Forward Benchmarks")).toBeVisible();
    await expect(page.getByText("Educational use only. Not investment advice.")).toBeVisible();

    await page.waitForTimeout(1300);
    const fps = await page.getByTestId("hero-candles").getAttribute("data-fps");
    console.log(`[${vp.name}] HeroCandles FPS: ${fps}`);

    await page.screenshot({
      path: `test-results/checkpointB/landing-${vp.name}.png`,
      fullPage: true,
    });

    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });
}

test("checkpointB interactive controls: HowItWorks steps, ModelsTable tabs & See more", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  // Step 3 click in HowItWorks
  await page.getByRole("button", { name: /Ask Grounded Copilot/i }).click();
  await expect(page.getByText(/get_quote\("RELIANCE.NS"\)/)).toBeVisible();

  // ModelsTable symbol tab switch + See more details
  await page.getByRole("tab", { name: "NVDA" }).click();
  await expect(page.getByRole("cell", { name: "2.09%" })).toBeVisible();
  await page.getByRole("button", { name: /See more details/i }).click();
  await expect(page.getByRole("button", { name: /Show fewer details/i })).toBeVisible();

  // What-If slider keyboard interaction
  const slider = page.locator("#what-if-slider");
  await slider.focus();
  await slider.press("ArrowRight");
  await expect(page.getByText("₹10,10,000")).toBeVisible();
});
