import {
  initialSceneState,
  sceneReducer,
  sceneStateForStep,
  type SceneState,
} from "@/lib/scene-state";

const reduce = (state: SceneState, ...actions: Parameters<typeof sceneReducer>[1][]) =>
  actions.reduce(sceneReducer, state);

describe("sceneReducer", () => {
  it("creates the proposal workspace when the event brief is sent", () => {
    const state = sceneReducer(initialSceneState, { type: "request-analysis" });
    expect(state.proposalCreated).toBe(true);
    expect(state.analysisRequested).toBe(true);
    expect(state.eventFormat).toBe("hybrid");
  });

  it("starts a deterministic ingest sequence when sample sources are added", () => {
    const state = sceneReducer(initialSceneState, { type: "add-sample-sources" });
    expect(state.sourcesAdded).toBe(true);
    expect(state.ingestPhase).toBe("scanning");
  });

  it("ignores a second add so the ingest sequence cannot restart", () => {
    const once = sceneReducer(initialSceneState, { type: "add-sample-sources" });
    const ready = sceneReducer(once, { type: "set-ingest-phase", phase: "ready" });
    expect(sceneReducer(ready, { type: "add-sample-sources" })).toBe(ready);
  });

  it("refuses to apply a clarification before an option is chosen", () => {
    const state = sceneReducer(initialSceneState, { type: "apply-clarification" });
    expect(state.clarificationApplied).toBe(false);

    const applied = reduce(
      initialSceneState,
      { type: "request-analysis" },
      { type: "set-clarification-detail", field: "totalAttendance", value: "450" },
      { type: "set-clarification-detail", field: "eventStartDate", value: "2026-09-14" },
      { type: "set-clarification-detail", field: "eventRoomCount", value: "3" },
      { type: "advance-clarification-question" },
      { type: "advance-clarification-question" },
      { type: "advance-clarification-question" },
      { type: "choose-clarification", optionId: "optional" },
      { type: "apply-clarification" },
    );
    expect(applied.clarificationApplied).toBe(true);
    expect(applied.eventEndDate).toBe("2026-09-16");
  });

  it("extracts requirements only after attached sources are ready", () => {
    const withoutSources = sceneReducer(initialSceneState, {
      type: "extract-requirements",
    });
    expect(withoutSources).toBe(initialSceneState);

    const scanning = sceneReducer(initialSceneState, { type: "add-sample-sources" });
    expect(sceneReducer(scanning, { type: "extract-requirements" })).toBe(scanning);

    const ready = sceneReducer(scanning, { type: "set-ingest-phase", phase: "ready" });
    expect(
      sceneReducer(ready, { type: "extract-requirements" }).requirementsExtracted,
    ).toBe(true);
  });

  it("generates a draft before it can be reviewed", () => {
    const generating = sceneReducer(initialSceneState, { type: "request-draft" });
    expect(generating.readinessReviewed).toBe(true);
    expect(generating.draftStatus).toBe("generating");
    expect(sceneReducer(generating, { type: "review-draft" })).toBe(generating);

    const complete = sceneReducer(generating, { type: "complete-draft" });
    const started = sceneReducer(complete, { type: "start-draft-review" });
    const atFinalSection = Array.from({ length: 7 }).reduce<SceneState>(
      (state) => sceneReducer(state, { type: "advance-draft-review" }),
      started,
    );
    const reviewed = sceneReducer(atFinalSection, { type: "review-draft" });
    expect(complete.draftStatus).toBe("complete");
    expect(started.draftReviewStep).toBe(1);
    expect(atFinalSection.draftReviewStep).toBe(8);
    expect(reviewed.draftReviewed).toBe(true);
  });

  it("does not allow jumping to the final section to bypass review completion", () => {
    const complete = reduce(
      initialSceneState,
      { type: "request-draft" },
      { type: "complete-draft" },
      { type: "start-draft-review" },
      { type: "set-draft-review-step", step: 8 },
    );

    expect(complete.draftReviewStep).toBe(8);
    expect(sceneReducer(complete, { type: "review-draft" })).toBe(complete);
  });

  it("closes the publish dialog when publication is confirmed", () => {
    const state = reduce(
      initialSceneState,
      { type: "open-publish-dialog" },
      { type: "confirm-publish" },
    );
    expect(state.published).toBe(true);
    expect(state.publishDialogOpen).toBe(false);
  });

  it("resets every flag", () => {
    const dirty = reduce(
      initialSceneState,
      { type: "create-proposal" },
      { type: "add-sample-sources" },
      { type: "request-analysis" },
      { type: "set-ingest-phase", phase: "ready" },
      { type: "extract-requirements" },
      { type: "request-draft" },
      { type: "complete-draft" },
      { type: "review-draft" },
      { type: "open-fact-citation", factId: "union-labor" },
      { type: "confirm-publish" },
    );
    expect(sceneReducer(dirty, { type: "reset" })).toEqual(initialSceneState);
  });
});

describe("sceneStateForStep", () => {
  it("gives a deep link the prerequisite state its scene assumes", () => {
    const step8 = sceneStateForStep(8);
    expect(step8.sourcesAdded).toBe(true);
    expect(step8.ingestPhase).toBe("ready");
    expect(step8.requirementsExtracted).toBe(true);
    expect(step8.clarificationApplied).toBe(true);
    expect(step8.draftStatus).toBe("complete");
    expect(step8.draftReviewed).toBe(true);
    expect(step8.published).toBe(true);
    expect(step8.comparisonRequested).toBe(true);
  });

  it("leaves step one untouched", () => {
    expect(sceneStateForStep(1)).toEqual(initialSceneState);
  });

  it("never opens a drawer or modal for a deep link", () => {
    for (let step = 1; step <= 9; step += 1) {
      const state = sceneStateForStep(step);
      expect(state.openFactCitationId).toBeNull();
      expect(state.openEvidenceRequirementId).toBeNull();
      expect(state.publishDialogOpen).toBe(false);
    }
  });

  it("advances monotonically — nothing already true becomes false later", () => {
    const flags = [
      "proposalCreated",
      "sourcesAdded",
      "analysisRequested",
      "requirementsExtracted",
      "clarificationApplied",
      "readinessReviewed",
      "draftReviewed",
      "published",
      "comparisonRequested",
    ] as const;

    for (const flag of flags) {
      let seenTrue = false;
      for (let step = 1; step <= 9; step += 1) {
        const value = sceneStateForStep(step)[flag];
        if (value) seenTrue = true;
        else expect(seenTrue).toBe(false);
      }
      expect(seenTrue).toBe(true);
    }
  });
});
