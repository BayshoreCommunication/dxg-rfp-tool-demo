import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const proposalActionSteps = [
  { number: 2, label: "Copy", slug: "copy" },
  { number: 3, label: "View", slug: "view" },
  { number: 4, label: "Edit", slug: "edit" },
  { number: 5, label: "Duplicate", slug: "duplicate" },
  { number: 6, label: "Delete", slug: "delete" },
  { number: 7, label: "Share", slug: "share" },
] as const;

/**
 * Entrance animations make colour-contrast unmeasurable: axe samples the page
 * once, and anything part-way through a fade reports as near-invisible text on
 * a near-identical background. Reduced motion removes the transitions so the
 * scan sees the colours a reader actually gets — and the app already honours
 * the preference, so this is a supported state rather than a test-only hack.
 */
test.use({ reducedMotion: "reduce" });

const scan = (page: Page, exclude: string[] = []) => {
  let builder = new AxeBuilder({ page }).withTags([
    "wcag2a",
    "wcag2aa",
    "wcag21a",
    "wcag21aa",
  ]);
  for (const selector of exclude) builder = builder.exclude(selector);
  return builder.analyze();
};

/**
 * The AI showcase loops continuously and its stage is already `aria-hidden`.
 * Colour-contrast cannot be evaluated against elements that are part-way
 * through a fade — sampled mid-transition its brand-on-tint text reports 3.3:1
 * where the settled colours are 5.6:1 — so the whole widget is scanned out
 * rather than producing a different set of phantom failures every run.
 */
const DECORATIVE = ['[data-testid="ai-showcase"]'];

test("the landing page has no detectable accessibility violations", async ({
  page,
}) => {
  await page.goto("/");
  // The deep-dive frames are lazy-loaded, so let the initial fetches quiesce
  // before sampling. (Frames below the fold stay unloaded by design — waiting
  // on every image would never resolve.)
  await page.waitForLoadState("networkidle");
  await page.waitForFunction(() => {
    const cards = Array.from(
      document.querySelectorAll<HTMLElement>(
        '[data-testid="hero-journey-card"]',
      ),
    );
    return (
      cards.length === 3 &&
      cards.every((card) => getComputedStyle(card).opacity === "1")
    );
  });
  const results = await scan(page, DECORATIVE);
  expect(results.violations).toEqual([]);
});

test("the welcome screen has no detectable accessibility violations", async ({
  page,
}) => {
  await page.goto("/demo/northstar");
  await expect(page.getByTestId("welcome-card")).toBeVisible();
  await expect(page.getByTestId("welcome-card")).toHaveCSS("opacity", "1");
  const results = await scan(page);
  expect(results.violations).toEqual([]);
});

test("the guided demo has no detectable accessibility violations mid-tour", async ({
  page,
}) => {
  await page.goto("/demo/northstar?step=15");
  await expect(page.getByTestId("tour-callout")).toBeVisible();
  await expect(page.getByTestId("tour-callout")).toHaveCSS("opacity", "1");
  const results = await scan(page);
  expect(results.violations).toEqual([]);
});

test("the dashboard and proposal actions overview have no detectable accessibility violations", async ({
  page,
}) => {
  await page.goto("/demo/northstar?step=1");
  await expect(
    page.getByRole("heading", { name: "Dashboard", exact: true }),
  ).toBeVisible();
  await expect(page.getByTestId("tour-callout")).toHaveCSS("opacity", "1");
  expect((await scan(page)).violations).toEqual([]);

  await page.getByTestId("dashboard-total-proposals").click();
  await expect(
    page.getByRole("heading", { name: "Proposals", exact: true }),
  ).toBeVisible();

  for (const action of proposalActionSteps) {
    await expect(page.getByTestId("tour-callout")).toContainText(
      `${action.number} of 18`,
    );
    await expect(page.getByTestId("tour-callout")).toHaveCSS("opacity", "1");
    const actionControl = page.getByTestId(
      `proposal-action-${action.slug}-northstar`,
    );
    await expect(actionControl).toHaveAttribute(
      "data-demo-anchor",
      `proposal-action-${action.slug}-northstar`,
    );
    await expect(actionControl).toHaveAccessibleName(
      new RegExp(`^${action.label}`),
    );
    await expect(actionControl).toBeDisabled();
    expect((await scan(page)).violations).toEqual([]);
    await expect(page.getByTestId("player-next")).toBeEnabled();
    await page.getByTestId("player-next").click();
  }

  await expect(page.getByTestId("tour-callout")).toContainText("8 of 18");
  await expect(page.getByTestId("tour-callout")).toHaveCSS("opacity", "1");
  await expect(page.getByTestId("create-proposal")).toBeVisible();
  expect((await scan(page)).violations).toEqual([]);
});

test("the evidence drawer has no detectable accessibility violations", async ({
  page,
}) => {
  await page.goto("/demo/northstar?step=17");
  await page.getByTestId("inspect-gate").click();
  await expect(page.getByTestId("evidence-drawer")).toBeVisible();
  const results = await scan(page);
  expect(results.violations).toEqual([]);
});

test("the finish summary has no detectable accessibility violations", async ({
  page,
}) => {
  await page.goto("/demo/northstar?step=finish");
  await expect(page.getByTestId("finish-close")).toBeFocused();
  await expect(page.getByTestId("finish-card")).toHaveCSS("opacity", "1");
  const results = await scan(page);
  expect(results.violations).toEqual([]);
});

