import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import emailjs from "@emailjs/browser";

import DemoPlayer from "@/components/demo-player/DemoPlayer";
import { DemoProvider } from "@/components/demo-player/DemoStore";
import { northstarTour } from "@/data/tours";
import type { DemoEvent } from "@/lib/demo-events";
import {
  campaignInvitationCopy,
  campaignSampleRecipients,
} from "@/lib/scene-state";
import type { DemoPosition } from "@/lib/step-url";

const mockRouterPush = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockRouterPush }),
}));

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({
    href,
    children,
    ...rest
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

jest.mock("@emailjs/browser", () => ({
  __esModule: true,
  default: { send: jest.fn() },
}));

const emailjsSendMock = emailjs.send as jest.MockedFunction<typeof emailjs.send>;

const renderPlayer = (
  position: DemoPosition = { kind: "welcome" },
  embedded = false,
) => {
  const emit = jest.fn<unknown, [DemoEvent, unknown?]>();
  const user = userEvent.setup();
  const view = render(
    <DemoProvider
      tour={northstarTour}
      initialPosition={position}
      embedded={embedded}
      emit={emit}
    >
      <DemoPlayer />
    </DemoProvider>,
  );
  return { emit, user, view };
};

const names = (emit: jest.Mock) => emit.mock.calls.map((call) => (call[0] as DemoEvent).name);

beforeEach(() => mockRouterPush.mockClear());

const callout = () => screen.getByTestId("tour-callout");
const TOTAL_STEPS = northstarTour.steps.length;

const expectStep = async (stepNumber: number) => {
  await waitFor(
    () => expect(callout()).toHaveTextContent(`${stepNumber} of ${TOTAL_STEPS}`),
    { timeout: 4000 },
  );
};

const completeDraftReview = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByTestId("review-generated-draft"));
  expect(screen.getByTestId("draft-review-workflow")).toBeInTheDocument();
  expect(screen.queryByTestId("publish-proposal")).not.toBeInTheDocument();
  for (let section = 1; section < 8; section += 1) {
    await user.click(screen.getByTestId("review-next-section"));
  }
  await user.click(screen.getByTestId("complete-draft-review"));
};

const answerKeyQuestions = async (user: ReturnType<typeof userEvent.setup>) => {
  expect(screen.getByTestId("clarification-attendance")).toHaveValue(450);
  expect(screen.getByTestId("clarification-attendance")).toHaveAttribute(
    "readonly",
  );
  await user.click(screen.getByTestId("clarification-next-question"));
  expect(screen.getByTestId("clarification-start-date")).toHaveValue(
    "2026-09-14",
  );
  expect(screen.getByTestId("clarification-start-date")).toHaveAttribute(
    "readonly",
  );
  await user.click(screen.getByTestId("clarification-next-question"));
  expect(screen.getByTestId("clarification-room-count")).toHaveValue(3);
  expect(screen.getByTestId("clarification-room-count")).toHaveAttribute(
    "readonly",
  );
  await user.click(screen.getByTestId("clarification-next-question"));
  await user.click(screen.getByTestId("clarification-option-optional"));
};

const sendCampaign = async (user: ReturnType<typeof userEvent.setup>) => {
  expect(screen.getByTestId("email-recipients")).toHaveValue(
    campaignSampleRecipients,
  );
  await user.click(screen.getByTestId("generate-personalized-draft"));
  expect(screen.getByTestId("email-review-confirmation")).toBeChecked();
  expect(screen.getByTestId("email-review-confirmation")).toBeDisabled();
  expect(screen.getByTestId("send-campaign")).toBeEnabled();
  await user.click(screen.getByTestId("send-campaign"));
  return screen.findByTestId("campaign-sent-status", {}, { timeout: 3000 });
};

