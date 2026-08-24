import { expect, test, type Locator, type Page } from "@playwright/test";

type ViewportCase = {
  name: string;
  width: number;
  height: number;
  hasTouch: boolean;
  isMobile: boolean;
  deviceScaleFactor: number;
};

const viewports: ViewportCase[] = [
  {
    name: "compact mobile",
    width: 320,
    height: 568,
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  },
  {
    name: "standard mobile",
    width: 390,
    height: 844,
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 3,
  },
  {
    name: "phone landscape",
    width: 844,
    height: 390,
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 3,
  },
  {
    name: "tablet portrait",
    width: 768,
    height: 1024,
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  },
  {
    name: "tablet landscape",
    width: 1024,
    height: 768,
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  },
  {
    name: "laptop",
    width: 1280,
    height: 720,
    hasTouch: false,
    isMobile: false,
    deviceScaleFactor: 1,
  },
  {
    name: "desktop",
    width: 1440,
    height: 900,
    hasTouch: false,
    isMobile: false,
    deviceScaleFactor: 1,
  },
];

const sceneIds = [
  "dashboard-home",
  "dashboard",
  "dashboard",
  "dashboard",
  "dashboard",
  "dashboard",
  "dashboard",
  "dashboard",
  "sources",
  "requirements",
  "clarification",
  "readiness",
  "publish",
  "dashboard",
  "campaign",
  "responses",
  "comparison",
  "recommendation",
] as const;

const comparisonTabs = [
  "overview",
  "requirements",
  "technical",
  "commercial",
  "risks",
  "evaluation",
  "reports",
] as const;

const stepAnchors: Record<number, string> = {
  1: "dashboard-total-proposals",
  2: "proposal-action-copy-northstar",
  3: "proposal-action-view-northstar",
  4: "proposal-action-edit-northstar",
  5: "proposal-action-duplicate-northstar",
  6: "proposal-action-delete-northstar",
  7: "proposal-action-share-northstar",
  8: "dashboard-create-proposal",
  9: "assistant-send-brief",
  10: "assistant-continue-from-chat",
  11: "clarification-next-question",
  12: "proposal-check-readiness",
  13: "review-generated-draft",
  14: "proposal-share-northstar",
  15: "campaign-generate-draft",
  16: "responses-compare",
  17: "comparison-inspect-backup-stream",
  18: "recommendation-finish",
};

const expectNoPageOverflow = async (page: Page) => {
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(
    overflow,
    "document has no unintended horizontal overflow",
  ).toBeLessThanOrEqual(1);
};

const expectNoProductOverflow = async (page: Page) => {
  const region = page.getByTestId("product-scroll-region");
  await expect(region).toBeVisible();
  const overflow = await region.evaluate(
    (element) => element.scrollWidth - element.clientWidth,
  );
  expect(
    overflow,
    "product scroll region has no unintended horizontal overflow",
  ).toBeLessThanOrEqual(1);
};

const expectNoUnexpectedClipping = async (
  page: Page,
  scopeTestId: "landing-root" | "product-shell",
) => {
  const issues = await page.evaluate((testId) => {
    const root = document.querySelector<HTMLElement>(
      `[data-testid="${testId}"]`,
    );
    if (!root) return [`missing scope: ${testId}`];

    return [root, ...root.querySelectorAll<HTMLElement>("*")].flatMap(
      (element) => {
        const box = element.getBoundingClientRect();
        if (box.width <= 1 || box.height <= 1) return [];
        if (
          element.matches(
            'input, textarea, select, .sr-only, .truncate, [role="progressbar"], [data-testid="product-scroll-region"], [data-allow-visual-clipping="true"]',
          ) ||
          window.getComputedStyle(element).textOverflow === "ellipsis"
        ) {
          return [];
        }

        const style = window.getComputedStyle(element);
        const clipsX =
          (style.overflowX === "hidden" || style.overflowX === "clip") &&
          element.scrollWidth - element.clientWidth > 1;
        const clipsY =
          (style.overflowY === "hidden" || style.overflowY === "clip") &&
          element.scrollHeight - element.clientHeight > 1;
        if (!clipsX && !clipsY) return [];

        const identity = [
          element.tagName.toLowerCase(),
          element.id ? `#${element.id}` : "",
          element.dataset.testid
            ? `[data-testid=${element.dataset.testid}]`
            : "",
        ].join("");
        return [
          `${identity}: ${clipsX ? "horizontal" : ""}${clipsX && clipsY ? "+" : ""}${clipsY ? "vertical" : ""}`,
        ];
      },
    );
  }, scopeTestId);

  expect(
    issues,
    `${scopeTestId} has no unexpectedly clipped descendants`,
  ).toEqual([]);
};

