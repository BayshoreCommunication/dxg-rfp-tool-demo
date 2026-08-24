import {
  clearDemoAnalyticsAdapters,
  createDemoPostMessage,
  DEMO_EVENT_SOURCE,
  DEMO_EVENT_VERSION,
  emitDemoEvent,
  registerDemoAnalyticsAdapter,
  type DemoEvent,
  type DemoPostMessage,
} from "@/lib/demo-events";

const stepEvent: DemoEvent = {
  name: "demo_step_viewed",
  tourId: "northstar",
  totalSteps: 18,
  stepNumber: 10,
  stepId: "requirements",
  stepTitle: "Continue from chat or add optional evidence",
};

afterEach(() => clearDemoAnalyticsAdapters());

describe("createDemoPostMessage", () => {
  it("wraps an event in the documented envelope", () => {
    const message = createDemoPostMessage(stepEvent, 1_700_000_000_000);
    expect(message).toEqual({
      source: DEMO_EVENT_SOURCE,
      version: DEMO_EVENT_VERSION,
      event: stepEvent,
      timestamp: 1_700_000_000_000,
    });
  });
});

describe("emitDemoEvent", () => {
  it("delivers the event to every registered adapter", () => {
    const first = jest.fn();
    const second = jest.fn();
    registerDemoAnalyticsAdapter(first);
    registerDemoAnalyticsAdapter(second);

    emitDemoEvent(stepEvent, { now: () => 42 });

    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
    expect(first.mock.calls[0]![0]).toMatchObject({ event: stepEvent, timestamp: 42 });
  });

  it("stops delivering once an adapter unsubscribes", () => {
    const adapter = jest.fn();
    const unsubscribe = registerDemoAnalyticsAdapter(adapter);
    emitDemoEvent(stepEvent);
    unsubscribe();
    emitDemoEvent(stepEvent);
    expect(adapter).toHaveBeenCalledTimes(1);
  });

  it("keeps working when an adapter throws", () => {
    const healthy = jest.fn();
    registerDemoAnalyticsAdapter(() => {
      throw new Error("analytics provider is down");
    });
    registerDemoAnalyticsAdapter(healthy);

    expect(() => emitDemoEvent(stepEvent)).not.toThrow();
    expect(healthy).toHaveBeenCalledTimes(1);
  });

  it("does not post to the parent window unless asked", () => {
    const post = jest.spyOn(window.parent, "postMessage").mockImplementation(() => {});
    emitDemoEvent(stepEvent);
    expect(post).not.toHaveBeenCalled();
    post.mockRestore();
  });

  it("posts to the host page when embedded", () => {
    // `window.parent === window` in jsdom, so stand in a distinct parent to
    // exercise the framed branch.
    const post = jest.fn();
    const originalParent = window.parent;
    Object.defineProperty(window, "parent", {
      configurable: true,
      value: { postMessage: post },
    });

    emitDemoEvent(stepEvent, { postToParent: true, now: () => 7 });

    expect(post).toHaveBeenCalledTimes(1);
    const [message, origin] = post.mock.calls[0] as [DemoPostMessage, string];
    expect(message.source).toBe(DEMO_EVENT_SOURCE);
    expect(message.version).toBe(DEMO_EVENT_VERSION);
    expect(message.event).toEqual(stepEvent);
    expect(message.timestamp).toBe(7);
    expect(origin).toBe("*");

    Object.defineProperty(window, "parent", {
      configurable: true,
      value: originalParent,
    });
  });

  it("makes no network request of its own", () => {
    const fetchSpy = jest.fn();
    const originalFetch = globalThis.fetch;
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
    emitDemoEvent(stepEvent);
    expect(fetchSpy).not.toHaveBeenCalled();
    globalThis.fetch = originalFetch;
  });
});
