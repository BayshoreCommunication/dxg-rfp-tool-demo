import { getTour, northstarTour, resolveStepText, tours, VENDOR_COMPARISON_STEP } from "@/data/tours";
import {
  campaignInvitationCopy,
  campaignSampleRecipients,
  initialSceneState,
  sceneStateForStep,
} from "@/lib/scene-state";

describe("tour configuration", () => {
  it("registers the Northstar tour and resolves it by id", () => {
    expect(getTour("northstar")).toBe(northstarTour);
    expect(getTour("does-not-exist")).toBeUndefined();
    expect(tours).toContain(northstarTour);
  });

  it("has thirteen steps numbered consecutively from one", () => {
    expect(northstarTour.steps).toHaveLength(13);
    northstarTour.steps.forEach((step, index) => {
      expect(step.number).toBe(index + 1);
    });
  });

  it("starts with Dashboard, action review, New Proposal, then its workspace", () => {
    expect(
      northstarTour.steps.slice(0, 4).map(({ id, scene, navId, browserPath }) => ({
        id,
        scene,
        navId,
        browserPath,
      })),
    ).toEqual([
      {
        id: "dashboard",
        scene: "dashboard-home",
        navId: "dashboard",
        browserPath: "/dashboard",
      },
      {
        id: "proposals",
        scene: "dashboard",
        navId: "proposals",
        browserPath: "/proposals",
      },
      {
        id: "new-proposal",
        scene: "dashboard",
        navId: "proposals",
        browserPath: "/proposals",
      },
      {
        id: "sources",
        scene: "sources",
        navId: "proposals",
        browserPath: "/proposals/add-new-proposal",
      },
    ]);

    const proposalOverview = northstarTour.steps[1]!;
    expect(proposalOverview.requiredInteraction).toBeNull();
    expect(proposalOverview.advance).toBe("manual");
    expect(proposalOverview.anchor(initialSceneState)).toBe(
      "proposal-actions-northstar",
    );
  });

  it("gives every step a unique id and every interactive step a unique requirement", () => {
    const ids = northstarTour.steps.map((step) => step.id);
    const interactions = northstarTour.steps.map((step) => step.requiredInteraction);
    const requiredInteractions = interactions.filter((interaction) => interaction !== null);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(requiredInteractions).size).toBe(requiredInteractions.length);
    expect(interactions).toEqual([
      "dashboard.open-proposals",
      null,
      "dashboard.create-proposal",
      "sources.send-brief",
      "requirements.continue",
      "clarification.apply",
      "readiness.generate-draft",
      "publish.confirm",
      "share.open-campaign",
      "campaign.view-responses",
      "responses.compare",
      "comparison.inspect-citations",
      "recommendation.finish",
    ]);
  });

  it("preserves the simulated product routes used by demo and embed consumers", () => {
    expect(northstarTour.steps.map((step) => step.browserPath)).toEqual([
      "/dashboard",
      "/proposals",
      "/proposals",
      "/proposals/add-new-proposal",
      "/proposals/nls-2026-rfp-01/assistant",
      "/proposals/nls-2026-rfp-01/assistant",
      "/proposals/nls-2026-rfp-01/assistant",
      "/proposals/nls-2026-rfp-01/assistant",
      "/proposals",
      "/email/send-email?proposalId=nls-2026-rfp-01",
      "/vendor-responses/nls-2026-rfp-01",
      "/proposals/nls-2026-rfp-01/intelligence/comparisons/run-2/requirements",
      "/proposals/nls-2026-rfp-01/intelligence/comparisons/run-2/overview",
    ]);
  });

  it("gives every step the copy the callout needs", () => {
    for (const step of northstarTour.steps) {
      const state = sceneStateForStep(step.number);
      expect(step.title.length).toBeGreaterThan(0);
      expect(step.eyebrow.length).toBeGreaterThan(0);
      expect(resolveStepText(step.body, state, false).length).toBeGreaterThan(20);
      expect(resolveStepText(step.actionHint, state, false).length).toBeGreaterThan(0);
      expect(step.browserPath.startsWith("/")).toBe(true);
    }
  });

  it("resolves an anchor id for every step in both fresh and prerequisite state", () => {
    for (const step of northstarTour.steps) {
      expect(step.anchor(initialSceneState)).toMatch(/^[a-z0-9-]+$/);
      expect(step.anchor(sceneStateForStep(step.number))).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("moves the anchor as the scene progresses on multi-part steps", () => {
    const requirements = northstarTour.steps[4]!;
    expect(requirements.anchor(initialSceneState)).toBe("assistant-continue-from-chat");
    expect(requirements.anchor({ ...initialSceneState, sourcesAdded: true })).toBe(
      "assistant-extract-requirements",
    );

    const readiness = northstarTour.steps[6]!;
    expect(readiness.anchor(initialSceneState)).toBe("proposal-check-readiness");
    expect(readiness.anchor({ ...initialSceneState, readinessReviewed: true })).toBe(
      "proposal-generate-draft",
    );

    const clarification = northstarTour.steps[5]!;
    expect(clarification.anchor(initialSceneState)).toBe("clarification-attendance");
    const guidedClarification = sceneStateForStep(6);
    expect(clarification.anchor(guidedClarification)).toBe(
      "clarification-next-question",
    );
    expect(
      resolveStepText(clarification.actionHint, guidedClarification, false),
    ).toBe("Click Save & next question");
    expect(resolveStepText(clarification.body, guidedClarification, false)).toContain(
      "continue without typing",
    );
    for (const clarificationQuestionStep of [2, 3]) {
      const guidedQuestion = {
        ...guidedClarification,
        clarificationQuestionStep,
      };
      expect(clarification.anchor(guidedQuestion)).toBe(
        "clarification-next-question",
      );
      expect(
        resolveStepText(clarification.actionHint, guidedQuestion, false),
      ).toBe("Click Save & next question");
    }
    expect(
      clarification.anchor({ ...initialSceneState, totalAttendance: "450" }),
    ).toBe("clarification-next-question");
    expect(
      clarification.anchor({ ...initialSceneState, clarificationQuestionStep: 2 }),
    ).toBe("clarification-start-date");
    expect(
      clarification.anchor({
        ...initialSceneState,
        clarificationQuestionStep: 2,
        eventStartDate: "2026-09-14",
        eventEndDate: "2026-09-16",
      }),
    ).toBe("clarification-next-question");
    expect(
      clarification.anchor({
        ...initialSceneState,
        clarificationQuestionStep: 4,
        clarificationChoiceId: "optional",
      }),
    ).toBe("clarification-apply");

    const publish = northstarTour.steps[7]!;
    expect(publish.anchor(initialSceneState)).toBe("review-generated-draft");
    expect(publish.anchor({ ...initialSceneState, draftReviewStep: 1 })).toBe(
      "proposal-review-next",
    );
    expect(publish.anchor({ ...initialSceneState, draftReviewStep: 8 })).toBe(
      "proposal-complete-review",
    );
    expect(publish.anchor({ ...initialSceneState, draftReviewed: true })).toBe(
      "publish-button",
    );
    expect(publish.anchor({ ...initialSceneState, published: true })).toBe(
      "publish-success",
    );

    const campaign = northstarTour.steps.find((step) => step.id === "campaign")!;
    expect(campaign.anchor(initialSceneState)).toBe("campaign-recipients");
    expect(campaign.anchor(sceneStateForStep(10))).toBe("campaign-generate-draft");
    expect(sceneStateForStep(10).campaignRecipients).toBe(campaignSampleRecipients);
    expect(
      campaign.anchor({
        ...initialSceneState,
        campaignRecipients: "not-an-email",
      }),
    ).toBe("campaign-recipients");
    expect(
      campaign.anchor({
        ...initialSceneState,
        campaignRecipients: "bids@signalhouse.example",
      }),
    ).toBe("campaign-generate-draft");
    expect(
      campaign.anchor({
        ...initialSceneState,
        campaignRecipients: "bids@signalhouse.example",
        campaignPersonalized: true,
        campaignSubject: "",
        campaignMessage: campaignInvitationCopy.personalizedMessage,
      }),
    ).toBe("campaign-subject");
    expect(
      resolveStepText(
        campaign.actionHint,
        {
          ...initialSceneState,
          campaignRecipients: "bids@signalhouse.example",
          campaignPersonalized: true,
          campaignSubject: "",
          campaignMessage: campaignInvitationCopy.personalizedMessage,
        },
        false,
      ),
    ).toBe("Add an invitation subject");
    expect(
      campaign.anchor({
        ...initialSceneState,
        campaignRecipients: "bids@signalhouse.example",
        campaignPersonalized: true,
        campaignSubject: campaignInvitationCopy.personalizedSubject,
        campaignMessage: "   ",
      }),
    ).toBe("campaign-message");
    expect(
      resolveStepText(
        campaign.actionHint,
        {
          ...initialSceneState,
          campaignRecipients: "bids@signalhouse.example",
          campaignPersonalized: true,
          campaignSubject: campaignInvitationCopy.personalizedSubject,
          campaignMessage: "   ",
        },
        false,
      ),
    ).toBe("Add an invitation message");
    expect(
      campaign.anchor({
        ...initialSceneState,
        campaignRecipients: "bids@signalhouse.example",
        campaignPersonalized: true,
        campaignSubject: campaignInvitationCopy.personalizedSubject,
        campaignMessage: campaignInvitationCopy.personalizedMessage,
      }),
    ).toBe("campaign-send");
    expect(
      campaign.anchor({
        ...initialSceneState,
        campaignRecipients: "bids@signalhouse.example",
        campaignPersonalized: true,
        campaignStatus: "sending",
      }),
    ).toBe("campaign-send");
    expect(
      campaign.anchor({
        ...initialSceneState,
        campaignRecipients: "bids@signalhouse.example",
        campaignPersonalized: true,
        campaignStatus: "sent",
      }),
    ).toBe("campaign-view-responses");
  });

  it("reserves manual advance for informational review and comparison evidence", () => {
    const manual = northstarTour.steps
      .filter((step) => step.advance === "manual")
      .map((step) => step.id);
    expect(manual).toEqual(["proposals", "comparison"]);
  });

  it("points the vendor-comparison shortcut at a real step", () => {
    expect(VENDOR_COMPARISON_STEP).toBe(12);
    expect(VENDOR_COMPARISON_STEP).toBeLessThanOrEqual(northstarTour.steps.length);
    const step = northstarTour.steps[VENDOR_COMPARISON_STEP - 1]!;
    expect(step.id).toBe("comparison");
    expect(step.scene).toBe("comparison");
  });

  it("carries welcome and finish copy", () => {
    expect(northstarTour.welcome.primaryCta).toBe("Start tour");
    expect(northstarTour.welcome.secondaryCta).toBe("Explore on my own");
    expect(northstarTour.finish.primaryCta).toBe("Join our waitlist");
    expect(northstarTour.finish.secondaryCta).toBe("Restart tour");
    expect(northstarTour.finish.tertiaryCta).toBe("Explore the product demo");
  });
});