const waitForFonts = async (page: Page) => {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
};

const expectDemoFitsViewport = async (page: Page) => {
  const geometry = await page.evaluate(() => {
    const stage = document.querySelector<HTMLElement>(
      '[data-testid="demo-stage"]',
    );
    const controls = document.querySelector<HTMLElement>(
      '[data-testid="player-controls"]',
    );
    if (!stage || !controls) return null;

    const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
    const stageBox = stage.getBoundingClientRect();
    const controlsBox = controls.getBoundingClientRect();

    return {
      documentOverflow:
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight,
      stageTop: stageBox.top,
      stageBottom: stageBox.bottom,
      controlsTop: controlsBox.top,
      controlsBottom: controlsBox.bottom,
      viewportHeight,
    };
  });

  if (!geometry)
    throw new Error("demo stage and player controls must both exist");

  expect(
    geometry.documentOverflow,
    "demo document does not scroll outside its stage",
  ).toBeLessThanOrEqual(1);
  expect(
    geometry.stageTop,
    "stage begins inside viewport",
  ).toBeGreaterThanOrEqual(0);
  expect(
    geometry.stageBottom,
    "stage ends inside viewport",
  ).toBeLessThanOrEqual(geometry.viewportHeight + 1);
  expect(
    geometry.controlsTop,
    "controls begin after the stage",
  ).toBeGreaterThanOrEqual(geometry.stageBottom - 1);
  expect(
    geometry.controlsBottom,
    "player controls end inside viewport",
  ).toBeLessThanOrEqual(geometry.viewportHeight + 1);
  expect(
    geometry.controlsBottom,
    "player controls remain visible",
  ).toBeGreaterThan(0);
};

const expectStableStepGeometry = async (
  callout: Locator,
  anchor: Locator,
  stage: Locator,
  label: string,
) => {
  let previous = "";
  let stableSamples = 0;

  await expect
    .poll(
      async () => {
        const [calloutBox, anchorBox, stageBox] = await Promise.all([
          callout.boundingBox(),
          anchor.boundingBox(),
          stage.boundingBox(),
        ]);
        if (!calloutBox || !anchorBox || !stageBox) return false;

        const rounded = [calloutBox, anchorBox, stageBox]
          .flatMap((box) => [box.x, box.y, box.width, box.height])
          .map((value) => Math.round(value * 2) / 2)
          .join(":");
        stableSamples = rounded === previous ? stableSamples + 1 : 0;
        previous = rounded;

        const tolerance = 2;
        const calloutInside =
          calloutBox.x >= stageBox.x - tolerance &&
          calloutBox.y >= stageBox.y - tolerance &&
          calloutBox.x + calloutBox.width <=
            stageBox.x + stageBox.width + tolerance &&
          calloutBox.y + calloutBox.height <=
            stageBox.y + stageBox.height + tolerance;
        const anchorInside =
          anchorBox.x >= stageBox.x - tolerance &&
          anchorBox.y >= stageBox.y - tolerance &&
          anchorBox.x + anchorBox.width <=
            stageBox.x + stageBox.width + tolerance &&
          anchorBox.y + anchorBox.height <=
            stageBox.y + stageBox.height + tolerance;
        const horizontalOverlap =
          Math.min(
            calloutBox.x + calloutBox.width,
            anchorBox.x + anchorBox.width,
          ) - Math.max(calloutBox.x, anchorBox.x);
        const verticalOverlap =
          Math.min(
            calloutBox.y + calloutBox.height,
            anchorBox.y + anchorBox.height,
          ) - Math.max(calloutBox.y, anchorBox.y);

        return (
          stableSamples >= 2 &&
          calloutInside &&
          anchorInside &&
          !(horizontalOverlap > 1 && verticalOverlap > 1)
        );
      },
      {
        message: `${label} settles inside the stage without overlap`,
        timeout: 10_000,
      },
    )
    .toBe(true);
};

