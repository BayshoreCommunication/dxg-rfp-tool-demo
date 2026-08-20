/**
 * Single place to configure outbound destinations for the demo.
 *
 * `BOOKING_URL` is the destination of the "Book a demo" call to action on the
 * finish screen and the landing page footer. Replace the placeholder with the
 * real scheduling link (for example a HubSpot or Calendly URL) when one exists.
 */
export const BOOKING_URL =
  process.env.NEXT_PUBLIC_BOOKING_URL?.trim() || "mailto:hello@rfpilot.com";

/** Label shown on the primary finish-screen call to action. */
export const BOOKING_LABEL = "Book a demo";

/** The tour a bare `/demo` or `/embed` link resolves to. */
export const DEFAULT_TOUR_ID = "northstar";
