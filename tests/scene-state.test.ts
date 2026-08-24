import {
  campaignInvitationCopy,
  campaignSampleRecipients,
  campaignRecipientsAreValid,
  clarificationSampleAnswers,
  initialSceneState,
  parseCampaignRecipients,
  sceneReducer,
  sceneStateForStep,
  type SceneState,
} from "@/lib/scene-state";

const TOTAL_STEPS = 18;
const SAMPLE_RECIPIENTS =
  "bids@signalhouse.example, proposals@harborlight.example";

const reduce = (state: SceneState, ...actions: Parameters<typeof sceneReducer>[1][]) =>
  actions.reduce(sceneReducer, state);

describe("campaign recipients", () => {
  it("parses supported separators and requires every address to be valid", () => {
    expect(
      parseCampaignRecipients(
        "bids@signalhouse.example; proposals@harborlight.example\nrfp@lakesidelive.example",
      ),
    ).toEqual([
      "bids@signalhouse.example",
      "proposals@harborlight.example",
      "rfp@lakesidelive.example",
    ]);
    expect(campaignRecipientsAreValid(SAMPLE_RECIPIENTS)).toBe(true);
    expect(campaignRecipientsAreValid("")).toBe(false);
    expect(campaignRecipientsAreValid("not-an-email")).toBe(false);
    expect(campaignRecipientsAreValid("bids@real-vendor.com")).toBe(false);
    expect(
      campaignRecipientsAreValid(
        "bids@signalhouse.example, missing-at-sign.example",
      ),
    ).toBe(false);
    expect(
      campaignRecipientsAreValid(
        "bids@signalhouse.example, buyer@real-vendor.com",
      ),
    ).toBe(false);
  });
});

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

  it("publishes only after the draft is reviewed and its dialog is open", () => {
    expect(
      sceneReducer(initialSceneState, { type: "open-publish-dialog" }),
    ).toBe(initialSceneState);
    expect(
      sceneReducer(initialSceneState, { type: "confirm-publish" }),
    ).toBe(initialSceneState);

    const reviewed = { ...initialSceneState, draftReviewed: true };
    expect(sceneReducer(reviewed, { type: "confirm-publish" })).toBe(reviewed);

    const open = sceneReducer(reviewed, { type: "open-publish-dialog" });
    expect(open.publishDialogOpen).toBe(true);
    const published = sceneReducer(open, { type: "confirm-publish" });
    expect(published.published).toBe(true);
    expect(published.publishDialogOpen).toBe(false);
  });

  it("only opens the campaign from a published proposal", () => {
    expect(
      sceneReducer(initialSceneState, { type: "open-share-campaign" }),
    ).toBe(initialSceneState);

    const published = { ...initialSceneState, published: true };
    const shared = sceneReducer(published, { type: "open-share-campaign" });
    expect(shared.shareOpened).toBe(true);
  });

  it("ignores campaign edits and actions until publication has been shared", () => {
    const actions: Parameters<typeof sceneReducer>[1][] = [
      { type: "set-campaign-recipients", value: SAMPLE_RECIPIENTS },
      { type: "set-campaign-subject", value: "Edited subject" },
      { type: "set-campaign-message", value: "Edited message" },
      { type: "generate-personalized-campaign" },
      { type: "request-campaign-send" },
    ];

    for (const action of actions) {
      expect(sceneReducer(initialSceneState, action)).toBe(initialSceneState);
    }

    const published = { ...initialSceneState, published: true };
    for (const action of actions) {
      expect(sceneReducer(published, action)).toBe(published);
    }

    const shared = sceneReducer(published, { type: "open-share-campaign" });
    const edited = sceneReducer(shared, actions[0]!);
    expect(edited.campaignRecipients).toBe(SAMPLE_RECIPIENTS);
  });

  it("keeps campaign sending gated behind valid recipients and complete personalized copy", () => {
    const campaign = sceneStateForStep(15);
    const invalid = reduce(
      campaign,
      { type: "set-campaign-recipients", value: "not-an-email" },
      { type: "generate-personalized-campaign" },
      { type: "request-campaign-send" },
    );
    expect(invalid.campaignRecipients).toBe("not-an-email");
    expect(invalid.campaignPersonalized).toBe(false);
    expect(invalid.campaignStatus).toBe("draft");

    expect(
      sceneReducer(campaign, { type: "request-campaign-send" }),
    ).toBe(campaign);

    const personalized = reduce(
      campaign,
      { type: "set-campaign-recipients", value: SAMPLE_RECIPIENTS },
      { type: "generate-personalized-campaign" },
    );
    expect(personalized.campaignPersonalized).toBe(true);
    expect(personalized.campaignSubject).toBe(
      campaignInvitationCopy.personalizedSubject,
    );
    expect(personalized.campaignMessage).toBe(
      campaignInvitationCopy.personalizedMessage,
    );
    const sending = sceneReducer(personalized, {
      type: "request-campaign-send",
    });
    expect(sending.campaignStatus).toBe("sending");

    const sent = sceneReducer(sending, { type: "complete-campaign-send" });
    expect(sent.campaignStatus).toBe("sent");
    expect(
      sceneReducer(sent, {
        type: "set-campaign-recipients",
        value: "another@example.com",
      }),
    ).toBe(sent);
  });

  it("keeps valid invitation edits sendable without a manual review step", () => {
    const personalized = reduce(
      sceneStateForStep(15),
      { type: "set-campaign-recipients", value: SAMPLE_RECIPIENTS },
      { type: "generate-personalized-campaign" },
    );

    const changed = sceneReducer(personalized, {
      type: "set-campaign-recipients",
      value: "new-vendor@example.com",
    });
    expect(changed.campaignPersonalized).toBe(true);
    expect(
      sceneReducer(changed, { type: "request-campaign-send" }).campaignStatus,
    ).toBe("sending");

    const revisedSubject = sceneReducer(personalized, {
      type: "set-campaign-subject",
      value: `${campaignInvitationCopy.personalizedSubject} — revised`,
    });
    expect(
      sceneReducer(revisedSubject, { type: "request-campaign-send" })
        .campaignStatus,
    ).toBe("sending");

    const blankSubject = sceneReducer(personalized, {
      type: "set-campaign-subject",
      value: "   ",
    });
    expect(
      sceneReducer(blankSubject, { type: "request-campaign-send" }),
    ).toBe(blankSubject);

    const subjectRestored = sceneReducer(blankSubject, {
      type: "set-campaign-subject",
      value: campaignInvitationCopy.personalizedSubject,
    });
    expect(
      sceneReducer(subjectRestored, { type: "request-campaign-send" })
        .campaignStatus,
    ).toBe("sending");

    const blankMessage = sceneReducer(subjectRestored, {
      type: "set-campaign-message",
      value: "",
    });
    expect(
      sceneReducer(blankMessage, { type: "request-campaign-send" }),
    ).toBe(blankMessage);
  });

  it("resets every flag", () => {
    const dirty = reduce(
      sceneStateForStep(15),
      { type: "set-campaign-recipients", value: SAMPLE_RECIPIENTS },
      { type: "generate-personalized-campaign" },
      { type: "request-campaign-send" },
      { type: "complete-campaign-send" },
      { type: "open-fact-citation", factId: "union-labor" },
      { type: "open-evidence", requirementId: "backup-stream" },
      { type: "request-comparison" },
    );
    expect(dirty.campaignStatus).toBe("sent");
    const reset = sceneReducer(dirty, { type: "reset" });
    expect(reset).toEqual(initialSceneState);
    expect(reset.campaignSubject).toBe(campaignInvitationCopy.defaultSubject);
    expect(reset.campaignMessage).toBe(campaignInvitationCopy.defaultMessage);
  });
});

