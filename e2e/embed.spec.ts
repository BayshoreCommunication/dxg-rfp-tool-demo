import { expect, test } from "@playwright/test";

const proposalActionSteps = [
  { number: 2, slug: "copy" },
  { number: 3, slug: "view" },
  { number: 4, slug: "edit" },
  { number: 5, slug: "duplicate" },
  { number: 6, slug: "delete" },
  { number: 7, slug: "share" },
] as const;

type DemoMessage = {
  source: string;
  version: number;
  timestamp: number;
  event: { name: string; tourId: string; totalSteps: number } & Record<
    string,
    unknown
  >;
};

declare global {
  interface Window {
    __demoMessages?: DemoMessage[];
  }
}

test("the embedded demo reports its lifecycle to the host page", async ({
  page,
}) => {
  // Host the embed in a same-origin page so the parent can listen for messages.
  await page.goto("/");
  await page.evaluate(() => {
    window.__demoMessages = [];
    window.addEventListener("message", (event: MessageEvent) => {
      const data = event.data as DemoMessage | undefined;
      if (data && data.source === "rfpilot-interactive-demo") {
        window.__demoMessages!.push(data);
      }
    });
    const frame = document.createElement("iframe");
    frame.id = "demo-frame";
    frame.src = "/embed/northstar";
    frame.width = "1200";
    frame.height = "760";
    frame.style.border = "0";
    document.body.append(frame);
  });

  const demo = page.frameLocator("#demo-frame");
  await expect(demo.getByTestId("welcome-card")).toBeVisible();

  await demo.getByTestId("start-tour").click();
  await expect(demo.getByTestId("tour-callout")).toContainText("1 of 18");
  await demo.getByTestId("dashboard-total-proposals").click();
  const proposalActions = demo.getByRole("group", {
    name: "Actions for Northstar Leadership Summit 2026",
  });
  await expect(proposalActions).toBeVisible();
  for (const action of proposalActionSteps) {
    await expect(demo.getByTestId("tour-callout")).toContainText(
      `${action.number} of 18`,
    );
    const actionControl = demo.getByTestId(
      `proposal-action-${action.slug}-northstar`,
    );
    await expect(actionControl).toHaveAttribute(
      "data-demo-anchor",
      `proposal-action-${action.slug}-northstar`,
    );
    await expect(demo.getByTestId("player-next")).toBeEnabled();
    await demo.getByTestId("player-next").click();
  }
  await expect(demo.getByTestId("tour-callout")).toContainText("8 of 18");
  await expect(demo.getByTestId("create-proposal")).toBeVisible();
  await demo.getByTestId("create-proposal").click();
  await expect(demo.getByTestId("tour-callout")).toContainText("9 of 18");
  await expect(
    demo.getByRole("textbox", { name: "Describe your event or ask for help" }),
  ).toHaveValue(/Northstar Leadership Summit/);
  await demo.getByTestId("assistant-send-brief").click();
  await expect(demo.getByTestId("tour-callout")).toContainText("10 of 18");

  await expect
    .poll(async () =>
      page.evaluate(() =>
        (window.__demoMessages ?? []).map(
          (message) =>
            `${message.event.name}:${String(message.event.stepNumber ?? "")}`,
        ),
      ),
    )
    .toEqual(
      expect.arrayContaining([
        "demo_started:",
        "demo_step_viewed:10",
        "demo_step_interaction:1",
        "demo_step_interaction:8",
        "demo_step_interaction:9",
      ]),
    );

  const messages = await page.evaluate(() => window.__demoMessages ?? []);
  for (const message of messages) {
    expect(message.version).toBe(1);
    expect(message.event.tourId).toBe("northstar");
    expect(message.event.totalSteps).toBe(18);
    expect(typeof message.timestamp).toBe("number");
  }

  const stepViewed = messages.filter(
    (m) => m.event.name === "demo_step_viewed",
  );
  expect(stepViewed.map((message) => message.event)).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ stepNumber: 1, stepId: "dashboard" }),
      expect.objectContaining({ stepNumber: 2, stepId: "proposal-copy" }),
      expect.objectContaining({ stepNumber: 3, stepId: "proposal-view" }),
      expect.objectContaining({ stepNumber: 4, stepId: "proposal-edit" }),
      expect.objectContaining({ stepNumber: 5, stepId: "proposal-duplicate" }),
      expect.objectContaining({ stepNumber: 6, stepId: "proposal-delete" }),
      expect.objectContaining({ stepNumber: 7, stepId: "proposal-share" }),
      expect.objectContaining({ stepNumber: 8, stepId: "new-proposal" }),
      expect.objectContaining({ stepNumber: 9, stepId: "sources" }),
      expect.objectContaining({ stepNumber: 10, stepId: "requirements" }),
    ]),
  );

  const interactions = messages
    .filter((message) => message.event.name === "demo_step_interaction")
    .map((message) => message.event.interactionId);
  expect(interactions).toEqual(
    expect.arrayContaining([
      "dashboard.open-proposals",
      "dashboard.create-proposal",
      "sources.send-brief",
    ]),
  );

  // Restart and completion are reported too.
  await demo.getByTestId("player-restart").click();
  await expect
    .poll(async () =>
      page.evaluate(() =>
        (window.__demoMessages ?? []).map((m) => m.event.name),
      ),
    )
    .toContain("demo_restarted");
});

test("the embed route drops the outer browser chrome", async ({ page }) => {
  await page.goto("/embed/northstar?step=1");

  await expect(page.getByTestId("demo-stage")).toBeVisible();
  await expect(page.getByText("app.rfpilot.com")).toHaveCount(0);
  // No "close the demo" escape hatch, since the host page owns that.
  await expect(page.getByRole("link", { name: /Close the demo/i })).toHaveCount(
    0,
  );
  await expect(page.getByTestId("player-restart")).toBeVisible();
});

test("the embedded finish summary closes without leaving the host route", async ({
  page,
}) => {
  await page.goto("/embed/northstar?step=finish");

  await page.getByTestId("finish-close").click();

  await expect(page.getByTestId("finish-card")).toBeHidden();
  await expect(page.getByTestId("resume-tour-banner")).toBeVisible();
  await expect(page).toHaveURL(/\/embed\/northstar\?step=finish$/);
});
