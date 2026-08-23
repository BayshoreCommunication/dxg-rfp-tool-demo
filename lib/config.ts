/**
 * Shared labels and route defaults for the demo.
 */
export const WAITLIST_LABEL = "Join our waitlist";

/** The tour a bare `/demo` or `/embed` link resolves to. */
export const DEFAULT_TOUR_ID = "northstar";

/**
 * Destination for the secondary "Talk to us" call to action.
 *
 * A waitlist is the only conversion path on the page today, which gives an
 * evaluator who is ready to talk nowhere to go. Point this at a real inbox or
 * booking link when one exists; until then it falls back to the waitlist so the
 * page never advertises a contact route that does not answer.
 */
export const CONTACT_HREF = "#waitlist";

/** True once `CONTACT_HREF` points somewhere other than the waitlist. */
export const HAS_DIRECT_CONTACT = !CONTACT_HREF.startsWith("#");

export const CONTACT_LABEL = HAS_DIRECT_CONTACT ? "Talk to us" : "Ask a question";
