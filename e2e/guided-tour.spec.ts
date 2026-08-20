import { expect, test } from "@playwright/test";

/**
 * The full guided tour, driven only through the interactions the callouts ask
 * for. Next is only used after manual evidence-reading steps have unlocked it,
 * so a regression that lets a step advance early will fail here.
 */
test("completes the whole guided tour through the required interactions", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("start-interactive-tour").click();
  await expect(page).toHaveURL(/\/demo\/northstar$/);

  // Welcome
  await expect(page.getByTestId("welcome-card")).toBeVisible();
  await page.getByTestId("start-tour").click();

  const callout = page.getByTestId("tour-callout");
  const next = page.getByTestId("player-next");

  // Step 1 — dashboard
  await expect(callout).toContainText("1 of 9");
  await expect(callout).toContainText("See the work in one place");
  await expect(next).toBeDisabled();
  await page.getByTestId("create-proposal").click();

  // Step 2 — sources
  await expect(callout).toContainText("2 of 9");
  await expect(page.getByTestId("analyze-sources")).toBeDisabled();
  await page.getByTestId("use-sample-files").click();
  await expect(page.getByTestId("source-brief")).toBeVisible();
  await expect(page.getByTestId("source-addendum")).toBeVisible();
  await expect(page.getByTestId("analyze-sources")).toBeEnabled();
  await expect(callout).toContainText("Click Analyze sources");
  await page.getByTestId("analyze-sources").click();

  // Step 3 — cited requirements
  await expect(callout).toContainText("3 of 9");
  await expect(next).toBeDisabled();
  await page.getByTestId("fact-citation-union-labor").click();
  const citationDrawer = page.getByTestId("citation-drawer");
  await expect(citationDrawer).toBeVisible();
  await expect(citationDrawer).toContainText("02_Northstar_Venue_Production_Addendum.docx");
  await expect(citationDrawer).toContainText("Union venue");
  await page.keyboard.press("Escape");
  await expect(citationDrawer).toBeHidden();
  await expect(next).toBeEnabled();
  await next.click();

  // Step 4 — clarification
  await expect(callout).toContainText("4 of 9");
  await expect(page.getByTestId("breakout-recording-value")).toHaveText("Unresolved");
  await page.getByTestId("clarification-option-optional").click();
  await expect(callout).toContainText("Click Apply answer");
  await page.getByTestId("clarification-apply").click();
  await expect(page.getByTestId("clarification-confirmation")).toContainText(
    "priced as an option",
  );

  // Step 5 — readiness
  await expect(callout).toContainText("5 of 9");
  await expect(page.getByTestId("readiness-confirmed")).toContainText("18");
  await expect(page.getByTestId("readiness-assumptions")).toContainText("2");
  await expect(page.getByTestId("readiness-open")).toContainText("1");
  await expect(page.getByText("Nothing is published automatically.")).toBeVisible();
  await page.getByTestId("review-final-proposal").click();

  // Step 6 — publish
  await expect(callout).toContainText("6 of 9");
  await page.getByTestId("publish-proposal").click();
  const publishModal = page.getByTestId("publish-modal");
  await expect(publishModal).toBeVisible();
  await expect(publishModal).toContainText("does not select, rank, or award a vendor");
  await page.getByTestId("confirm-publish").click();
  await expect(publishModal).toBeHidden();
  await expect(page.getByText("Published and live", { exact: false }).first()).toBeVisible();
  await page.getByTestId("view-vendor-responses").click();

  // Step 7 — responses
  await expect(callout).toContainText("7 of 9");
  for (const vendor of ["signalhouse", "harborlight", "lakeside"]) {
    await expect(page.getByTestId(`response-${vendor}`)).toBeVisible();
  }
  await expect(page.getByTestId("response-lakeside")).toContainText(
    "No backup general-session stream path stated",
  );
  await page.getByTestId("compare-responses").click();

  // Step 8 — comparison
  await expect(callout).toContainText("8 of 9");
  await expect(next).toBeDisabled();
  await page.getByTestId("inspect-gate").click();
  const evidenceDrawer = page.getByTestId("evidence-drawer");
  await expect(evidenceDrawer).toBeVisible();
  await expect(evidenceDrawer.getByTestId("evidence-signalhouse")).toContainText(
    "bonded-cellular backup encoder",
  );
  await expect(evidenceDrawer.getByTestId("evidence-lakeside")).toContainText(
    "No source passage stored",
  );
  await page.keyboard.press("Escape");
  await expect(evidenceDrawer).toBeHidden();
  await expect(next).toBeEnabled();
  await next.click();

  // Step 9 — advisory recommendation
  await expect(callout).toContainText("9 of 9");
  await expect(page.getByText("Your team makes the final selection.")).toBeVisible();
  await expect(page.getByText("Advisory", { exact: true }).first()).toBeVisible();
  await page.getByTestId("finish-tour").click();

  // Finish
  const finish = page.getByTestId("finish-card");
  await expect(finish).toBeVisible();
  await expect(finish).toContainText("Ready to make every RFP easier to build and defend?");
  await expect(page.getByTestId("tour-finish-waitlist-email")).toBeVisible();
  await expect(page.getByTestId("tour-finish-waitlist-submit")).toHaveText(
    "Join our waitlist",
  );
  await expect(page).toHaveURL(/step=finish/);
});

test("a step cannot be skipped with the generic Next button", async ({ page }) => {
  await page.goto("/demo/northstar?step=1");

  const next = page.getByTestId("player-next");
  await expect(next).toBeDisabled();

  // Keyboard navigation is gated by the same rule.
  await page.keyboard.press("ArrowRight");
  await expect(page.getByTestId("tour-callout")).toContainText("1 of 9");

  await page.getByTestId("create-proposal").click();
  await expect(page.getByTestId("tour-callout")).toContainText("2 of 9");
});
