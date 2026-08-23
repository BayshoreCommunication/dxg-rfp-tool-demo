import { getTour, northstarTour, resolveStepText, tours, VENDOR_COMPARISON_STEP } from "@/data/tours";
import { initialSceneState, sceneStateForStep } from "@/lib/scene-state";

describe("tour configuration", () => {
  it("registers the Northstar tour and resolves it by id", () => {
    expect(getTour("northstar")).toBe(northstarTour);
    expect(getTour("does-not-exist")).toBeUndefined();
    expect(tours).toContain(northstarTour);
  });

  it("has nine steps numbered consecutively from one", () => {
    expect(northstarTour.steps).toHaveLength(9);
    northstarTour.steps.forEach((step, index) => {
      expect(step.number).toBe(index + 1);
    });
  });

  it("gives every step a unique id and a unique required interaction", () => {
    const ids = northstarTour.steps.map((step) => step.id);
    const interactions = northstarTour.steps.map((step) => step.requiredInteraction);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(interactions).size).toBe(interactions.length);
    expect(interactions).toEqual([
      "dashboard.create-proposal",
      "sources.send-brief",
      "requirements.continue",
      "clarification.apply",
      "readiness.generate-draft",
      "publish.view-responses",
      "responses.compare",
      "comparison.inspect-citations",
      "recommendation.finish",
    ]);
  });

  it("preserves the simulated product routes used by demo and embed consumers", () => {
    expect(northstarTour.steps.map((step) => step.browserPath)).toEqual([
      "/proposals",
      "/proposals/add-new-proposal",
      "/proposals/nls-2026-rfp-01/assistant",
      "/proposals/nls-2026-rfp-01/assistant",
      "/proposals/nls-2026-rfp-01/assistant",
      "/proposals/nls-2026-rfp-01/assistant",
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
    const requirements = northstarTour.steps[2]!;
    expect(requirements.anchor(initialSceneState)).toBe("assistant-continue-from-chat");
    expect(requirements.anchor({ ...initialSceneState, sourcesAdded: true })).toBe(
      "assistant-extract-requirements",
    );

    const readiness = northstarTour.steps[4]!;
    expect(readiness.anchor(initialSceneState)).toBe("proposal-check-readiness");
    expect(readiness.anchor({ ...initialSceneState, readinessReviewed: true })).toBe(
      "proposal-generate-draft",
    );

    const clarification = northstarTour.steps[3]!;
    expect(clarification.anchor(initialSceneState)).toBe("clarification-attendance");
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

    const publish = northstarTour.steps[5]!;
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
      "publish-view-responses",
    );
  });

  it("reserves manual advance for the steps that open a drawer", () => {
    const manual = northstarTour.steps
      .filter((step) => step.advance === "manual")
      .map((step) => step.id);
    expect(manual).toEqual(["comparison"]);
  });

  it("points the vendor-comparison shortcut at a real step", () => {
    expect(VENDOR_COMPARISON_STEP).toBeGreaterThanOrEqual(7);
    expect(VENDOR_COMPARISON_STEP).toBeLessThanOrEqual(northstarTour.steps.length);
    const step = northstarTour.steps[VENDOR_COMPARISON_STEP - 1]!;
    expect(["responses", "comparison"]).toContain(step.scene);
  });

  it("carries welcome and finish copy", () => {
    expect(northstarTour.welcome.primaryCta).toBe("Start tour");
    expect(northstarTour.welcome.secondaryCta).toBe("Explore on my own");
    expect(northstarTour.finish.primaryCta).toBe("Join our waitlist");
    expect(northstarTour.finish.secondaryCta).toBe("Restart tour");
    expect(northstarTour.finish.tertiaryCta).toBe("Explore the product demo");
  });
});
