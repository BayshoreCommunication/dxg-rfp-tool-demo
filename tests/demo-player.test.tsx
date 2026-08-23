import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import emailjs from "@emailjs/browser";

import DemoPlayer from "@/components/demo-player/DemoPlayer";
import { DemoProvider } from "@/components/demo-player/DemoStore";
import { northstarTour } from "@/data/tours";
import type { DemoEvent } from "@/lib/demo-events";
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

const expectStep = async (stepNumber: number) => {
  await waitFor(
    () => expect(callout()).toHaveTextContent(`${stepNumber} of 9`),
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
  await user.type(screen.getByTestId("clarification-attendance"), "450");
  await user.click(screen.getByTestId("clarification-next-question"));
  await user.type(screen.getByTestId("clarification-start-date"), "2026-09-14");
  await user.click(screen.getByTestId("clarification-next-question"));
  await user.type(screen.getByTestId("clarification-room-count"), "3");
  await user.click(screen.getByTestId("clarification-next-question"));
  await user.click(screen.getByTestId("clarification-option-optional"));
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
    expect(screen.getByTestId("create-proposal")).toBeInTheDocument();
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
    expect(screen.getByTestId("create-proposal")).toBeInTheDocument();
    expect(screen.getByTestId("resume-tour-banner")).toBeInTheDocument();
    expect(names(emit)).toContain("demo_explore_mode_entered");
  });
});

describe("required-interaction gating", () => {
  it("keeps Next disabled until the highlighted action is completed", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 1 });

    await expectStep(1);
    expect(screen.getByTestId("player-next")).toBeDisabled();

    // Clicking Next while it is disabled must not move the tour on.
    await user.click(screen.getByTestId("player-next"));
    await expectStep(1);

    await user.click(screen.getByTestId("create-proposal"));
    await expectStep(2);
  });

  it("advances automatically once an auto step is satisfied", async () => {
    const { user, emit } = renderPlayer({ kind: "step", stepNumber: 4 });

    await expectStep(4);
    await answerKeyQuestions(user);
    // Answering the questions is not the required interaction until the set is applied.
    await expectStep(4);

    await user.click(screen.getByTestId("clarification-apply"));
    expect(screen.getByTestId("clarification-apply")).toHaveTextContent("Answers applied");
    await expectStep(5);

    const interactions = emit.mock.calls
      .map((call) => call[0] as DemoEvent)
      .filter((event) => event.name === "demo_step_interaction");
    expect(interactions).toHaveLength(1);
    expect(interactions[0]).toMatchObject({
      stepId: "clarification",
      interactionId: "clarification.apply",
    });
  });

  it("keeps source extraction gated until both files are ready", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 3 });

    await expectStep(3);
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

    await expectStep(4);
  });

  it("lets the visitor continue from chat without attaching files", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 3 });

    await expectStep(3);
    expect(callout()).toHaveTextContent("conversation-only or evidence-backed path");
    expect(screen.getByText(/Files and notes are optional/i)).toBeInTheDocument();

    await user.click(screen.getByTestId("continue-from-chat"));
    await expectStep(4);
    expect(await screen.findByText(/No files attached/i)).toBeInTheDocument();
  });

  it("requires the interaction again after stepping back", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 1 });

    await user.click(screen.getByTestId("create-proposal"));
    await expectStep(2);

    await user.click(screen.getByRole("button", { name: "Previous step" }));
    await expectStep(1);
    expect(screen.getByTestId("player-next")).toBeDisabled();
  });
});

describe("scene continuity", () => {
  it("starts the AI workspace from the prefilled event brief", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 2 });

    await expectStep(2);
    const composer = screen.getByRole("textbox", {
      name: "Describe your event or ask for help",
    });
    expect((composer as HTMLTextAreaElement).value).toContain("Northstar Leadership Summit");

    await user.click(screen.getByTestId("assistant-send-brief"));
    expect(screen.getByRole("textbox", { name: "Describe your event or ask for help" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Proposal workspace prepared");
    await expectStep(3);
  });

  it("shows draft generation before opening a cited proposal artifact", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 5 });

    await expectStep(5);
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

    await expectStep(6);
    expect(await screen.findByTestId("generated-draft")).toBeInTheDocument();
    expect(screen.getByTestId("draft-section-overview")).toBeInTheDocument();
    expect(screen.getByTestId("draft-section-rooms")).toBeInTheDocument();
  });

  it("reviews the generated draft and only publishes after explicit confirmation", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 6 });

    await expectStep(6);
    expect(screen.queryByTestId("view-vendor-responses")).not.toBeInTheDocument();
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
    expect(screen.getByTestId("view-vendor-responses")).toBeInTheDocument();
    // Publishing alone does not end the step; opening the responses does.
    await expectStep(6);

    await user.click(screen.getByTestId("view-vendor-responses"));
    await expectStep(7);
  });

  it("matches the real eight-section editor and keeps publish gated", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 6 });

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
    renderPlayer({ kind: "step", stepNumber: 8 });

    await expectStep(8);
    expect(screen.getByTestId("inspect-gate")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Requirement matrix/i })).toBeInTheDocument();
  });

  it("closes comparison evidence and continues through one clear action", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 8 });

    await user.click(screen.getByTestId("inspect-gate"));
    expect(screen.getByTestId("evidence-drawer")).toBeInTheDocument();
    expect(screen.queryByTestId("tour-callout")).not.toBeInTheDocument();

    await user.click(screen.getByTestId("evidence-close-continue"));

    expect(screen.queryByTestId("evidence-drawer")).not.toBeInTheDocument();
    await expectStep(9);
  });
});

describe("restart and finish", () => {
  it("restarts to step 1 with a clean scene", async () => {
    const { user, emit } = renderPlayer({ kind: "step", stepNumber: 6 });

    await expectStep(6);
    await completeDraftReview(user);
    await user.click(screen.getByTestId("publish-proposal"));
    await user.click(screen.getByTestId("confirm-publish"));
    expect(screen.getByTestId("view-vendor-responses")).toBeInTheDocument();

    await user.click(screen.getByTestId("player-restart"));

    await expectStep(1);
    // The scene itself rewinds too, not just the step counter.
    await waitFor(
      () => expect(screen.getByTestId("create-proposal")).toBeInTheDocument(),
      { timeout: 4000 },
    );
    expect(screen.queryByTestId("view-vendor-responses")).not.toBeInTheDocument();
    expect(screen.getByTestId("player-next")).toBeDisabled();
    expect(names(emit)).toContain("demo_restarted");
  });

  it("finishes on the last step and can restart from the finish card", async () => {
    const { user, emit } = renderPlayer({ kind: "step", stepNumber: 9 });

    await expectStep(9);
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
    expect(screen.getByTestId("player-controls")).toHaveTextContent("9 of 9");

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