describe("welcome screen", () => {
  it("offers Start tour and Explore on my own, and starts on step 1", async () => {
    const { user, emit } = renderPlayer();

    expect(screen.getByTestId("welcome-card")).toBeInTheDocument();
    expect(screen.queryByTestId("tour-callout")).not.toBeInTheDocument();

    await user.click(screen.getByTestId("start-tour"));

    expect(screen.queryByTestId("welcome-card")).not.toBeInTheDocument();
    await expectStep(1);
    expect(names(emit)).toContain("demo_started");
    expect(names(emit)).toContain("demo_step_viewed");
  });

  it("drops the guided overlay in explore mode and keeps a way back", async () => {
    const { user, emit } = renderPlayer();

    await user.click(screen.getByTestId("explore-on-my-own"));

    expect(screen.queryByTestId("tour-callout")).not.toBeInTheDocument();
    // The simulated product is still there and still clickable.
    expect(screen.getByTestId("dashboard-total-proposals")).toBeInTheDocument();
    expect(screen.getByTestId("resume-tour-banner")).toBeInTheDocument();
    expect(names(emit)).toContain("demo_explore_mode_entered");

    await user.click(screen.getByTestId("resume-tour-banner"));
    await expectStep(1);
    expect(names(emit)).toContain("demo_tour_resumed");
  });

  it("can be closed immediately without starting the guided tour", async () => {
    const { user, emit } = renderPlayer();

    await user.click(screen.getByTestId("close-welcome"));

    expect(screen.queryByTestId("welcome-card")).not.toBeInTheDocument();
    expect(screen.getByTestId("dashboard-total-proposals")).toBeInTheDocument();
    expect(screen.getByTestId("resume-tour-banner")).toBeInTheDocument();
    expect(names(emit)).toContain("demo_explore_mode_entered");
  });
});

