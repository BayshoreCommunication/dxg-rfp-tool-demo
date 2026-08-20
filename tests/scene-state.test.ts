import {
  initialSceneState,
  sceneReducer,
  sceneStateForStep,
  type SceneState,
} from "@/lib/scene-state";

const reduce = (state: SceneState, ...actions: Parameters<typeof sceneReducer>[1][]) =>
  actions.reduce(sceneReducer, state);

describe("sceneReducer", () => {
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
      { type: "choose-clarification", optionId: "optional" },
      { type: "apply-clarification" },
    );
    expect(applied.clarificationApplied).toBe(true);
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
    expect(step8.clarificationApplied).toBe(true);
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
      "clarificationApplied",
      "readinessReviewed",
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