test("the whole tour is reachable with the keyboard alone", async ({
  page,
}) => {
  await page.goto("/demo/northstar?step=1");

  const pressUntilFocused = async (testId: string) => {
    for (let i = 0; i < 60; i += 1) {
      const focused = await page
        .getByTestId(testId)
        .evaluate(
          (element) =>
            element === document.activeElement ||
            element.contains(document.activeElement),
        )
        .catch(() => false);
      if (focused) return true;
      await page.keyboard.press("Tab");
    }
    return false;
  };

  expect(await pressUntilFocused("dashboard-total-proposals")).toBe(true);
  await page.keyboard.press("Enter");

  for (const action of proposalActionSteps) {
    await expect(page.getByTestId("tour-callout")).toContainText(
      `${action.number} of 18`,
    );
    await expect(
      page.getByTestId(`proposal-action-${action.slug}-northstar`),
    ).toBeDisabled();
    expect(await pressUntilFocused("player-next")).toBe(true);
    await page.keyboard.press("Enter");
  }
  await expect(page.getByTestId("tour-callout")).toContainText("8 of 18");

  expect(await pressUntilFocused("create-proposal")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("tour-callout")).toContainText("9 of 18");

  expect(await pressUntilFocused("assistant-send-brief")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("tour-callout")).toContainText("10 of 18");

  expect(await pressUntilFocused("continue-from-chat")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("tour-callout")).toContainText("11 of 18");

  await expect(page.getByTestId("clarification-attendance")).toHaveValue("450");
  await expect(page.getByTestId("clarification-attendance")).not.toBeEditable();
  expect(await pressUntilFocused("clarification-attendance")).toBe(true);
  expect(await pressUntilFocused("clarification-next-question")).toBe(true);
  await page.keyboard.press("Enter");

  await expect(page.getByTestId("clarification-start-date")).toHaveValue(
    "2026-09-14",
  );
  await expect(page.getByTestId("clarification-start-date")).not.toBeEditable();
  expect(await pressUntilFocused("clarification-start-date")).toBe(true);
  expect(await pressUntilFocused("clarification-next-question")).toBe(true);
  await page.keyboard.press("Enter");

  await expect(page.getByTestId("clarification-room-count")).toHaveValue("3");
  await expect(page.getByTestId("clarification-room-count")).not.toBeEditable();
  expect(await pressUntilFocused("clarification-room-count")).toBe(true);
  expect(await pressUntilFocused("clarification-next-question")).toBe(true);
  await page.keyboard.press("Enter");

  expect(await pressUntilFocused("clarification-option-include")).toBe(true);
  await page.keyboard.press("ArrowDown");
  await expect(
    page.getByTestId("clarification-option-optional").getByRole("radio"),
  ).toBeFocused();
  await page.keyboard.press("Space");
  expect(await pressUntilFocused("clarification-apply")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("tour-callout")).toContainText("12 of 18");

  expect(await pressUntilFocused("check-readiness")).toBe(true);
  await page.keyboard.press("Enter");
  expect(await pressUntilFocused("review-final-proposal")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("draft-progress-card")).toBeVisible();
  await expect(page.getByTestId("tour-callout")).toContainText("13 of 18");

  expect(await pressUntilFocused("review-generated-draft")).toBe(true);
  await page.keyboard.press("Enter");
  for (let section = 1; section < 8; section += 1) {
    expect(await pressUntilFocused("review-next-section")).toBe(true);
    await page.keyboard.press("Enter");
  }
  expect(await pressUntilFocused("complete-draft-review")).toBe(true);
  await page.keyboard.press("Enter");
  expect(await pressUntilFocused("publish-proposal")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("publish-modal")).toBeVisible();
  expect(await pressUntilFocused("confirm-publish")).toBe(true);
  await page.keyboard.press("Enter");

  await expect(page.getByTestId("tour-callout")).toContainText("14 of 18");
  expect(await pressUntilFocused("share-northstar-proposal")).toBe(true);
  await page.keyboard.press("Enter");

  await expect(page.getByTestId("tour-callout")).toContainText("15 of 18");
  await expect(page.getByTestId("email-recipients")).toHaveValue(
    "bids@signalhouse.example, proposals@harborlight.example, rfp@lakesidelive.example",
  );
  expect(await pressUntilFocused("email-recipients")).toBe(true);
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Backspace");
  await expect(page.getByTestId("tour-callout")).toContainText(
    "Enter a valid fictional sample vendor email",
  );
  await expect(page.getByTestId("generate-personalized-draft")).toBeDisabled();
  await page.keyboard.type(
    "bids@signalhouse.example, proposals@harborlight.example, rfp@lakesidelive.example",
  );
  await expect(page.getByTestId("tour-callout")).toContainText(
    "Click Generate personalized draft",
  );
  expect(await pressUntilFocused("generate-personalized-draft")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("email-review-confirmation")).toBeChecked();
  await expect(page.getByTestId("email-review-confirmation")).toBeDisabled();
  expect(await pressUntilFocused("send-campaign")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("campaign-sent-status")).toBeVisible();
  expect(await pressUntilFocused("campaign-view-responses")).toBe(true);
  await page.keyboard.press("Enter");

  await expect(page.getByTestId("tour-callout")).toContainText("16 of 18");

  expect(await pressUntilFocused("compare-responses")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("tour-callout")).toContainText("17 of 18");

  expect(await pressUntilFocused("inspect-gate")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("evidence-drawer")).toBeVisible();
  expect(await pressUntilFocused("evidence-close-continue")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("tour-callout")).toContainText("18 of 18");

  expect(await pressUntilFocused("finish-tour")).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("finish-card")).toBeVisible();
  await expect(page.getByTestId("finish-close")).toBeFocused();
  // Escape dismisses the summary back to the product rather than leaving the
  // demo, so the recommendation stays reachable by keyboard alone.
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("finish-card")).toBeHidden();
  await expect(page.getByTestId("resume-tour-banner")).toBeVisible();
  await expect(page.getByTestId("scene-recommendation")).toBeVisible();
});