const expectInside = async (inner: Locator, outer: Locator, label: string) => {
  const tolerance = 2;

  await expect
    .poll(
      async () => {
        const [innerBox, outerBox] = await Promise.all([
          inner.boundingBox(),
          outer.boundingBox(),
        ]);
        if (!innerBox || !outerBox) return false;

        return (
          innerBox.x >= outerBox.x - tolerance &&
          innerBox.y >= outerBox.y - tolerance &&
          innerBox.x + innerBox.width <=
            outerBox.x + outerBox.width + tolerance &&
          innerBox.y + innerBox.height <=
            outerBox.y + outerBox.height + tolerance
        );
      },
      { message: `${label} stays inside its container`, timeout: 10_000 },
    )
    .toBe(true);
};

const expectHorizontallyInside = async (
  inner: Locator,
  outer: Locator,
  label: string,
) => {
  const tolerance = 2;

  await expect
    .poll(
      async () => {
        const [innerBox, outerBox] = await Promise.all([
          inner.boundingBox(),
          outer.boundingBox(),
        ]);
        if (!innerBox || !outerBox) return false;

        return (
          innerBox.x >= outerBox.x - tolerance &&
          innerBox.x + innerBox.width <= outerBox.x + outerBox.width + tolerance
        );
      },
      {
        message: `${label} stays horizontally inside its container`,
        timeout: 10_000,
      },
    )
    .toBe(true);
};

const expectGuidedStateFits = async (
  page: Page,
  route: string,
  stepNumber: number,
  anchorName: string,
  stateLabel = "initial",
) => {
  const callout = page.getByTestId("tour-callout");
  const stage = page.getByTestId("demo-stage");
  const scene = page.getByTestId(`scene-${sceneIds[stepNumber - 1]}`);
  const anchor = page
    .locator(`[data-demo-anchor="${anchorName}"]:visible`)
    .first();
  const label = `${route} step ${stepNumber} ${stateLabel}`;

  await expect(scene).toBeVisible();
  await expect(callout).toBeVisible();
  await expect(anchor).toBeVisible();
  await expectStableStepGeometry(callout, anchor, stage, label);
  await expectNoProductOverflow(page);
  await expectNoUnexpectedClipping(page, "product-shell");
  await expectNoPageOverflow(page);
  await expectDemoFitsViewport(page);
};