describe("required-interaction gating", () => {
  it("walks through each proposal action before gating New Proposal", async () => {
    const { user, emit } = renderPlayer({ kind: "step", stepNumber: 1 });

    await expectStep(1);
    expect(screen.getByTestId("browser-frame")).toHaveTextContent("/dashboard");
    expect(screen.getByTestId("dashboard-total-proposals")).toHaveTextContent(
      "Total Proposals",
    );
    expect(screen.getByTestId("player-next")).toBeDisabled();

    // Clicking Next while it is disabled must not move the tour on.
    await user.click(screen.getByTestId("player-next"));
    await expectStep(1);

    await user.click(screen.getByTestId("dashboard-total-proposals"));

    const actions = await screen.findByTestId("proposal-action-overview");
    expect(actions).toHaveAccessibleName(
      "Actions for Northstar Leadership Summit 2026",
    );
    for (const label of ["Copy", "View", "Edit", "Duplicate", "Delete", "Share"]) {
      expect(actions).toHaveTextContent(label);
    }

    for (const [stepNumber, action] of [
      [2, "copy"],
      [3, "view"],
      [4, "edit"],
      [5, "duplicate"],
      [6, "delete"],
      [7, "share"],
    ] as const) {
      await expectStep(stepNumber);
      expect(screen.getByTestId("browser-frame")).toHaveTextContent("/proposals");
      expect(
        screen.getByTestId(`proposal-action-${action}-northstar`),
      ).toHaveAttribute(
        "data-demo-anchor",
        `proposal-action-${action}-northstar`,
      );
      expect(screen.getByTestId("player-next")).toBeEnabled();
      await user.click(screen.getByTestId("player-next"));
    }

    await expectStep(8);
    expect(screen.getByTestId("browser-frame")).toHaveTextContent("/proposals");
    expect(screen.getByTestId("create-proposal")).toHaveAccessibleName(
      "New Proposal",
    );
    expect(screen.getByTestId("player-next")).toBeDisabled();

    await user.click(screen.getByTestId("create-proposal"));
    await expectStep(9);

    const interactions = emit.mock.calls
      .map((call) => call[0] as DemoEvent)
      .filter((event) => event.name === "demo_step_interaction");
    expect(interactions).toHaveLength(2);
    expect(interactions).toMatchObject([
      {
        totalSteps: 18,
        stepNumber: 1,
        stepId: "dashboard",
        interactionId: "dashboard.open-proposals",
      },
      {
        totalSteps: 18,
        stepNumber: 8,
        stepId: "new-proposal",
        interactionId: "dashboard.create-proposal",
      },
    ]);
  });

  it("advances automatically once an auto step is satisfied", async () => {
    const { user, emit } = renderPlayer({ kind: "step", stepNumber: 11 });

    await expectStep(11);
    await answerKeyQuestions(user);
    // Answering the questions is not the required interaction until the set is applied.
    await expectStep(11);

    await user.click(screen.getByTestId("clarification-apply"));
    expect(screen.getByTestId("clarification-apply")).toHaveTextContent("Answers applied");
    await expectStep(12);

    const interactions = emit.mock.calls
      .map((call) => call[0] as DemoEvent)
      .filter((event) => event.name === "demo_step_interaction");
    expect(interactions).toHaveLength(1);
    expect(interactions[0]).toMatchObject({
      stepId: "clarification",
      interactionId: "clarification.apply",
    });
  });

  it("prefills and locks typed answers during the tour, then unlocks them in Explore", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 11 });

    await expectStep(11);
    const attendance = screen.getByTestId("clarification-attendance");
    expect(attendance).toHaveValue(450);
    expect(attendance).toHaveAttribute("readonly");
    expect(callout()).toHaveTextContent("Click Save & next question");

    await user.click(screen.getByTestId("explore-mode"));
    expect(screen.queryByTestId("tour-callout")).not.toBeInTheDocument();
    expect(attendance).not.toHaveAttribute("readonly");
    await user.clear(attendance);
    await user.type(attendance, "600");
    expect(attendance).toHaveValue(600);

    await user.clear(attendance);
    await user.click(screen.getByTestId("resume-tour-banner"));
    await expectStep(11);
    expect(attendance).toHaveValue(450);
    expect(attendance).toHaveAttribute("readonly");
    expect(callout()).toHaveTextContent("Click Save & next question");
  });

  it("keeps source extraction gated until both files are ready", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 10 });

    await expectStep(10);
    expect(screen.getByTestId("player-next")).toBeDisabled();
    expect(screen.queryByTestId("extract-requirements")).not.toBeInTheDocument();

    await user.click(screen.getByTestId("use-sample-files"));
    expect(screen.getByTestId("source-brief")).toBeInTheDocument();
    expect(screen.getByTestId("source-addendum")).toBeInTheDocument();
    expect(screen.getByTestId("player-next")).toBeDisabled();

    const extract = await screen.findByTestId("extract-requirements", {}, { timeout: 4000 });
    expect(extract).toBeEnabled();
    expect(callout()).toHaveTextContent("Click Extract requirements");

    await user.click(extract);

    await expectStep(11);
  });

  it("lets the visitor continue from chat without attaching files", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 10 });

    await expectStep(10);
    expect(callout()).toHaveTextContent("conversation-only or evidence-backed path");
    expect(screen.getByText(/Files and notes are optional/i)).toBeInTheDocument();

    await user.click(screen.getByTestId("continue-from-chat"));
    await expectStep(11);
    expect(await screen.findByText(/No files attached/i)).toBeInTheDocument();
  });

  it("requires the interaction again after stepping back", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 8 });

    await user.click(screen.getByTestId("create-proposal"));
    await expectStep(9);

    await user.click(screen.getByRole("button", { name: "Previous step" }));
    await expectStep(8);
    expect(screen.getByTestId("create-proposal")).toBeInTheDocument();
    expect(screen.getByTestId("player-next")).toBeDisabled();
  });
});

