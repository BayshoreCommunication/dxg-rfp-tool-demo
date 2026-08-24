import { expect, test } from "@playwright/test";

const proposalActionSteps = [
  { number: 2, label: "Copy", slug: "copy", title: "Copy a proposal link" },
  { number: 3, label: "View", slug: "view", title: "Preview the proposal" },
  { number: 4, label: "Edit", slug: "edit", title: "Edit proposal details" },
  {
    number: 5,
    label: "Duplicate",
    slug: "duplicate",
    title: "Duplicate existing work",
  },
  {
    number: 6,
    label: "Delete",
    slug: "delete",
    title: "Remove an obsolete proposal",
  },
  {
    number: 7,
    label: "Share",
    slug: "share",
    title: "Invite vendors to respond",
  },
] as const;

/**
 * The full guided tour, driven only through the interactions the callouts ask
 * for. Next is only used after manual evidence-reading steps have unlocked it,
 * so a regression that lets a step advance early will fail here.
 */
test("completes the whole guided tour through the required interactions", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByTestId("start-interactive-tour").click();
  await expect(page).toHaveURL(/\/demo\/northstar$/);

  // Welcome
  await expect(page.getByTestId("welcome-card")).toBeVisible();
  await page.getByTestId("start-tour").click();

  const callout = page.getByTestId("tour-callout");
  const next = page.getByTestId("player-next");

  // Step 1 — dashboard total proposals
  await expect(callout).toContainText("1 of 18");
  await expect(callout).toContainText("Open the proposal workspace");
  await expect(page.getByTestId("browser-frame")).toContainText("/dashboard");
  await expect(next).toBeDisabled();
  const totalProposals = page.getByTestId("dashboard-total-proposals");
  await expect(totalProposals).toHaveAttribute(
    "data-demo-anchor",
    "dashboard-total-proposals",
  );
  await totalProposals.click();

  // Steps 2–7 — each proposal action receives its own informational spotlight.
  const proposalActions = page.getByRole("group", {
    name: "Actions for Northstar Leadership Summit 2026",
  });
  await expect(proposalActions).toBeVisible();
  for (const action of proposalActionSteps) {
    await expect(callout).toContainText(`${action.number} of 18`);
    await expect(callout).toContainText(action.title);
    await expect(page.getByTestId("browser-frame")).toContainText("/proposals");
    const actionControl = page.getByTestId(
      `proposal-action-${action.slug}-northstar`,
    );
    await expect(actionControl).toBeVisible();
    await expect(actionControl).toHaveAttribute(
      "data-demo-anchor",
      `proposal-action-${action.slug}-northstar`,
    );
    await expect(actionControl).toHaveAccessibleName(
      new RegExp(`^${action.label}`),
    );
    await expect(actionControl).toBeDisabled();
    await expect(next).toBeEnabled();
    await next.click();
  }

  // Step 8 — start a new proposal
  await expect(callout).toContainText("8 of 18");
  await expect(callout).toContainText("Start a new proposal");
  await expect(page.getByTestId("browser-frame")).toContainText("/proposals");
  await expect(page.getByTestId("create-proposal")).toBeVisible();
  await expect(next).toBeDisabled();
  await page.getByTestId("create-proposal").click();

  // Step 9 — conversational proposal creation
  await expect(callout).toContainText("9 of 18");
  await expect(callout).toContainText("Describe the event in your own words");
  await expect(page.getByTestId("browser-frame")).toContainText(
    "/proposals/add-new-proposal",
  );
  await expect(
    page.getByRole("textbox", { name: "Describe your event or ask for help" }),
  ).toHaveValue(/Northstar Leadership Summit/);
  await page.getByTestId("assistant-send-brief").click();
  await expect(page.getByRole("status")).toContainText(
    "Proposal workspace prepared",
  );

  // Step 10 — choose the conversation-only path; files remain optional
  await expect(callout).toContainText("10 of 18");
  await expect(next).toBeDisabled();
  await expect(callout).toContainText(
    "conversation-only or evidence-backed path",
  );
  await expect(page.getByText(/Files and notes are optional/i)).toBeVisible();
  await page.getByTestId("continue-from-chat").click();

  // Step 11 — clarification
  await expect(callout).toContainText("11 of 18");
  await expect(callout).toContainText("carried forward “three-day hybrid”");
  await expect(callout).toContainText("Click Save & next question");
  const attendance = page.getByTestId("clarification-attendance");
  await expect(attendance).toHaveValue("450");
  await expect(attendance).not.toBeEditable();
  await page.getByTestId("clarification-next-question").click();
  await expect(callout).toContainText("Click Save & next question");
  const startDate = page.getByTestId("clarification-start-date");
  await expect(startDate).toHaveValue("2026-09-14");
  await expect(startDate).not.toBeEditable();
  await expect(
    page.getByText("Three-day event ends 2026-09-16."),
  ).toBeVisible();
  await page.getByTestId("clarification-next-question").click();
  await expect(callout).toContainText("Click Save & next question");
  const roomCount = page.getByTestId("clarification-room-count");
  await expect(roomCount).toHaveValue("3");
  await expect(roomCount).not.toBeEditable();
  await page.getByTestId("clarification-next-question").click();
  const optionalPricing = page.getByRole("radio", {
    name: /Request optional pricing/i,
  });
  await expect(optionalPricing).not.toBeChecked();
  await page.getByTestId("clarification-option-optional").click();
  await expect(optionalPricing).toBeChecked();
  await expect(callout).toContainText("Click Apply all answers");
  await page.getByTestId("clarification-apply").click();
  await expect(page.getByTestId("clarification-apply")).toContainText(
    "Answers applied",
  );

  // Step 12 — Generate Draft
  await expect(callout).toContainText("12 of 18");
  await page.getByTestId("check-readiness").click();
  await expect(
    page.getByRole("progressbar", { name: "Proposal completeness" }),
  ).toHaveAttribute("aria-valuenow", "86");
  await expect(page.getByText("Readiness complete")).toBeVisible();
  const generateDraft = page.getByTestId("review-final-proposal");
  await expect(generateDraft).toContainText("Generate proposal draft");
  await generateDraft.click();
  await expect(generateDraft).toHaveAttribute("aria-busy", "true");
  await expect(page.getByTestId("draft-progress-card")).toContainText(
    "Creating your proposal draft",
  );

  // Step 13 — review the generated artifact, then publish
  await expect(callout).toContainText("13 of 18");
  await expect(page.getByTestId("generated-draft")).toBeVisible();
  await expect(page.getByTestId("draft-section-overview")).toContainText(
    "Event Overview",
  );
  await expect(page.getByTestId("draft-section-rooms")).toContainText(
    "Room Specifications",
  );
  await page.getByTestId("review-generated-draft").click();
  await expect(
    page.getByTestId("active-review-section-overview"),
  ).toBeVisible();
  for (let section = 1; section < 8; section += 1) {
    await page.getByTestId("review-next-section").click();
  }
  await expect(
    page.getByTestId("active-review-section-contact-publish"),
  ).toBeVisible();
  await page.getByTestId("complete-draft-review").click();
  await expect(callout).toContainText("Click Publish proposal, then confirm");
  await page.getByTestId("publish-proposal").click();
  const publishModal = page.getByTestId("publish-modal");
  await expect(publishModal).toBeVisible();
  await expect(publishModal).toContainText(
    "does not notify, rank, select, or award a vendor",
  );
  await page.getByTestId("confirm-publish").click();
  await expect(publishModal).toBeHidden();

  // Step 14 — return to the proposal list and open Share
  await expect(callout).toContainText("14 of 18");
  await expect(callout).toContainText("Open the vendor invitation workflow");
  const shareProposal = page.getByTestId("share-northstar-proposal");
  await expect(shareProposal).toBeEnabled();
  await expect(
    page.getByText("Submitted", { exact: true }).first(),
  ).toBeVisible();
  await expect(page.getByText("Live", { exact: true }).first()).toBeVisible();
  await shareProposal.click();

  // Step 15 — compose, review, and send the invitation campaign
  await expect(callout).toContainText("15 of 18");
  await expect(page.getByTestId("email-proposal-select")).toHaveValue(
    "northstar",
  );
  const recipients = page.getByTestId("email-recipients");
  const personalize = page.getByTestId("generate-personalized-draft");
  const sendCampaign = page.getByTestId("send-campaign");
  await expect(recipients).toHaveValue(
    "bids@signalhouse.example, proposals@harborlight.example, rfp@lakesidelive.example",
  );
  await expect(callout).toContainText("Click Generate personalized draft");
  await expect(personalize).toBeEnabled();
  await expect(sendCampaign).toBeDisabled();

  await recipients.fill("");
  await expect(callout).toContainText(
    "Enter a valid fictional sample vendor email",
  );
  await expect(personalize).toBeDisabled();

  await recipients.fill(
    "bids@signalhouse.example, proposals@harborlight.example, rfp@lakesidelive.example",
  );
  await expect(callout).toContainText("Click Generate personalized draft");
  await expect(personalize).toBeEnabled();
  await personalize.click();
  await expect(page.getByTestId("email-subject")).toHaveValue(
    /Invitation to respond/,
  );
  await expect(callout).toContainText("Click Send Campaign");

  const reviewConfirmation = page.getByTestId("email-review-confirmation");
  await expect(reviewConfirmation).toBeChecked();
  await expect(reviewConfirmation).toBeDisabled();
  await expect(sendCampaign).toBeEnabled();
  await sendCampaign.click();
  await expect(sendCampaign).toHaveAttribute("aria-busy", "true");
  await expect(page.getByTestId("campaign-sent-status")).toContainText(
    "Campaign sent",
  );
  await expect(callout).toContainText("Click View vendor responses");
  await page.getByTestId("campaign-view-responses").click();

  // Step 16 — responses
  await expect(callout).toContainText("16 of 18");
  for (const vendor of ["signalhouse", "harborlight", "lakeside"]) {
    await expect(page.getByTestId(`response-${vendor}`)).toBeVisible();
  }
  await expect(page.getByTestId("response-lakeside")).toContainText(
    "No backup general-session stream path stated",
  );
  await page.getByTestId("compare-responses").click();

  // Step 17 — comparison
  await expect(callout).toContainText("17 of 18");
  await expect(next).toBeDisabled();
  await page.getByTestId("inspect-gate").click();
  const evidenceDrawer = page.getByTestId("evidence-drawer");
  await expect(evidenceDrawer).toBeVisible();
  await expect(
    evidenceDrawer.getByTestId("evidence-signalhouse"),
  ).toContainText("bonded-cellular backup encoder");
  await expect(evidenceDrawer.getByTestId("evidence-lakeside")).toContainText(
    "No source passage stored",
  );
  await page.getByTestId("evidence-close-continue").click();
  await expect(evidenceDrawer).toBeHidden();

  // Step 18 — advisory recommendation
  await expect(callout).toContainText("18 of 18");
  await expect(
    page.getByText("Your team makes the final selection."),
  ).toBeVisible();
  await expect(
    page.getByText("Advisory", { exact: true }).first(),
  ).toBeVisible();
  await page.getByTestId("finish-tour").click();

  // Finish
  const finish = page.getByTestId("finish-card");
  await expect(finish).toBeVisible();
  await expect(finish).toContainText(
    "Your proposal workflow, from first prompt to decision",
  );
  await expect(page.getByTestId("tour-finish-waitlist-email")).toBeVisible();
  await expect(page.getByTestId("tour-finish-waitlist-submit")).toHaveText(
    "Join our waitlist",
  );
  await expect(page).toHaveURL(/step=finish/);
});

test("a step cannot be skipped with the generic Next button", async ({
  page,
}) => {
  await page.goto("/demo/northstar?step=1");

  const next = page.getByTestId("player-next");
  await expect(next).toBeDisabled();

  // Keyboard navigation is gated by the same rule.
  await page.keyboard.press("ArrowRight");
  await expect(page.getByTestId("tour-callout")).toContainText("1 of 18");

  await page.getByTestId("dashboard-total-proposals").click();
  for (const action of proposalActionSteps) {
    await expect(page.getByTestId("tour-callout")).toContainText(
      `${action.number} of 18`,
    );
    await expect(
      page.getByTestId(`proposal-action-${action.slug}-northstar`),
    ).toBeVisible();
    await expect(next).toBeEnabled();
    await next.click();
  }
  await expect(page.getByTestId("tour-callout")).toContainText("8 of 18");
  await expect(next).toBeDisabled();

  await page.getByTestId("create-proposal").click();
  await expect(page.getByTestId("tour-callout")).toContainText("9 of 18");
});
