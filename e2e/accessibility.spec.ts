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

test("the finish summary has no detectable accessibility violations", async ({ page }) => {
  await page.goto("/demo/northstar?step=finish");
  await expect(page.getByTestId("finish-close")).toBeFocused();
  await expect(page.getByTestId("finish-card")).toHaveCSS("opacity", "1");
  const results = await scan(page);
  expect(results.violations).toEqual([]);
});

test("the whole tour is reachable with the keyboard alone", async ({ page }) => {
  await page.goto("/demo/northstar?step=1");

  const pressUntilFocused = async (testId: string) => {
    for (let i = 0; i < 60; i += 1) {
      const focused = await page
        .getByTestId(testId)
        .evaluate(
          (element) =>
            element === document.activeElement || element.contains(document.activeElement),
        )
        .catch(() => false);
      if (focused) return true;
      await page.keyboard.press("Tab");
    }
    return false;
  };

  expect(await pressUntilFocused("create-proposal")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("tour-callout")).toContainText("2 of 9");

  expect(await pressUntilFocused("assistant-send-brief")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("tour-callout")).toContainText("3 of 9");

  expect(await pressUntilFocused("use-sample-files")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("extract-requirements")).toBeEnabled();

  expect(await pressUntilFocused("extract-requirements")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("tour-callout")).toContainText("4 of 9");

  expect(await pressUntilFocused("clarification-option-optional")).toBe(true);
  await page.keyboard.press("Space");
  expect(await pressUntilFocused("clarification-apply")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("tour-callout")).toContainText("5 of 9");

  expect(await pressUntilFocused("review-final-proposal")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("draft-progress-card")).toBeVisible();
  await expect(page.getByTestId("tour-callout")).toContainText("6 of 9");

  expect(await pressUntilFocused("review-generated-draft")).toBe(true);
  await page.keyboard.press("Enter");
  expect(await pressUntilFocused("publish-proposal")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("publish-modal")).toBeVisible();
  expect(await pressUntilFocused("confirm-publish")).toBe(true);
  await page.keyboard.press("Enter");
  expect(await pressUntilFocused("view-vendor-responses")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("tour-callout")).toContainText("7 of 9");

  expect(await pressUntilFocused("compare-responses")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("tour-callout")).toContainText("8 of 9");

  expect(await pressUntilFocused("inspect-gate")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("evidence-drawer")).toBeVisible();
  expect(await pressUntilFocused("evidence-close-continue")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("tour-callout")).toContainText("9 of 9");

  expect(await pressUntilFocused("finish-tour")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("finish-card")).toBeVisible();
  await expect(page.getByTestId("finish-close")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/$/);
  await expect(
    page.getByRole("heading", { name: /Evidence-grounded AI for every RFP/i }),
  ).toBeVisible();
});