describe("scene continuity", () => {
  it("starts the AI workspace from the prefilled event brief", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 9 });

    await expectStep(9);
    const composer = screen.getByRole("textbox", {
      name: "Describe your event or ask for help",
    });
    expect((composer as HTMLTextAreaElement).value).toContain("Northstar Leadership Summit");

    await user.click(screen.getByTestId("assistant-send-brief"));
    expect(screen.getByRole("textbox", { name: "Describe your event or ask for help" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Proposal workspace prepared");
    await expectStep(10);
  });

  it("shows draft generation before opening a cited proposal artifact", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 12 });

    await expectStep(12);
    expect(screen.getByTestId("check-readiness")).toBeInTheDocument();
    expect(screen.queryByTestId("review-final-proposal")).not.toBeInTheDocument();

    await user.click(screen.getByTestId("check-readiness"));
    const generate = screen.getByTestId("review-final-proposal");
    expect(generate).toHaveTextContent("Generate proposal draft");

    await user.click(generate);
    expect(generate).toHaveAttribute("aria-busy", "true");
    expect(screen.getByTestId("draft-progress-card")).toHaveTextContent(
      "Creating your proposal draft",
    );

    await expectStep(13);
    expect(await screen.findByTestId("generated-draft")).toBeInTheDocument();
    expect(screen.getByTestId("draft-section-overview")).toBeInTheDocument();
    expect(screen.getByTestId("draft-section-rooms")).toBeInTheDocument();
  });

  it("reviews the generated draft and only publishes after explicit confirmation", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 13 });

    await expectStep(13);
    expect(screen.queryByTestId("campaign-view-responses")).not.toBeInTheDocument();
    expect(screen.queryByTestId("publish-proposal")).not.toBeInTheDocument();

    await completeDraftReview(user);
    expect(screen.getByTestId("publish-proposal")).toBeInTheDocument();

    await user.click(screen.getByTestId("publish-proposal"));
    const modal = screen.getByTestId("publish-modal");
    expect(
      within(modal).getByText(/does not notify, rank, select, or award a vendor/i),
    ).toBeInTheDocument();

    await user.click(screen.getByTestId("confirm-publish"));
    expect(screen.queryByTestId("publish-modal")).not.toBeInTheDocument();
    expect(screen.getByTestId("publish-success")).toHaveTextContent(
      "Published and live",
    );
    expect(screen.queryByTestId("campaign-view-responses")).not.toBeInTheDocument();
    // Confirming publication completes step 13 and moves to sharing, not responses.
    await expectStep(14);
    expect(screen.getByTestId("browser-frame")).toHaveTextContent("/proposals");
    expect(callout()).toHaveTextContent("Open the vendor invitation workflow");
    expect(screen.queryByTestId("campaign-view-responses")).not.toBeInTheDocument();
  }, 10_000);

  it("requires Share on the live Northstar proposal before opening the campaign", async () => {
    const { user, emit } = renderPlayer({ kind: "step", stepNumber: 14 });

    await expectStep(14);
    expect(screen.getByTestId("player-next")).toBeDisabled();
    expect(screen.getByTestId("share-northstar-proposal")).toHaveAccessibleName(
      "Share Northstar Leadership Summit 2026",
    );
    expect(screen.queryByTestId("email-recipients")).not.toBeInTheDocument();

    await user.click(screen.getByTestId("share-northstar-proposal"));

    await expectStep(15);
    expect(screen.getByTestId("browser-frame")).toHaveTextContent(
      "/email/send-email?proposalId=nls-2026-rfp-01",
    );
    expect(callout()).toHaveTextContent("Review and send the proposal invitation");
    const interaction = emit.mock.calls
      .map((call) => call[0] as DemoEvent)
      .find((event) => event.name === "demo_step_interaction");
    expect(interaction).toMatchObject({
      totalSteps: 18,
      stepNumber: 14,
      stepId: "share",
      interactionId: "share.open-campaign",
    });
  }, 10_000);

  it("keeps responses gated through the complete reviewed campaign workflow", async () => {
    const { user, emit } = renderPlayer({ kind: "step", stepNumber: 15 });

    await expectStep(15);
    expect(screen.getByTestId("email-proposal-select")).toHaveValue("northstar");
    expect(screen.getByTestId("email-recipients")).toHaveValue(
      campaignSampleRecipients,
    );
    expect(screen.getByTestId("player-next")).toBeDisabled();
    expect(screen.getByTestId("generate-personalized-draft")).toBeEnabled();
    expect(screen.getByTestId("send-campaign")).toBeDisabled();
    expect(screen.queryByTestId("campaign-view-responses")).not.toBeInTheDocument();
    expect(callout()).toHaveTextContent("Click Generate personalized draft");

    await user.clear(screen.getByTestId("email-recipients"));
    expect(screen.getByTestId("email-recipients")).toHaveValue("");
    expect(screen.getByTestId("generate-personalized-draft")).toBeDisabled();
    expect(callout()).toHaveTextContent(
      "Enter a valid fictional sample vendor email",
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    await user.type(screen.getByTestId("email-recipients"), "not-an-email");
    expect(screen.getByTestId("email-recipients")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Enter one or more valid fictional sample email addresses",
    );
    expect(screen.getByTestId("generate-personalized-draft")).toBeDisabled();
    expect(screen.getByTestId("player-next")).toBeDisabled();

    await user.clear(screen.getByTestId("email-recipients"));
    await user.type(
      screen.getByTestId("email-recipients"),
      campaignSampleRecipients,
    );
    expect(screen.getByTestId("generate-personalized-draft")).toBeEnabled();
    expect(callout()).toHaveTextContent("Click Generate personalized draft");

    await user.click(screen.getByTestId("generate-personalized-draft"));
    expect(
      (screen.getByTestId("email-subject") as HTMLInputElement).value,
    ).toContain("Northstar Leadership Summit 2026");
    expect(
      (screen.getByTestId("email-message") as HTMLTextAreaElement).value,
    ).toContain("secure, recipient-specific link");
    expect(callout()).toHaveTextContent("Click Send Campaign");
    expect(screen.getByTestId("send-campaign")).toBeEnabled();

    const review = screen.getByTestId("email-review-confirmation");
    expect(review).toBeChecked();
    expect(review).toBeDisabled();
    expect(review.parentElement).toHaveTextContent("checked automatically");
    const subject = screen.getByTestId("email-subject");
    await user.clear(subject);
    expect(subject).toHaveValue("");
    expect(subject).toHaveAttribute("data-demo-anchor", "campaign-subject");
    expect(review).toBeDisabled();
    expect(screen.getByTestId("send-campaign")).toBeDisabled();
    await waitFor(
      () => expect(callout()).toHaveTextContent("Add an invitation subject"),
      { timeout: 3000 },
    );

    await user.type(subject, "Invitation to respond: Northstar Leadership Summit 2026");
    await waitFor(
      () => expect(callout()).toHaveTextContent("Click Send Campaign"),
      { timeout: 3000 },
    );
    expect(review).toBeChecked();
    expect(screen.getByTestId("send-campaign")).toBeEnabled();
    expect(callout()).toHaveTextContent("Click Send Campaign");
    expect(screen.getByTestId("player-next")).toBeDisabled();

    await user.type(subject, " — revised");
    expect(review).toBeChecked();
    expect(screen.getByTestId("send-campaign")).toBeEnabled();
    await waitFor(
      () => expect(callout()).toHaveTextContent("Click Send Campaign"),
      { timeout: 3000 },
    );

    await user.click(screen.getByTestId("send-campaign"));
    expect(screen.getByTestId("send-campaign")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByTestId("player-next")).toBeDisabled();
    expect(screen.queryByTestId("campaign-view-responses")).not.toBeInTheDocument();

    expect(
      await screen.findByTestId("campaign-sent-status", {}, { timeout: 3000 }),
    ).toHaveTextContent("Campaign sent");
    expect(screen.getByTestId("campaign-view-responses")).toBeInTheDocument();
    await waitFor(
      () => expect(callout()).toHaveTextContent("Click View vendor responses"),
      { timeout: 3000 },
    );
    expect(screen.getByTestId("player-next")).toBeDisabled();
    expect(
      emit.mock.calls
        .map((call) => call[0] as DemoEvent)
        .filter((event) => event.name === "demo_step_interaction"),
    ).toHaveLength(0);

    await user.click(screen.getByTestId("campaign-view-responses"));
    await expectStep(16);
    const interaction = emit.mock.calls
      .map((call) => call[0] as DemoEvent)
      .find((event) => event.name === "demo_step_interaction");
    expect(interaction).toMatchObject({
      totalSteps: 18,
      stepNumber: 15,
      stepId: "campaign",
      interactionId: "campaign.view-responses",
    });
  }, 15_000);

  it("replays a clean campaign after stepping back from responses", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 16 });

    await expectStep(16);
    await user.click(screen.getByRole("button", { name: "Previous step" }));

    await expectStep(15);
    expect(screen.getByTestId("browser-frame")).toHaveTextContent(
      "/email/send-email?proposalId=nls-2026-rfp-01",
    );
    expect(callout()).toHaveTextContent("Click Generate personalized draft");
    expect(callout()).not.toHaveTextContent("Click View vendor responses");
    expect(
      await screen.findByTestId("email-recipients", {}, { timeout: 4000 }),
    ).toHaveValue(
      campaignSampleRecipients,
    );
    expect(
      await screen.findByTestId("email-subject", {}, { timeout: 4000 }),
    ).toHaveValue(campaignInvitationCopy.defaultSubject);
    expect(
      await screen.findByTestId("email-message", {}, { timeout: 4000 }),
    ).toHaveValue(campaignInvitationCopy.defaultMessage);
    expect(screen.getByTestId("player-next")).toBeDisabled();
  }, 10_000);

  it("matches the real eight-section editor and keeps publish gated", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 13 });

    await user.click(screen.getByTestId("review-generated-draft"));
    for (const section of [
      "overview",
      "venue-schedule",
      "rooms",
      "creative",
      "technical",
      "evaluation",
      "uploads",
      "contact-publish",
    ]) {
      expect(screen.getByTestId(`review-step-${section}`)).toBeInTheDocument();
    }
    expect(screen.queryByTestId("review-step-recording")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Event Overview & Narrative" })).toBeInTheDocument();
    expect(screen.getByLabelText(/Event Name/i)).toHaveValue("Northstar Leadership Summit 2026");

    await user.click(screen.getByTestId("review-step-contact-publish"));
    expect(screen.getByTestId("complete-draft-review")).toBeDisabled();
    expect(screen.queryByTestId("publish-proposal")).not.toBeInTheDocument();
  });

  it("hydrates a deep link with the state its scene assumes", async () => {
    renderPlayer({ kind: "step", stepNumber: 17 });

    await expectStep(17);
    expect(screen.getByTestId("inspect-gate")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Requirement matrix/i })).toBeInTheDocument();
  });

  it("closes comparison evidence and continues through one clear action", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 17 });

    await user.click(screen.getByTestId("inspect-gate"));
    expect(screen.getByTestId("evidence-drawer")).toBeInTheDocument();
    expect(screen.queryByTestId("tour-callout")).not.toBeInTheDocument();

    await user.click(screen.getByTestId("evidence-close-continue"));

    expect(screen.queryByTestId("evidence-drawer")).not.toBeInTheDocument();
    await expectStep(18);
  });
});

