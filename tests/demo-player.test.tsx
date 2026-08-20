import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import DemoPlayer from "@/components/demo-player/DemoPlayer";
import { DemoProvider } from "@/components/demo-player/DemoStore";
import { northstarTour } from "@/data/tours";
import type { DemoEvent } from "@/lib/demo-events";
import type { DemoPosition } from "@/lib/step-url";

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

const renderPlayer = (position: DemoPosition = { kind: "welcome" }) => {
  const emit = jest.fn<unknown, [DemoEvent, unknown?]>();
  const user = userEvent.setup();
  const view = render(
    <DemoProvider tour={northstarTour} initialPosition={position} emit={emit}>
      <DemoPlayer />
    </DemoProvider>,
  );
  return { emit, user, view };
};

const names = (emit: jest.Mock) => emit.mock.calls.map((call) => (call[0] as DemoEvent).name);

const callout = () => screen.getByTestId("tour-callout");

const expectStep = async (stepNumber: number) => {
  await waitFor(
    () => expect(callout()).toHaveTextContent(`${stepNumber} of 9`),
    { timeout: 4000 },
  );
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
    await user.click(screen.getByTestId("clarification-option-optional"));
    // Choosing an option is not the required interaction on its own.
    await expectStep(4);

    await user.click(screen.getByTestId("clarification-apply"));
    expect(screen.getByTestId("clarification-confirmation")).toBeInTheDocument();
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

  it("unlocks Next but waits for the viewer on a step that opens a drawer", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 3 });

    await expectStep(3);
    expect(screen.getByTestId("player-next")).toBeDisabled();

    await user.click(screen.getByTestId("fact-citation-union-labor"));

    // The drawer stays open; the tour does not jump ahead by itself.
    expect(screen.getByTestId("citation-drawer")).toBeInTheDocument();
    await expectStep(3);
    expect(screen.getByTestId("player-next")).toBeDisabled();

    await user.keyboard("{Escape}");
    expect(screen.queryByTestId("citation-drawer")).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId("player-next")).toBeEnabled());

    await user.click(screen.getByTestId("player-next"));
    await expectStep(4);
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
  it("runs the deterministic source ingest before analysis is possible", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 2 });

    await expectStep(2);
    expect(screen.getByTestId("analyze-sources")).toBeDisabled();

    await user.click(screen.getByTestId("use-sample-files"));

    await waitFor(() => expect(screen.getByTestId("analyze-sources")).toBeEnabled(), {
      timeout: 4000,
    });
    expect(screen.getByTestId("source-brief")).toBeInTheDocument();
    expect(screen.getByTestId("source-addendum")).toBeInTheDocument();

    await user.click(screen.getByTestId("analyze-sources"));
    await expectStep(3);
  });

  it("only publishes after an explicit confirmation", async () => {
    const { user } = renderPlayer({ kind: "step", stepNumber: 6 });

    await expectStep(6);
    expect(screen.queryByTestId("view-vendor-responses")).not.toBeInTheDocument();

    await user.click(screen.getByTestId("publish-proposal"));
    const modal = screen.getByTestId("publish-modal");
    expect(within(modal).getByText(/does not select, rank, or award a vendor/i)).toBeInTheDocument();

    await user.click(screen.getByTestId("confirm-publish"));
    expect(screen.queryByTestId("publish-modal")).not.toBeInTheDocument();
    expect(screen.getByTestId("view-vendor-responses")).toBeInTheDocument();
    // Publishing alone does not end the step; opening the responses does.
    await expectStep(6);

    await user.click(screen.getByTestId("view-vendor-responses"));
    await expectStep(7);
  });

  it("hydrates a deep link with the state its scene assumes", async () => {
    renderPlayer({ kind: "step", stepNumber: 8 });

    await expectStep(8);
    expect(screen.getByTestId("inspect-gate")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Requirement matrix/i })).toBeInTheDocument();
  });
});

describe("restart and finish", () => {
  it("restarts to step 1 with a clean scene", async () => {
    const { user, emit } = renderPlayer({ kind: "step", stepNumber: 6 });

    await expectStep(6);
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

  it("joins the waitlist and records the CTA without exposing the email", async () => {
    const originalFetch = globalThis.fetch;
    const fetchMock = jest.fn().mockResolvedValue({ ok: true } as Response);
    Object.defineProperty(globalThis, "fetch", {
      configurable: true,
      writable: true,
      value: fetchMock,
    });
    const { user, emit } = renderPlayer({ kind: "finish" });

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
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/waitlist",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          email: "buyer@example.com",
          source: "tour-finish",
        }),
      }),
    );
    if (originalFetch) globalThis.fetch = originalFetch;
    else Reflect.deleteProperty(globalThis, "fetch");
  });
});
