import { expect, test } from "@playwright/test";

/** Runs only in the `mobile` Playwright project (see playwright.config.ts). */

const stageScroller = '[data-testid="product-scroll-region"]';

const noHorizontalOverflow = async (page: import("@playwright/test").Page) => {
  const overflow = await page.evaluate((selector) => {
    const element = document.querySelector(selector) as HTMLElement | null;
    return element ? element.scrollWidth - element.clientWidth : null;
  }, stageScroller);
  expect(overflow, "product scroll region exists").not.toBeNull();
  expect(overflow!).toBeLessThanOrEqual(1);
};

test("the callout becomes a bottom sheet and never covers its target", async ({
  page,
}) => {
  const targets = new Map([
    [1, "dashboard-total-proposals"],
    [2, "proposal-action-copy-northstar"],
    [3, "proposal-action-view-northstar"],
    [4, "proposal-action-edit-northstar"],
    [5, "proposal-action-duplicate-northstar"],
    [6, "proposal-action-delete-northstar"],
    [7, "proposal-action-share-northstar"],
    [8, "dashboard-create-proposal"],
    [11, "clarification-next-question"],
    [15, "campaign-generate-draft"],
    [17, "comparison-inspect-backup-stream"],
  ]);

  for (const [step, anchorId] of targets) {
    await page.goto(`/demo/northstar?step=${step}`);

    const callout = page.getByTestId("tour-callout");
    await expect(callout).toBeVisible();
    await expect(callout).toHaveAttribute("data-placement", /sheet|docked/);

    // The highlighted control is on screen and clear of the sheet.
    const target = page
      .locator(`[data-demo-anchor="${anchorId}"]:visible`)
      .first();
    // The step scrolls its target into view, so measure once that has settled
    // rather than sampling a frame mid-animation.
    let targetBox = await target.boundingBox();
    for (let attempt = 0; attempt < 20; attempt += 1) {
      await page.waitForTimeout(120);
      const nextBox = await target.boundingBox();
      if (targetBox && nextBox && Math.abs(nextBox.y - targetBox.y) < 0.5) {
        targetBox = nextBox;
        break;
      }
      targetBox = nextBox;
    }
    const calloutBox = await callout.boundingBox();
    expect(targetBox, `step ${step} target box`).not.toBeNull();
    expect(calloutBox, `step ${step} callout box`).not.toBeNull();

    const overlapsVertically =
      targetBox!.y + targetBox!.height > calloutBox!.y &&
      targetBox!.y < calloutBox!.y + calloutBox!.height;
    expect(
      overlapsVertically,
      `step ${step}: callout overlaps its target`,
    ).toBe(false);

    const viewport = page.viewportSize()!;
    expect(targetBox!.y).toBeGreaterThanOrEqual(0);
    expect(targetBox!.y + targetBox!.height).toBeLessThanOrEqual(
      viewport.height,
    );

    // The sheet itself stays inside the viewport.
    expect(calloutBox!.x).toBeGreaterThanOrEqual(0);
    expect(calloutBox!.x + calloutBox!.width).toBeLessThanOrEqual(
      viewport.width + 1,
    );
  }
});

test("mobile chrome keeps the product and player compact", async ({ page }) => {
  await page.goto("/demo/northstar?step=10");

  await expect(
    page.getByRole("navigation", { name: "RFPilot sections" }),
  ).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Restart tour" }),
  ).toBeVisible();

  const footer = page.getByRole("contentinfo", {
    name: "Demo player controls",
  });
  const footerBox = await footer.boundingBox();
  expect(footerBox).not.toBeNull();
  expect(footerBox!.height).toBeLessThanOrEqual(60);
});

test("the vendor matrix becomes a usable stacked layout", async ({ page }) => {
  await page.goto("/demo/northstar?step=17");

  // The wide matrix is not what a phone gets.
  await expect(page.locator("table")).toBeHidden();

  const stacked = page.getByTestId("inspect-backup-stream-card");
  await stacked.scrollIntoViewIfNeeded();
  await expect(stacked).toBeVisible();

  // Each requirement card carries all three vendors with a readable verdict.
  const firstCard = page.locator("li", { has: stacked }).first();
  for (const vendor of [
    "SignalHouse AV",
    "Harborlight Production Group",
    "Lakeside Live Events",
  ]) {
    await expect(firstCard.getByText(vendor, { exact: true })).toBeVisible();
  }
  await expect(firstCard.getByText("Missing", { exact: true })).toBeVisible();

  await noHorizontalOverflow(page);

  // The evidence drawer still works at this width.
  await stacked.click();
  const drawer = page.getByTestId("evidence-drawer");
  await expect(drawer).toBeVisible();
  await expect(drawer.getByTestId("evidence-lakeside")).toContainText(
    "No source passage stored",
  );
});

test("no scene scrolls sideways at phone width", async ({ page }) => {
  for (const step of [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18,
  ]) {
    await page.goto(`/demo/northstar?step=${step}`);
    await expect(page.getByTestId("tour-callout")).toBeVisible();
    await noHorizontalOverflow(page);
  }
});

test("the landing page reads cleanly on a phone", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      name: /Turn your ideas into a defensible RFP/i,
    }),
  ).toBeVisible();
  await expect(page.getByTestId("start-interactive-tour")).toBeVisible();

  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});
