import { expect, test, type Page } from "@playwright/test";

const proposalActionSteps = [
  { number: 2, slug: "copy" },
  { number: 3, slug: "view" },
  { number: 4, slug: "edit" },
  { number: 5, slug: "duplicate" },
  { number: 6, slug: "delete" },
  { number: 7, slug: "share" },
] as const;

const completeDraftReview = async (page: Page) => {
  await page.getByTestId("review-generated-draft").click();
  for (let section = 1; section < 8; section += 1) {
    await page.getByTestId("review-next-section").click();
  }
  await page.getByTestId("complete-draft-review").click();
};

test.describe("deep links", () => {
  test("positions a deep-linked target in view before showing its callout", async ({
    page,
  }) => {
    await page.goto("/demo/northstar?step=10");

    const callout = page.getByTestId("tour-callout");
    const target = page.getByTestId("continue-from-chat");
    await expect(callout).toBeVisible();
    await expect(target).toBeInViewport();

    const targetBox = await target.boundingBox();
    expect(targetBox).not.toBeNull();
    expect(targetBox!.y).toBeGreaterThanOrEqual(0);
    expect(targetBox!.y + targetBox!.height).toBeLessThanOrEqual(900);
  });

  test("opens the demo at the requested step with a coherent scene", async ({
    page,
  }) => {
    await page.goto("/demo/northstar?step=17");

    await expect(page.getByTestId("welcome-card")).toBeHidden();
    await expect(page.getByTestId("tour-callout")).toContainText("17 of 18");
    await expect(
      page.getByRole("heading", { name: "Requirement matrix" }),
    ).toBeVisible();
    await expect(page.getByTestId("inspect-gate")).toBeVisible();
  });

  test("falls back to the welcome card for an unusable step value", async ({
    page,
  }) => {
    for (const value of ["0", "99", "abc", "-1", ""]) {
      await page.goto(`/demo/northstar?step=${value}`);
      await expect(page.getByTestId("welcome-card")).toBeVisible();
    }
  });

  test("keeps unrelated query parameters when the step changes", async ({
    page,
  }) => {
    await page.goto("/demo/northstar?utm_source=deck&step=1");
    await expect(page.getByTestId("browser-frame")).toContainText("/dashboard");
    await page.getByTestId("dashboard-total-proposals").click();

    const proposalActions = page.getByRole("group", {
      name: "Actions for Northstar Leadership Summit 2026",
    });
    await expect(proposalActions).toBeVisible();
    for (const action of proposalActionSteps) {
      await expect(page.getByTestId("tour-callout")).toContainText(
        `${action.number} of 18`,
      );
      await expect(page.getByTestId("browser-frame")).toContainText(
        "/proposals",
      );
      const actionControl = page.getByTestId(
        `proposal-action-${action.slug}-northstar`,
      );
      await expect(actionControl).toHaveAttribute(
        "data-demo-anchor",
        `proposal-action-${action.slug}-northstar`,
      );
      await expect(page).toHaveURL(/utm_source=deck/);
      await expect(page).toHaveURL(
        new RegExp(`[?&]step=${action.number}(?:&|$)`),
      );
      await expect(page.getByTestId("player-next")).toBeEnabled();
      await page.getByTestId("player-next").click();
    }

    await expect(page.getByTestId("tour-callout")).toContainText("8 of 18");
    await expect(page.getByTestId("browser-frame")).toContainText("/proposals");
    await expect(page.getByTestId("create-proposal")).toBeVisible();
    await expect(page).toHaveURL(/utm_source=deck/);
    await expect(page).toHaveURL(/[?&]step=8(?:&|$)/);

    await page.getByTestId("create-proposal").click();
    await expect(page.getByTestId("tour-callout")).toContainText("9 of 18");
    await expect(page.getByTestId("browser-frame")).toContainText(
      "/proposals/add-new-proposal",
    );
    await expect(page).toHaveURL(/utm_source=deck/);
    await expect(page).toHaveURL(/[?&]step=9(?:&|$)/);
  });

  test("the landing page shortcut jumps straight to the vendor comparison", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByTestId("jump-to-comparison").click();
    await expect(page).toHaveURL(/step=17/);
    await expect(page.getByTestId("tour-callout")).toContainText("17 of 18");
  });

  test("the landing requirement preview points to the current requirements step", async ({
    page,
  }) => {
    await page.goto("/");
    const requirementLink = page.getByRole("link", {
      name: "View full requirement log",
    });
    await expect(requirementLink).toHaveAttribute(
      "href",
      "/demo/northstar?step=10",
    );
    await page.goto((await requirementLink.getAttribute("href"))!);
    await expect(page).toHaveURL(/step=10/);
    await expect(page.getByTestId("tour-callout")).toContainText("10 of 18");
    await expect(page.getByTestId("continue-from-chat")).toBeVisible();
  });
});