for (const viewport of viewports) {
  test.describe(viewport.name, () => {
    test.use({
      viewport: { width: viewport.width, height: viewport.height },
      hasTouch: viewport.hasTouch,
      isMobile: viewport.isMobile,
      deviceScaleFactor: viewport.deviceScaleFactor,
      reducedMotion: "reduce",
    });

    const activate = async (locator: Locator) => {
      if (viewport.hasTouch) await locator.tap();
      else await locator.click();
    };

    test("the entire landing page reflows without clipping", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      await waitForFonts(page);

      await expect(
        page.getByRole("heading", {
          name: /Turn your ideas into a defensible RFP/i,
        }),
      ).toBeVisible();
      await expect(page.getByTestId("start-interactive-tour")).toBeVisible();
      await expect(page.getByTestId("requirements-preview")).toBeVisible();

      for (const sectionId of [
        "workflow",
        "ai",
        "use-cases",
        "trust",
        "faq",
        "waitlist",
      ]) {
        const section = page.locator(`#${sectionId}`);
        await section.scrollIntoViewIfNeeded();
        await expect(section).toBeVisible();
        await expectNoPageOverflow(page);
      }

      const assistantStage = page.getByTestId("ai-assistant-stage");
      await expect(assistantStage).toBeVisible();
      await expect(assistantStage).toHaveAttribute(
        "data-ai-demo-state",
        "answer",
      );
      await expect(page.getByTestId("ai-demo-answer")).toBeVisible();
      await expect(page.getByTestId("ai-demo-replay")).toHaveCount(0);
      await expect(
        page.getByText("A guided example using fictional proposal data."),
      ).toHaveCount(0);
      await expect(
        page.getByText(
          "Every AI output stays grounded in cited evidence and remains editable.",
        ),
      ).toHaveCount(0);

      for (const tabName of [
        "AI Assistant",
        "AI Proposal Creation",
        "Proposal Intelligence",
      ]) {
        const capabilitySection = page.getByRole("region", { name: tabName });
        await capabilitySection.scrollIntoViewIfNeeded();
        await expect(capabilitySection).toBeVisible();
        await expectNoPageOverflow(page);
        await expectNoUnexpectedClipping(page, "landing-root");
      }

      const email = page.getByTestId("landing-waitlist-email");
      await email.scrollIntoViewIfNeeded();
      await expect(email).toBeVisible();
      await expect(page.getByTestId("landing-waitlist-submit")).toBeVisible();
      await expectNoPageOverflow(page);
      await expectNoUnexpectedClipping(page, "landing-root");
    });

    test("every step and embed state stays inside the viewport", async ({
      page,
    }) => {
      test.setTimeout(180_000);

      for (const route of ["/demo/northstar", "/embed/northstar"]) {
        await page.goto(route);
        await waitForFonts(page);
        const welcomeOverlay = page.getByTestId("welcome-overlay");
        const welcomeCard = page.getByTestId("welcome-card");
        await expect(welcomeCard).toBeVisible();
        await expectHorizontallyInside(
          welcomeCard,
          welcomeOverlay,
          `${route} welcome card`,
        );
        await page.getByTestId("explore-on-my-own").scrollIntoViewIfNeeded();
        await expect(page.getByTestId("explore-on-my-own")).toBeInViewport();
        await expect(page.getByTestId("player-controls")).toHaveAttribute(
          "aria-hidden",
          "true",
        );
        await expectNoProductOverflow(page);
        await expectNoPageOverflow(page);
        await expectDemoFitsViewport(page);

        await activate(page.getByTestId("explore-on-my-own"));
        await expect(welcomeOverlay).toBeHidden();
        await expect(page.getByTestId("tour-callout")).toHaveCount(0);
        await expect(page.getByTestId("resume-tour-banner")).toBeVisible();
        await expect(page.getByTestId("player-next")).toBeEnabled();
        await expectNoProductOverflow(page);
        await expectNoPageOverflow(page);
        await expectDemoFitsViewport(page);

        await page.goto(`${route}?step=finish`);
        await waitForFonts(page);
        const finishOverlay = page.getByTestId("finish-overlay");
        const finishCard = page.getByTestId("finish-card");
        const finishClose = page.getByTestId("finish-close");
        await expect(finishCard).toBeVisible();
        await expectHorizontallyInside(
          finishCard,
          finishOverlay,
          `${route} finish card`,
        );
        await expect(finishClose).toBeVisible();
        await expect(finishClose).toBeInViewport();
        await finishCard.evaluate((element) => {
          element.scrollTop = element.scrollHeight;
        });
        await expect(page.getByTestId("finish-explore")).toBeVisible();
        await expect(page.getByTestId("finish-explore")).toBeInViewport();
        await expect(page.getByTestId("player-controls")).toHaveAttribute(
          "aria-hidden",
          "true",
        );
        await expectNoProductOverflow(page);
        await expectNoPageOverflow(page);
        await expectDemoFitsViewport(page);

        for (let stepNumber = 1; stepNumber <= 18; stepNumber += 1) {
          await page.goto(`${route}?step=${stepNumber}`);
          await waitForFonts(page);
          await expectGuidedStateFits(
            page,
            route,
            stepNumber,
            stepAnchors[stepNumber]!,
          );

          if (route.startsWith("/embed")) {
            await expect(page.getByTestId("browser-frame")).toHaveCount(0);
            await expect(
              page.getByRole("link", { name: /Close the demo/i }),
            ).toHaveCount(0);
          } else {
            await expect(page.getByTestId("browser-frame")).toBeVisible();
          }

          if (stepNumber === 10) {
            await activate(page.getByTestId("use-sample-files"));
            await expect(page.getByTestId("source-brief")).toBeVisible();
            await expect(page.getByTestId("source-addendum")).toBeVisible();
            await expect(
              page.getByTestId("extract-requirements"),
            ).toBeEnabled();
            await expectGuidedStateFits(
              page,
              route,
              stepNumber,
              "assistant-extract-requirements",
              "sample sources ready",
            );
          }

          if (stepNumber === 11) {
            await expect(
              page.getByTestId("clarification-attendance"),
            ).toHaveValue("450");
            await expect(
              page.getByTestId("clarification-attendance"),
            ).not.toBeEditable();
            await activate(page.getByTestId("clarification-next-question"));
            await expectGuidedStateFits(
              page,
              route,
              stepNumber,
              "clarification-next-question",
              "prefilled start date",
            );
            await expect(
              page.getByTestId("clarification-start-date"),
            ).toHaveValue("2026-09-14");
            await expect(
              page.getByTestId("clarification-start-date"),
            ).not.toBeEditable();
            await activate(page.getByTestId("clarification-next-question"));
            await expectGuidedStateFits(
              page,
              route,
              stepNumber,
              "clarification-next-question",
              "prefilled room count",
            );
            await expect(
              page.getByTestId("clarification-room-count"),
            ).toHaveValue("3");
            await expect(
              page.getByTestId("clarification-room-count"),
            ).not.toBeEditable();
            await activate(page.getByTestId("clarification-next-question"));
            await activate(page.getByTestId("clarification-option-optional"));
            await expectGuidedStateFits(
              page,
              route,
              stepNumber,
              "clarification-apply",
              "all answers selected",
            );
          }

          if (stepNumber === 12) {
            await activate(page.getByTestId("check-readiness"));
            await expectGuidedStateFits(
              page,
              route,
              stepNumber,
              "proposal-generate-draft",
              "readiness checked",
            );
            const generateDraft = page.getByTestId("review-final-proposal");
            await activate(generateDraft);
            await expect(generateDraft).toHaveAttribute("aria-busy", "true");
            await expect(page.getByTestId("draft-progress-card")).toBeVisible();
          }

          if (stepNumber === 13) {
            await activate(page.getByTestId("review-generated-draft"));
            await expectGuidedStateFits(
              page,
              route,
              stepNumber,
              "proposal-review-next",
              "draft review started",
            );
            for (let section = 1; section < 8; section += 1) {
              await activate(page.getByTestId("review-next-section"));
            }
            await expectGuidedStateFits(
              page,
              route,
              stepNumber,
              "proposal-complete-review",
              "final draft section",
            );
            await activate(page.getByTestId("complete-draft-review"));
            await expectGuidedStateFits(
              page,
              route,
              stepNumber,
              "publish-button",
              "draft reviewed",
            );
            await activate(page.getByTestId("publish-proposal"));
            const publishModal = page.getByTestId("publish-modal");
            await expect(publishModal).toBeVisible();
            await expectInside(
              publishModal,
              page.getByTestId("demo-stage"),
              `${route} publish modal`,
            );
            await expect(page.getByTestId("player-controls")).toHaveAttribute(
              "aria-hidden",
              "true",
            );
            await activate(page.getByTestId("confirm-publish"));
            await expect(publishModal).toBeHidden();
            await expectGuidedStateFits(
              page,
              route,
              14,
              "proposal-share-northstar",
              "published and ready to share",
            );
          }

          if (stepNumber === 15) {
            const recipients = page.getByTestId("email-recipients");
            await expect(recipients).toHaveValue(
              "bids@signalhouse.example, proposals@harborlight.example, rfp@lakesidelive.example",
            );
            await expectGuidedStateFits(
              page,
              route,
              stepNumber,
              "campaign-generate-draft",
              "sample recipients ready",
            );
            await recipients.fill("");
            await expectGuidedStateFits(
              page,
              route,
              stepNumber,
              "campaign-recipients",
              "sample recipients cleared",
            );
            await recipients.fill(
              "bids@signalhouse.example, proposals@harborlight.example, rfp@lakesidelive.example",
            );
            await expectGuidedStateFits(
              page,
              route,
              stepNumber,
              "campaign-generate-draft",
              "sample recipients restored",
            );
            await activate(page.getByTestId("generate-personalized-draft"));
            await expectGuidedStateFits(
              page,
              route,
              stepNumber,
              "campaign-send",
              "personalized invitation generated and checked automatically",
            );
            await expect(
              page.getByTestId("email-review-confirmation"),
            ).toBeChecked();
            await expect(
              page.getByTestId("email-review-confirmation"),
            ).toBeDisabled();
            await activate(page.getByTestId("send-campaign"));
            await expect(
              page.getByTestId("campaign-sent-status"),
            ).toBeVisible();
            await expectGuidedStateFits(
              page,
              route,
              stepNumber,
              "campaign-view-responses",
              "campaign sent",
            );
          }

          if (stepNumber === 17) {
            await activate(
              page
                .locator(
                  '[data-demo-anchor="comparison-inspect-backup-stream"]:visible',
                )
                .first(),
            );
            const evidenceDrawer = page.getByTestId("evidence-drawer");
            await expect(evidenceDrawer).toBeVisible();
            await expectInside(
              evidenceDrawer,
              page.getByTestId("demo-stage"),
              `${route} evidence drawer`,
            );
            await expect(page.getByTestId("player-controls")).toHaveAttribute(
              "aria-hidden",
              "true",
            );
            await activate(
              evidenceDrawer.getByRole("button", { name: /^Close /i }).first(),
            );
            await expect(evidenceDrawer).toBeHidden();
            await expectGuidedStateFits(
              page,
              route,
              stepNumber,
              "comparison-inspect-backup-stream",
              "evidence reviewed",
            );

            for (const tabName of comparisonTabs) {
              const tab = page.getByTestId(`intelligence-tab-${tabName}`);
              await activate(tab);
              await expect(tab).toHaveAttribute("aria-current", "page");
              await expectInside(
                tab,
                page.getByTestId("comparison-tabs"),
                `${route} comparison ${tabName} tab`,
              );
              await expect(
                page.locator(
                  tabName === "overview"
                    ? "#overview-title"
                    : tabName === "risks"
                      ? "#risks-title"
                      : tabName === "evaluation"
                        ? "#evaluation-title"
                        : tabName === "reports"
                          ? "#reports-title"
                          : "#matrix-title",
                ),
              ).toBeVisible();
              await expectNoProductOverflow(page);
              await expectNoPageOverflow(page);
            }
          }
        }
      }
    });

    test("drawers, modal, finish, and explore controls remain usable", async ({
      page,
    }) => {
      await page.goto("/demo/northstar?step=10");
      await activate(page.getByTestId("explore-mode"));
      await activate(page.getByTestId("use-sample-files"));
      await expect(page.getByTestId("extract-requirements")).toBeEnabled();
      await activate(page.getByTestId("extract-requirements"));
      await activate(page.getByTestId("fact-citation-union-labor"));
      const citationDrawer = page.getByTestId("citation-drawer");
      await expect(citationDrawer).toBeVisible();
      await expectInside(
        citationDrawer,
        page.getByTestId("demo-stage"),
        "citation drawer",
      );
      await activate(
        citationDrawer.getByRole("button", { name: /^Close /i }).first(),
      );
      await expect(citationDrawer).toBeHidden();

      await page.goto("/demo/northstar?step=13");
      await activate(page.getByTestId("review-generated-draft"));
      for (let section = 1; section < 8; section += 1) {
        await activate(page.getByTestId("review-next-section"));
      }
      await activate(page.getByTestId("complete-draft-review"));
      await activate(page.getByTestId("publish-proposal"));
      const publishModal = page.getByTestId("publish-modal");
      await expect(publishModal).toBeVisible();
      await expectInside(
        publishModal,
        page.getByTestId("demo-stage"),
        "publish modal",
      );
      await activate(publishModal.getByRole("button", { name: "Cancel" }));
      await expect(publishModal).toBeHidden();

      await page.goto("/demo/northstar?step=17");
      await activate(
        page
          .locator(
            '[data-demo-anchor="comparison-inspect-backup-stream"]:visible',
          )
          .first(),
      );
      const evidenceDrawer = page.getByTestId("evidence-drawer");
      await expect(evidenceDrawer).toBeVisible();
      await expectInside(
        evidenceDrawer,
        page.getByTestId("demo-stage"),
        "evidence drawer",
      );
      await activate(
        evidenceDrawer.getByRole("button", { name: /^Close /i }).first(),
      );

      await page.goto("/demo/northstar?step=finish");
      const finishOverlay = page.getByTestId("finish-overlay");
      const finishCard = page.getByTestId("finish-card");
      const finishClose = page.getByTestId("finish-close");
      await expect(finishCard).toBeVisible();
      await expectHorizontallyInside(finishCard, finishOverlay, "finish card");
      await expect(finishClose).toBeVisible();
      await expect(finishClose).toBeInViewport();
      await finishCard.evaluate((element) => {
        element.scrollTop = element.scrollHeight;
      });
      await expect(page.getByTestId("finish-explore")).toBeVisible();
      await expect(page.getByTestId("finish-explore")).toBeInViewport();

      await page.goto("/demo/northstar?step=1");
      await activate(
        page
          .getByTestId("tour-callout")
          .getByRole("button", { name: /Explore on my own/i }),
      );
      await expect(page.getByTestId("resume-tour-banner")).toBeVisible();
      await expect(page.getByTestId("tour-callout")).toHaveCount(0);
      await expect(page.getByTestId("player-next")).toBeEnabled();
      for (const action of [
        "copy",
        "view",
        "edit",
        "duplicate",
        "delete",
        "share",
      ]) {
        await activate(page.getByTestId("player-next"));
        await expect(page.getByTestId("scene-dashboard")).toBeVisible();
        await expect(
          page.getByTestId(`proposal-action-${action}-northstar`),
        ).toBeVisible();
      }
      await activate(page.getByTestId("player-next"));
      await expect(page.getByTestId("scene-dashboard")).toBeVisible();
      await expect(page.getByTestId("create-proposal")).toBeVisible();
      await activate(page.getByTestId("player-next"));
      await expect(page.getByTestId("scene-sources")).toBeVisible();
      await expect(page.getByTestId("assistant-send-brief")).toBeVisible();
      await activate(page.getByTestId("player-next"));
      await expect(page.getByTestId("scene-requirements")).toBeVisible();
      await activate(page.getByTestId("use-sample-files"));
      await expect(page.getByTestId("extract-requirements")).toBeEnabled();
      await activate(page.getByTestId("extract-requirements"));
      await activate(page.getByTestId("fact-citation-union-labor"));
      await expect(page.getByTestId("citation-drawer")).toBeVisible();
      await expect(page.getByTestId("scene-requirements")).toBeVisible();
      await activate(
        page
          .getByTestId("citation-drawer")
          .getByRole("button", { name: /^Close /i })
          .first(),
      );
      await expectNoPageOverflow(page);
    });
  });
}

test("responsive modes switch at their intended boundaries", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const width of [767, 768, 1023, 1024, 1279, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await waitForFonts(page);

    // The simplified landing header intentionally keeps only the logo and waitlist CTA.
    const landingNav = page.getByRole("navigation", {
      name: "Primary navigation",
      includeHidden: true,
    });
    await expect(landingNav).toHaveCount(0);
    await page.goto("/demo/northstar?step=17");
    await waitForFonts(page);
    const productNav = page.getByRole("navigation", {
      name: "RFPilot sections",
      includeHidden: true,
    });
    await expect(productNav).toHaveCount(1);
    if (width >= 1024) await expect(productNav).toBeVisible();
    else await expect(productNav).toBeHidden();

    if (width >= 1280) {
      await expect(page.getByTestId("comparison-table")).toBeVisible();
      await expect(page.getByTestId("comparison-cards")).toBeHidden();
    } else {
      await expect(page.getByTestId("comparison-table")).toBeHidden();
      await expect(page.getByTestId("comparison-cards")).toBeVisible();
    }
    await expectNoProductOverflow(page);
  }
});