describe("sceneStateForStep", () => {
  it("prefills the typed clarification answers for the guided eleventh step", () => {
    const step10 = sceneStateForStep(10);
    const step11 = sceneStateForStep(11);

    expect(step10.totalAttendance).toBe("");
    expect(step10.eventStartDate).toBe("");
    expect(step10.eventRoomCount).toBe("");
    expect(step11.clarificationQuestionStep).toBe(1);
    expect(step11.totalAttendance).toBe(
      clarificationSampleAnswers.totalAttendance,
    );
    expect(step11.eventStartDate).toBe(
      clarificationSampleAnswers.eventStartDate,
    );
    expect(step11.eventEndDate).toBe(clarificationSampleAnswers.eventEndDate);
    expect(step11.eventRoomCount).toBe(
      clarificationSampleAnswers.eventRoomCount,
    );
    expect(step11.clarificationChoiceId).toBeNull();
    expect(step11.clarificationApplied).toBe(false);
  });

  it("gives campaign and response deep links only their prerequisite state", () => {
    const step14 = sceneStateForStep(14);
    const step15 = sceneStateForStep(15);
    const step16 = sceneStateForStep(16);
    const step17 = sceneStateForStep(17);

    expect(step14.published).toBe(true);
    expect(step14.shareOpened).toBe(false);

    expect(step15.sourcesAdded).toBe(true);
    expect(step15.ingestPhase).toBe("ready");
    expect(step15.requirementsExtracted).toBe(true);
    expect(step15.clarificationApplied).toBe(true);
    expect(step15.draftStatus).toBe("complete");
    expect(step15.draftReviewed).toBe(true);
    expect(step15.published).toBe(true);
    expect(step15.shareOpened).toBe(true);
    expect(step15.campaignRecipients).toBe(campaignSampleRecipients);
    expect(campaignRecipientsAreValid(step15.campaignRecipients)).toBe(true);
    expect(step15.campaignSubject).toBe(campaignInvitationCopy.defaultSubject);
    expect(step15.campaignMessage).toBe(campaignInvitationCopy.defaultMessage);
    expect(step15.campaignPersonalized).toBe(false);
    expect(step15.campaignStatus).toBe("draft");
    expect(step15.comparisonRequested).toBe(false);

    expect(step16.campaignStatus).toBe("sent");
    expect(campaignRecipientsAreValid(step16.campaignRecipients)).toBe(true);
    expect(step16.campaignSubject).toBe(
      campaignInvitationCopy.personalizedSubject,
    );
    expect(step16.campaignMessage).toBe(
      campaignInvitationCopy.personalizedMessage,
    );
    expect(step16.campaignPersonalized).toBe(true);
    expect(step16.comparisonRequested).toBe(false);

    expect(step17.campaignStatus).toBe("sent");
    expect(step17.comparisonRequested).toBe(true);
  });

  it("keeps Dashboard, proposal actions, New Proposal, and Sources clean", () => {
    for (let step = 1; step <= 9; step += 1) {
      expect(sceneStateForStep(step)).toEqual(initialSceneState);
    }

    expect(sceneStateForStep(10)).toMatchObject({
      proposalCreated: true,
      analysisRequested: true,
    });
  });

  it("never opens a drawer or modal for a deep link", () => {
    for (let step = 1; step <= TOTAL_STEPS; step += 1) {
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
      "shareOpened",
      "campaignPersonalized",
      "comparisonRequested",
    ] as const;

    for (const flag of flags) {
      let seenTrue = false;
      for (let step = 1; step <= TOTAL_STEPS; step += 1) {
        const value = sceneStateForStep(step)[flag];
        if (value) seenTrue = true;
        else expect(seenTrue).toBe(false);
      }
      expect(seenTrue).toBe(true);
    }
  });

  it("does not pre-send the campaign until the responses step", () => {
    for (let step = 1; step <= 15; step += 1) {
      expect(sceneStateForStep(step).campaignStatus).toBe("draft");
    }
    for (let step = 16; step <= TOTAL_STEPS; step += 1) {
      expect(sceneStateForStep(step).campaignStatus).toBe("sent");
    }
  });
});
