/**
 * Typed demo telemetry.
 *
 * Nothing here talks to the network. Events are handed to locally registered
 * adapters — a development console logger by default — and, when the demo runs
 * inside an iframe, forwarded to the host page with `postMessage`. Wiring a
 * real analytics provider later means registering one more adapter; no call
 * site has to change.
 */

export const DEMO_EVENT_SOURCE = "rfpilot-interactive-demo";
export const DEMO_EVENT_VERSION = 1;

export type DemoEventName =
  | "demo_started"
  | "demo_step_viewed"
  | "demo_step_interaction"
  | "demo_explore_mode_entered"
  | "demo_tour_resumed"
  | "demo_restarted"
  | "demo_completed"
  | "demo_cta_clicked";

type BaseEvent = {
  tourId: string;
  totalSteps: number;
};

export type DemoEvent = BaseEvent &
  (
    | { name: "demo_started" }
    | { name: "demo_step_viewed"; stepNumber: number; stepId: string; stepTitle: string }
    | { name: "demo_step_interaction"; stepNumber: number; stepId: string; interactionId: string }
    | { name: "demo_explore_mode_entered"; stepNumber: number; stepId: string }
    | { name: "demo_tour_resumed"; stepNumber: number; stepId: string }
    | { name: "demo_restarted" }
    | { name: "demo_completed" }
    | { name: "demo_cta_clicked"; ctaId: string; href: string }
  );

/** The exact object shape delivered to a host page via `postMessage`. */
export type DemoPostMessage = {
  source: typeof DEMO_EVENT_SOURCE;
  version: typeof DEMO_EVENT_VERSION;
  event: DemoEvent;
  /** Milliseconds since the epoch, stamped when the event is emitted. */
  timestamp: number;
};

export type DemoAnalyticsAdapter = (message: DemoPostMessage) => void;

const adapters = new Set<DemoAnalyticsAdapter>();

/** Register an adapter. Returns an unsubscribe function. */
export function registerDemoAnalyticsAdapter(
  adapter: DemoAnalyticsAdapter,
): () => void {
  adapters.add(adapter);
  return () => {
    adapters.delete(adapter);
  };
}

export function clearDemoAnalyticsAdapters(): void {
  adapters.clear();
}

/**
 * Development-only console adapter. Kept exported so a host application can
 * opt into it explicitly, and so tests can assert on it.
 */
export const consoleDemoAnalyticsAdapter: DemoAnalyticsAdapter = (message) => {
  if (process.env.NODE_ENV === "production") return;
  const { event } = message;
  console.debug(`[${DEMO_EVENT_SOURCE}] ${event.name}`, event);
};

export function createDemoPostMessage(
  event: DemoEvent,
  timestamp: number,
): DemoPostMessage {
  return {
    source: DEMO_EVENT_SOURCE,
    version: DEMO_EVENT_VERSION,
    event,
    timestamp,
  };
}

export type EmitOptions = {
  /** Forward the event to `window.parent` when framed. */
  postToParent?: boolean;
  /** Injected for deterministic tests. */
  now?: () => number;
};

/** Emit one event to every registered adapter, and optionally to the host page. */
export function emitDemoEvent(event: DemoEvent, options: EmitOptions = {}): DemoPostMessage {
  const now = options.now ?? (() => Date.now());
  const message = createDemoPostMessage(event, now());

  for (const adapter of adapters) {
    try {
      adapter(message);
    } catch {
      // An adapter must never be able to break the demo experience.
    }
  }

  if (options.postToParent && typeof window !== "undefined" && window.parent !== window) {
    try {
      window.parent.postMessage(message, "*");
    } catch {
      // Cross-origin restrictions are not an error condition for the demo.
    }
  }

  return message;
}
