import { expect, test } from "@playwright/test";

test("dashboard loads and price updates in replay mode", async ({ page }) => {
  await page.goto("/");

  // Persistent educational disclaimer and data-mode badge
  await expect(page.getByText("Educational use only. Not investment advice.")).toBeVisible();
  await expect(page.getByTestId("data-mode-badge")).toContainText("REPLAY");

  // Candlestick chart renders
  await expect(page.getByTestId("candlestick-chart")).toBeVisible({ timeout: 15_000 });

  // Watchlist receives live replay ticks over WebSocket (/ws/market)
  const reliancePrice = page.getByTestId("watchlist-price-RELIANCE.NS");
  await expect(reliancePrice).not.toHaveText("Waiting...", { timeout: 15_000 });
  await expect(reliancePrice).toContainText("₹");
});
