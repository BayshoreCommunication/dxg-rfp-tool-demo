import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const scan = (page: Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();

test("the landing page has no detectable accessibility violations", async ({ page }) => {
  await page.goto("/");
  const results = await scan(page);
  expect(results.violations).toEqual([]);
});

test("the welcome screen has no detectable accessibility violations", async ({ page }) => {
  await page.goto("/demo/northstar");
  await expect(page.getByTestId("welcome-card")).toBeVisible();
  const results = await scan(page);
  expect(results.violations).toEqual([]);
});

test("the guided demo has no detectable accessibility violations mid-tour", async ({ page }) => {
  await page.goto("/demo/northstar?step=8");
  await expect(page.getByTestId("tour-callout")).toBeVisible();
  const results = await scan(page);
  expect(results.violations).toEqual([]);
});

test("the evidence drawer has no detectable accessibility violations", async ({ page }) => {
  await page.goto("/demo/northstar?step=8");
  await page.getByTestId("inspect-gate").click();
  await expect(page.getByTestId("evidence-drawer")).toBeVisible();
  const results = await scan(page);
  expect(results.violations).toEqual([]);
});

test("the whole tour is reachable with the keyboard alone", async ({ page }) => {
  await page.goto("/demo/northstar?step=1");

  const pressUntilFocused = async (testId: string) => {
    for (let i = 0; i < 60; i += 1) {
      const focused = await page
        .getByTestId(testId)
        .evaluate((element) => element === document.activeElement)
        .catch(() => false);
      if (focused) return true;
      await page.keyboard.press("Tab");
    }
    return false;
  };

  expect(await pressUntilFocused("create-proposal")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("tour-callout")).toContainText("2 of 9");

  expect(await pressUntilFocused("use-sample-files")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("analyze-sources")).toBeEnabled();

  expect(await pressUntilFocused("analyze-sources")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("tour-callout")).toContainText("3 of 9");
});
