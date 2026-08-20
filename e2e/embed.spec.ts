import { expect, test } from "@playwright/test";

type DemoMessage = {
  source: string;
  version: number;
  timestamp: number;
  event: { name: string; tourId: string; totalSteps: number } & Record<string, unknown>;
};

declare global {
  interface Window {
    __demoMessages?: DemoMessage[];
  }
}

test("the embedded demo reports its lifecycle to the host page", async ({ page }) => {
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
  await expect(demo.getByTestId("tour-callout")).toContainText("1 of 9");
  await demo.getByTestId("create-proposal").click();
  await expect(demo.getByTestId("tour-callout")).toContainText("2 of 9");

  await expect
    .poll(async () =>
      page.evaluate(() => (window.__demoMessages ?? []).map((m) => m.event.name)),
    )
    .toEqual(expect.arrayContaining(["demo_started", "demo_step_viewed", "demo_step_interaction"]));

  const messages = await page.evaluate(() => window.__demoMessages ?? []);
  for (const message of messages) {
    expect(message.version).toBe(1);
    expect(message.event.tourId).toBe("northstar");
    expect(message.event.totalSteps).toBe(9);
    expect(typeof message.timestamp).toBe("number");
  }

  const stepViewed = messages.find((m) => m.event.name === "demo_step_viewed");
  expect(stepViewed?.event).toMatchObject({ stepNumber: 1, stepId: "dashboard" });

  // Restart and completion are reported too.
  await demo.getByTestId("player-restart").click();
  await expect
    .poll(async () =>
      page.evaluate(() => (window.__demoMessages ?? []).map((m) => m.event.name)),
    )
    .toContain("demo_restarted");
});

test("the embed route drops the outer browser chrome", async ({ page }) => {
  await page.goto("/embed/northstar?step=1");

  await expect(page.getByTestId("demo-stage")).toBeVisible();
  await expect(page.getByText("app.rfpilot.com")).toHaveCount(0);
  // No "close the demo" escape hatch, since the host page owns that.
  await expect(page.getByRole("link", { name: /Close the demo/i })).toHaveCount(0);
  await expect(page.getByTestId("player-restart")).toBeVisible();
});
