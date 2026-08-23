/**
 * The demo's frozen "today".
 *
 * Every date the demo shows is a fixed string rather than a real clock, so the
 * story reads the same on every visit. Keeping them in one place is what stops
 * the timeline from contradicting itself: the greeting, the proposal list, the
 * response deadline, and the vendor submissions all have to agree, or the
 * product's own readiness rules would flag the demo.
 *
 * The anchor is the response deadline quoted in the fictional brief
 * (`demo-materials/01_Northstar_Leadership_Summit_Event_Brief.txt`):
 *
 *   Proposal due: August 7, 2026 at 5:00 p.m. Central Time
 *   Event dates:  September 14-16, 2026
 *
 * "Today" therefore has to sit before August 7 for publishing to make sense,
 * and the vendor submissions sit in the days just before that deadline.
 */

export const demoClock = {
  /** Machine-readable anchor for the frozen "today". */
  todayIso: "2026-07-13",
  /** Rendered beside the greeting on list screens. */
  todayLabel: "Monday, July 13",
  /**
   * One greeting for the whole demo. Two scenes used to hardcode different
   * times of day and contradicted each other inside a single session.
   */
  greeting: "Good morning",
  /** Deadline quoted from the brief. Must stay after `todayIso`. */
  responsesDueLabel: "August 7, 2026 · 5:00 p.m. CT",
  responsesDueShort: "August 7, 2026",
} as const;

/** `Good morning, Jordan · Monday, July 13` */
export const greetingFor = (firstName: string) =>
  `${demoClock.greeting}, ${firstName} · ${demoClock.todayLabel}`;