test("the landing-page waitlist accepts an email", async ({ page }) => {
  await page.route(
    "https://api.emailjs.com/api/v1.0/email/send",
    async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "text/plain",
        body: "OK",
      });
    },
  );
  await page.goto("/");

  await page.getByRole("link", { name: "Join our waitlist" }).first().click();
  await page.getByTestId("landing-waitlist-email").fill("buyer@example.com");
  await page.getByTestId("landing-waitlist-submit").click();

  await expect(page.getByTestId("landing-waitlist-success")).toContainText(
    "You’re on the waitlist",
  );
});

test.describe("player controls", () => {
  test("Back returns to the previous step and replays it", async ({ page }) => {
    await page.goto("/demo/northstar?step=1");
    await page.getByTestId("dashboard-total-proposals").click();
    await expect(page.getByTestId("tour-callout")).toContainText("2 of 18");
    await expect(
      page.getByRole("heading", { name: "Proposals", exact: true }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Previous step" }).click();
    await expect(page.getByTestId("tour-callout")).toContainText("1 of 18");
    await expect(page).toHaveURL(/step=1/);
    await expect(
      page.getByRole("heading", { name: "Dashboard", exact: true }),
    ).toBeVisible();
    await expect(page.getByTestId("player-next")).toBeDisabled();

    // Back is unavailable on the first step.
    await expect(
      page.getByRole("button", { name: "Previous step" }),
    ).toBeDisabled();
  });

  test("ArrowLeft steps back once the current step is complete", async ({
    page,
  }) => {
    await page.goto("/demo/northstar?step=1");
    await page.getByTestId("dashboard-total-proposals").click();
    await expect(page.getByTestId("tour-callout")).toContainText("2 of 18");

    await page.keyboard.press("ArrowLeft");
    await expect(page.getByTestId("tour-callout")).toContainText("1 of 18");
    await expect(
      page.getByRole("heading", { name: "Dashboard", exact: true }),
    ).toBeVisible();
  });

  test("Restart returns to step 1 with a clean scene", async ({ page }) => {
    await page.goto("/demo/northstar?step=13");
    await completeDraftReview(page);
    await page.getByTestId("publish-proposal").click();
    await page.getByTestId("confirm-publish").click();
    await expect(page.getByTestId("tour-callout")).toContainText("14 of 18");
    await expect(page.getByTestId("share-northstar-proposal")).toBeVisible();

    await page.getByTestId("player-restart").click();

    await expect(page.getByTestId("tour-callout")).toContainText("1 of 18");
    await expect(page).toHaveURL(/step=1/);
    await expect(
      page.getByRole("heading", { name: "Dashboard", exact: true }),
    ).toBeVisible();
    await expect(page.getByTestId("dashboard-total-proposals")).toBeVisible();
    await expect(page.getByTestId("player-next")).toBeDisabled();
  });

  test("Explore removes the guided overlay but keeps the product clickable", async ({
    page,
  }) => {
    await page.goto("/demo/northstar?step=1");
    await page.getByTestId("explore-mode").click();

    await expect(page.getByTestId("tour-callout")).toBeHidden();
    await expect(page.getByTestId("resume-tour-banner")).toBeVisible();

    // The simulated product still responds; it simply stops narrating.
    await page.getByTestId("dashboard-total-proposals").click();
    await expect(
      page.getByRole("heading", { name: "Proposals", exact: true }),
    ).toBeVisible();
    await page.getByTestId("create-proposal").click();
    await expect(page.getByTestId("assistant-send-brief")).toBeVisible();
    await page.getByTestId("assistant-send-brief").click();
    await expect(page.getByTestId("use-sample-files")).toBeVisible();
    await expect(page.getByTestId("tour-callout")).toBeHidden();

    await page.getByTestId("resume-tour").click();
    await expect(page.getByTestId("tour-callout")).toBeVisible();
  });

  test("Generate Draft opens the reviewable artifact while exploring", async ({
    page,
  }) => {
    await page.goto("/demo/northstar?step=12");
    await page.getByTestId("explore-mode").click();

    await page.getByTestId("check-readiness").click();
    await page.getByTestId("review-final-proposal").click();
    await expect(page.getByTestId("draft-progress-card")).toBeVisible();
    await expect(page.getByTestId("generated-draft")).toBeVisible();
    await expect(page).toHaveURL(/step=13/);
    await expect(page.getByTestId("tour-callout")).toBeHidden();
  });

  test("the finish screen can hand the viewer back to the product", async ({
    page,
  }) => {
    await page.goto("/demo/northstar?step=finish");
    await expect(page.getByTestId("finish-card")).toBeVisible();

    await page.getByTestId("finish-explore").click();

    await expect(page.getByTestId("finish-card")).toBeHidden();
    await expect(page.getByTestId("resume-tour-banner")).toBeVisible();
    await expect(page.getByTestId("tour-callout")).toBeHidden();
  });

  test("the finish summary close action returns to the product", async ({
    page,
  }) => {
    await page.goto("/demo/northstar?step=18");
    const trigger = page.getByTestId("finish-tour");
    await trigger.click();

    const close = page.getByTestId("finish-close");
    await expect(close).toBeVisible();
    await expect(close).toBeFocused();
    await close.click();

    // Dismissing the summary leaves the reader on the recommendation they just
    // reached, rather than throwing them back out to the demo center.
    await expect(page.getByTestId("finish-card")).toBeHidden();
    await expect(page.getByTestId("resume-tour-banner")).toBeVisible();
    await expect(page.getByTestId("scene-recommendation")).toBeVisible();
  });

  test("the finish summary offers an explicit exit to the demo center", async ({
    page,
  }) => {
    await page.goto("/demo/northstar?step=finish");

    await page.getByTestId("finish-leave").click();

    await expect(page).toHaveURL(/\/$/);
    await expect(
      page.getByRole("heading", {
        name: /Turn your ideas into a defensible RFP/i,
      }),
    ).toBeVisible();
  });

  test("every comparison section stays reachable from the recommendation", async ({
    page,
  }) => {
    // The recommendation is its own step. Without the section switcher it was a
    // dead end: finishing the tour landed here and the built-out Technical,
    // Commercial, Risks, Evaluation, and Reports sections became unreachable.
    for (const [tab, heading] of [
      ["reports", "#reports-title"],
      ["risks", "#risks-title"],
      ["evaluation", "#evaluation-title"],
      ["requirements", "#matrix-title"],
      ["overview", "#overview-title"],
    ] as const) {
      await page.goto("/demo/northstar?step=18");
      await page.getByTestId("scene-recommendation").waitFor();
      await page.getByTestId(`intelligence-tab-${tab}`).click();
      await expect(page.locator(heading)).toBeVisible();
    }
  });

  test("Restart from the finish screen replays the tour from step 1", async ({
    page,
  }) => {
    await page.goto("/demo/northstar?step=finish");
    await page.getByTestId("finish-restart").click();

    await expect(page.getByTestId("finish-card")).toBeHidden();
    await expect(page.getByTestId("tour-callout")).toContainText("1 of 18");
    await expect(
      page.getByRole("heading", { name: "Dashboard", exact: true }),
    ).toBeVisible();
    await expect(page.getByTestId("dashboard-total-proposals")).toBeVisible();
  });

  test("Close returns to the demo centre", async ({ page }) => {
    await page.goto("/demo/northstar?step=3");
    await page.getByRole("link", { name: /Close the demo/i }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(
      page.getByRole("heading", {
        name: /Turn your ideas into a defensible RFP/i,
      }),
    ).toBeVisible();
  });
});

test.describe("drawers and modals", () => {
  test("the citation drawer traps focus, closes on Escape, and restores focus", async ({
    page,
  }) => {
    await page.goto("/demo/northstar?step=10");
    await page.getByTestId("explore-mode").click();
    await page.getByTestId("use-sample-files").click();
    await expect(page.getByTestId("extract-requirements")).toBeEnabled();
    await page.getByTestId("extract-requirements").click();

    const trigger = page.getByTestId("fact-citation-union-labor");
    await expect(trigger).toBeVisible();
    await trigger.click();

    const drawer = page.getByTestId("citation-drawer");
    await expect(drawer).toBeVisible();

    // Focus starts inside the drawer and stays there while tabbing.
    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press("Tab");
      const inside = await drawer.evaluate((element) =>
        element.contains(document.activeElement),
      );
      expect(inside).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("the publish confirmation can be cancelled without publishing", async ({
    page,
  }) => {
    await page.goto("/demo/northstar?step=13");
    await completeDraftReview(page);
    await page.getByTestId("publish-proposal").click();
    await expect(page.getByTestId("publish-modal")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByTestId("publish-modal")).toBeHidden();
    await expect(page.getByTestId("publish-proposal")).toBeVisible();
    await expect(page.getByTestId("publish-success")).toBeHidden();
  });
});
