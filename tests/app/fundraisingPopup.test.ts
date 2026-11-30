import { expect, test } from "@playwright/test";

import {
  CAMPAIGN,
  isCampaignActive,
} from "../../src/js/layout/fundraisingPopup";

const DURING_CAMPAIGN = new Date(2026, 10, 20);

// playwright.config.js marks the popup as dismissed for every other test.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe("isCampaignActive", () => {
  test("inside the window", () => {
    expect(isCampaignActive(CAMPAIGN.start)).toBe(true);
    expect(isCampaignActive(DURING_CAMPAIGN)).toBe(true);
    expect(isCampaignActive(CAMPAIGN.end)).toBe(true);
  });

  test("outside the window", () => {
    expect(isCampaignActive(new Date(2026, 10, 16, 23, 59))).toBe(false);
    expect(isCampaignActive(new Date(2027, 0, 1))).toBe(false);
  });
});

test("popup opens during the campaign and stays dismissed", async ({
  page,
}) => {
  await page.clock.setFixedTime(DURING_CAMPAIGN);
  await page.goto("");

  const popup = page.locator(".fundraising-popup");
  await expect(popup).toBeVisible();
  await expect(popup.locator(".fundraising-popup-donate")).toHaveAttribute(
    "href",
    /givelively\.org/,
  );

  await popup.locator(".fundraising-popup-dismiss").click();
  await expect(popup).toBeHidden();

  await page.reload();
  await expect(popup).toBeHidden();
});

test("closing with Escape also counts as dismissal", async ({ page }) => {
  await page.clock.setFixedTime(DURING_CAMPAIGN);
  await page.goto("");

  const popup = page.locator(".fundraising-popup");
  await expect(popup).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(popup).toBeHidden();

  await page.reload();
  await expect(popup).toBeHidden();
});

test("popup is hidden outside the campaign", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2027, 1, 1));
  await page.goto("");
  await expect(page.locator(".fundraising-popup")).toBeHidden();
});

test("popup is hidden when map overlays are hidden", async ({ page }) => {
  await page.clock.setFixedTime(DURING_CAMPAIGN);
  await page.goto("?hide-map-overlays");
  await expect(page.locator(".fundraising-popup")).toBeHidden();
});