describe("restart and finish", () => {
  it("restarts to step 1 with a clean scene", async () => {
    const { user, emit } = renderPlayer({ kind: "step", stepNumber: 15 });

    await expectStep(15);
    expect(await sendCampaign(user)).toHaveTextContent("Campaign sent");
    expect(screen.getByTestId("campaign-view-responses")).toBeInTheDocument();

    await user.click(screen.getByTestId("player-restart"));

    await expectStep(1);
    // The scene itself rewinds too, not just the step counter.
    await waitFor(
      () => expect(screen.getByTestId("dashboard-total-proposals")).toBeInTheDocument(),
      { timeout: 4000 },
    );
    expect(screen.queryByTestId("campaign-sent-status")).not.toBeInTheDocument();
    expect(screen.queryByTestId("campaign-view-responses")).not.toBeInTheDocument();
    expect(screen.queryByTestId("share-northstar-proposal")).not.toBeInTheDocument();
    expect(screen.getByTestId("player-next")).toBeDisabled();
    expect(names(emit)).toContain("demo_restarted");
  });

  it("finishes on the last step and can restart from the finish card", async () => {
    const { user, emit } = renderPlayer({ kind: "step", stepNumber: 18 });

    await expectStep(18);
    await user.click(screen.getByTestId("finish-tour"));

    await waitFor(() => expect(screen.getByTestId("finish-card")).toBeInTheDocument(), {
      timeout: 4000,
    });
    expect(names(emit)).toContain("demo_completed");

    await user.click(screen.getByTestId("finish-restart"));
    await expectStep(1);
  });

  it("dismisses a standalone finish summary into product explore mode", async () => {
    const { user, emit } = renderPlayer({ kind: "finish" });

    const close = screen.getByTestId("finish-close");
    await user.click(close);

    // Closing the summary returns to the product rather than leaving the demo,
    // so the recommendation behind the card stays reachable.
    expect(screen.queryByTestId("finish-card")).not.toBeInTheDocument();
    expect(screen.getByTestId("resume-tour-banner")).toBeInTheDocument();
    expect(names(emit)).toContain("demo_explore_mode_entered");
    expect(mockRouterPush).not.toHaveBeenCalled();
  });

  it("leaves for the demo center only on the explicit exit", async () => {
    const { user } = renderPlayer({ kind: "finish" });

    await user.click(screen.getByTestId("finish-leave"));

    expect(mockRouterPush).toHaveBeenCalledWith("/");
  });

  it("closes an embedded finish summary into product explore mode", async () => {
    const { user, emit } = renderPlayer({ kind: "finish" }, true);

    await user.click(screen.getByTestId("finish-close"));

    expect(screen.queryByTestId("finish-card")).not.toBeInTheDocument();
    expect(screen.getByTestId("resume-tour-banner")).toBeInTheDocument();
    expect(names(emit)).toContain("demo_explore_mode_entered");
  });

  it("dismisses the finish summary with Escape", async () => {
    const { user } = renderPlayer({ kind: "finish" });

    await user.keyboard("{Escape}");

    expect(screen.queryByTestId("finish-card")).not.toBeInTheDocument();
    expect(screen.getByTestId("resume-tour-banner")).toBeInTheDocument();
  });

  it("joins the waitlist and records the CTA without exposing the email", async () => {
    emailjsSendMock.mockResolvedValueOnce({ status: 200, text: "OK" });
    const { user, emit } = renderPlayer({ kind: "finish" });
    expect(screen.getByTestId("player-controls")).toHaveTextContent("18 of 18");

    await user.type(
      screen.getByTestId("tour-finish-waitlist-email"),
      "Buyer@Example.com",
    );
    await user.click(screen.getByTestId("tour-finish-waitlist-submit"));
    await screen.findByTestId("tour-finish-waitlist-success");

    const ctaEvents = emit.mock.calls
      .map((call) => call[0] as DemoEvent)
      .filter((event) => event.name === "demo_cta_clicked");
    expect(ctaEvents).toHaveLength(1);
    expect(ctaEvents[0]).toMatchObject({
      ctaId: "join_waitlist",
      href: "waitlist-form",
    });
    expect(emailjsSendMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.any(String),
      expect.objectContaining({
        email: "buyer@example.com",
        source: "tour-finish",
        time: expect.any(String),
      }),
      expect.objectContaining({ publicKey: expect.any(String) }),
    );
  });
});
