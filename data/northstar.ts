/**
 * Fixtures for the Northstar Leadership Summit 2026 demo.
 *
 * Every organisation, person, venue, price, and contact detail below is
 * fictional and exists only to demonstrate the product. Source excerpts are
 * quoted from the two fictional demo documents in `demo-materials/`; nothing
 * here is invented source text, and no value is fetched from a live API.
 */

import { demoClock } from "./demo-clock";

export type SourceStatus = "queued" | "scanning" | "reading" | "ready";

export type DemoSource = {
  id: string;
  fileName: string;
  label: string;
  reference: string;
  fileKind: string;
  sizeLabel: string;
  pageLabel: string;
};

export type FactKind = "confirmed" | "assumption";

export type Citation = {
  sourceId: string;
  section: string;
  locator: string;
  excerpt: string;
};

export type ExtractedFact = {
  id: string;
  label: string;
  value: string;
  kind: FactKind;
  citation: Citation;
};

export type ClarificationOption = {
  id: string;
  label: string;
  detail: string;
};

export type VendorId = "signalhouse" | "harborlight" | "lakeside";

export type Verdict = "addressed" | "partially_addressed" | "missing";

export type VendorEvidence = {
  excerpt: string;
  locator: string;
} | null;

export type VendorAssessment = {
  vendorId: VendorId;
  verdict: Verdict;
  rationale: string;
  evidence: VendorEvidence;
  needsHumanReview?: boolean;
  reviewReason?: string;
};

export type ComparisonRequirement = {
  id: string;
  title: string;
  category: "Technical" | "Commercial" | "Operational" | "Accessibility";
  mandatory: boolean;
  /** Mandatory requirements that a response must satisfy to remain eligible. */
  eligibilityGate: boolean;
  sourceLabel: string;
  assessments: VendorAssessment[];
};

export type VendorResponse = {
  id: VendorId;
  name: string;
  version: string;
  receivedLabel: string;
  commercialTotal: number;
  commercialTotalLabel: string;
  sourceReadiness: "ready" | "partial";
  sourceReadinessLabel: string;
  attachments: number;
  flags: string[];
  summary: string;
};

/* ------------------------------------------------------------------ */
/* Event                                                               */
/* ------------------------------------------------------------------ */

export const northstarEvent = {
  proposalId: "NLS-2026-RFP-01",
  title: "Northstar Leadership Summit 2026",
  organization: "Northstar Health Collaborative",
  venue: "Lakeside Grand Chicago",
  city: "Chicago, Illinois",
  datesLabel: "September 14–16, 2026",
  attendanceLabel: "450 in person · up to 300 virtual",
  budgetLabel: "USD 180,000–240,000",
  plannerName: "Jordan Lee",
  plannerRole: "Events Director",
  responsesDueLabel: demoClock.responsesDueLabel,
} as const;

/* ------------------------------------------------------------------ */
/* Step 4 — source material                                            */
/* ------------------------------------------------------------------ */

export const northstarSources: DemoSource[] = [
  {
    id: "brief",
    fileName: "01_Northstar_Leadership_Summit_Event_Brief.docx",
    label: "Event production & AV requirements brief",
    reference: "NLS-2026-RFP-01",
    fileKind: "DOCX",
    sizeLabel: "40 KB",
    pageLabel: "6 pages",
  },
  {
    id: "addendum",
    fileName: "02_Northstar_Venue_Production_Addendum.docx",
    label: "Venue & production addendum",
    reference: "NLS-2026-ADD-02",
    fileKind: "DOCX",
    sizeLabel: "39 KB",
    pageLabel: "5 pages",
  },
];

export const sourceById = (id: string): DemoSource | undefined =>
  northstarSources.find((source) => source.id === id);

export const prefilledPrompt =
  "Create an RFP for the Northstar Leadership Summit, a three-day hybrid leadership event in Chicago.";

/* ------------------------------------------------------------------ */
/* Step 5 — cited requirements                                         */
/* ------------------------------------------------------------------ */

export const extractedFacts: ExtractedFact[] = [
  {
    id: "location-dates",
    label: "Location and dates",
    value: "Chicago, Illinois · September 14–16, 2026",
    kind: "confirmed",
    citation: {
      sourceId: "brief",
      section: "Event overview",
      locator: "Page 1",
      excerpt:
        "Location: Chicago, Illinois. Venue: Lakeside Grand Chicago. Event dates: September 14–16, 2026.",
    },
  },
  {
    id: "attendance",
    label: "Attendance",
    value: "450 in person · up to 300 concurrent virtual viewers",
    kind: "confirmed",
    citation: {
      sourceId: "brief",
      section: "Event overview",
      locator: "Page 1",
      excerpt:
        "Expected attendance: 450 in person; up to 300 concurrent virtual viewers.",
    },
  },
  {
    id: "budget",
    label: "Planning budget",
    value: "USD 180,000–240,000",
    kind: "confirmed",
    citation: {
      sourceId: "brief",
      section: "Event overview",
      locator: "Page 1",
      excerpt:
        "Planning budget: USD 180,000–240,000 for event production and AV services.",
    },
  },
  {
    id: "rooms",
    label: "Rooms in scope",
    value: "Grand Ballroom plus three breakout rooms",
    kind: "confirmed",
    citation: {
      sourceId: "addendum",
      section: "Venue conditions",
      locator: "Page 1",
      excerpt:
        "Primary event space: Grand Ballroom, divisible into North, Central, and South. Breakout rooms: Harbor A, Harbor B, and Harbor C.",
    },
  },
  {
    id: "cameras",
    label: "Ballroom camera plan",
    value: "Four-camera production",
    kind: "confirmed",
    citation: {
      sourceId: "brief",
      section: "Production scope · Grand Ballroom",
      locator: "Page 3",
      excerpt:
        "Four-camera production: two operated cameras, one locked wide camera, and one confidence or utility camera.",
    },
  },
  {
    id: "captions",
    label: "Live captions",
    value: "Required in-room and in the virtual program",
    kind: "confirmed",
    citation: {
      sourceId: "brief",
      section: "Production scope · Grand Ballroom",
      locator: "Page 3",
      excerpt:
        "Live captions displayed in-room and embedded in the virtual program.",
    },
  },
  {
    id: "union-labor",
    label: "Union venue conditions",
    value: "Union labor rules; rigging, power, and internet ordered through the venue",
    kind: "confirmed",
    citation: {
      sourceId: "addendum",
      section: "Venue conditions",
      locator: "Page 1",
      excerpt:
        "Labor environment: Union venue; all production labor must follow applicable work rules. Internet: Dedicated wired internet must be ordered through the venue. Rigging: Rigging labor and approved points must be ordered through the venue. Power: Company switches and show power require a venue electrician.",
    },
  },
  {
    id: "brightness",
    label: "Ballroom image brightness",
    value: "At least 14,000 ANSI lumens per primary screen, or a comparable LED solution",
    kind: "confirmed",
    citation: {
      sourceId: "addendum",
      section: "Technical minimums",
      locator: "Page 3",
      excerpt:
        "Grand Ballroom projection must deliver at least 14,000 ANSI lumens per primary screen, or use an LED solution with comparable audience visibility.",
    },
  },
  {
    id: "redundancy",
    label: "Playback and stream redundancy",
    value: "Redundant presentation playback and a backup general-session stream path",
    kind: "confirmed",
    citation: {
      sourceId: "addendum",
      section: "Technical minimums",
      locator: "Page 3",
      excerpt:
        "Provide redundant presentation playback and a backup path for the general-session stream.",
    },
  },
];

/** The citation the guided tour asks the viewer to open in step 5. */
export const highlightedFactId = "union-labor";

/* ------------------------------------------------------------------ */
/* Step 6 — clarification                                              */
/* ------------------------------------------------------------------ */

export const clarification = {
  id: "breakout-recording",
  impact: "Scope",
  question:
    "Should Rooms B and C include recording, or should vendors price it as an option?",
  context:
    "The brief leaves this open: “Recording for Rooms B and C remains optional pending cost review.” RFPilot will not choose for you.",
  citation: {
    sourceId: "brief",
    section: "Production scope · Breakout rooms",
    locator: "Page 3",
    excerpt: "Recording for Rooms B and C remains optional pending cost review.",
  } satisfies Citation,
  options: [
    {
      id: "include",
      label: "Include recording in base scope",
      detail: "Every breakout room is recorded and priced in the base solution.",
    },
    {
      id: "optional",
      label: "Request optional pricing",
      detail: "Vendors quote a base solution plus a clearly labeled recording option.",
    },
    {
      id: "defer",
      label: "Leave open for now",
      detail: "The item stays visible as an open planning question.",
    },
  ] satisfies ClarificationOption[],
  /** The option the guided tour asks the viewer to choose. */
  recommendedOptionId: "optional",
  appliedConfirmation:
    "Requirement updated · Recording for Rooms B and C will be priced as an option.",
} as const;

/* ------------------------------------------------------------------ */
/* Step 7 — readiness                                                  */
/* ------------------------------------------------------------------ */

export const readiness = {
  confirmedCount: 18,
  assumptionCount: 2,
  openItemCount: 1,
  assumptions: [
    {
      id: "labor-call",
      title: "Conservative minimum labor call assumed",
      detail:
        "The addendum states that minimum calls and overtime rules apply but does not give the figures. Vendors are asked to state their own assumption.",
      source: "Venue & production addendum · Access and labor planning",
    },
    {
      id: "assistive-listening",
      title: "Assistive listening priced as an option",
      detail:
        "The final device count is not confirmed, so the requirement is carried as an option rather than a fixed quantity.",
      source: "Venue & production addendum · Accessibility and safety",
    },
  ],
  openItems: [
    {
      id: "streaming-platform",
      title: "Streaming platform not selected",
      detail:
        "The brief asks vendors to recommend a platform and state the investment impact. This stays visible until your team decides.",
      source: "Event brief · Items to confirm during planning",
    },
  ],
} as const;

/* ------------------------------------------------------------------ */
/* Step 8 — publish                                                    */
/* ------------------------------------------------------------------ */

export const proposalOutline = [
  { id: "overview", title: "Event overview", detail: "Organization, format, dates, attendance" },
  { id: "venue", title: "Venue and schedule", detail: "Lakeside Grand Chicago · load-in through strike" },
  { id: "ballroom", title: "Grand Ballroom production", detail: "Screens, cameras, audio, crew, captions" },
  { id: "breakouts", title: "Breakout rooms", detail: "Harbor A, B, and C · recording priced as an option" },
  { id: "streaming", title: "Streaming and recording", detail: "Up to 300 viewers · redundant paths" },
  { id: "commercial", title: "Commercial terms", detail: "Itemization, assumptions, exclusions, change orders" },
  { id: "response", title: "Response requirements", detail: "Insurance, references, named project lead" },
] as const;

/* ------------------------------------------------------------------ */
/* Step 11 — vendor responses                                          */
/* ------------------------------------------------------------------ */

export const vendorResponses: VendorResponse[] = [
  {
    id: "signalhouse",
    name: "SignalHouse AV",
    version: "Version 2",
    receivedLabel: "Aug 4, 2026 · 9:12 a.m. CT",
    commercialTotal: 214_800,
    commercialTotalLabel: "$214,800",
    sourceReadiness: "ready",
    sourceReadinessLabel: "Sources readable",
    attachments: 4,
    flags: [],
    summary:
      "Full itemization, LED ballroom solution, and a bonded-cellular backup encoder with a stated rehearsal test window.",
  },
  {
    id: "harborlight",
    name: "Harborlight Production Group",
    version: "Version 1",
    receivedLabel: "Aug 5, 2026 · 4:47 p.m. CT",
    commercialTotal: 231_450,
    commercialTotalLabel: "$231,450",
    sourceReadiness: "ready",
    sourceReadinessLabel: "Sources readable",
    attachments: 6,
    flags: ["Union labor terms reference an exhibit that was not attached"],
    summary:
      "Strongest scenic package and a mirrored backup ingest, but the labor exhibit is missing and the total sits at the top of the planning range.",
  },
  {
    id: "lakeside",
    name: "Lakeside Live Events",
    version: "Version 1",
    receivedLabel: "Aug 6, 2026 · 11:03 a.m. CT",
    commercialTotal: 186_200,
    commercialTotalLabel: "$186,200",
    sourceReadiness: "partial",
    sourceReadinessLabel: "Partially readable",
    attachments: 2,
    flags: [
      "No backup general-session stream path stated",
      "Union labor assumption not stated",
    ],
    summary:
      "Lowest total in the set, but the response does not state a backup stream path — the requirement reads as not stated, not as satisfied.",
  },
];

export const vendorById = (id: VendorId): VendorResponse => {
  const match = vendorResponses.find((vendor) => vendor.id === id);
  if (!match) throw new Error(`Unknown demo vendor: ${id}`);
  return match;
};

/* ------------------------------------------------------------------ */
/* Step 12 — comparison                                                */
/* ------------------------------------------------------------------ */

/** The requirement the guided tour asks the viewer to inspect in step 12. */
export const gatedRequirementId = "backup-stream";

export const comparisonRequirements: ComparisonRequirement[] = [
  {
    id: "backup-stream",
    title: "Backup general-session stream path",
    category: "Technical",
    mandatory: true,
    eligibilityGate: true,
    sourceLabel: "Venue & production addendum · Technical minimums",
    assessments: [
      {
        vendorId: "signalhouse",
        verdict: "addressed",
        rationale:
          "States a distinct backup encoder and a rehearsal window in which failover is tested.",
        evidence: {
          excerpt:
            "Primary encode is delivered over the venue's dedicated 200 Mbps circuit, with a bonded-cellular backup encoder on standby. Failover is tested during the September 13 rehearsal.",
          locator: "Response §4.2 Streaming · page 9",
        },
      },
      {
        vendorId: "harborlight",
        verdict: "addressed",
        rationale:
          "States a redundant ingest path. No failover test window is stated, which is recorded but not treated as a gap.",
        evidence: {
          excerpt:
            "A second encoder mirrors the program feed to the streaming platform's backup ingest URL for the duration of each general session.",
          locator: "Response §6 Broadcast · page 12",
        },
      },
      {
        vendorId: "lakeside",
        verdict: "missing",
        rationale:
          "No source passage stored. Treat this requirement as not stated; compliance is not inferred from missing evidence.",
        evidence: null,
      },
    ],
  },
  {
    id: "brightness",
    title: "Ballroom image brightness (≥14,000 ANSI lumens or LED)",
    category: "Technical",
    mandatory: true,
    eligibilityGate: true,
    sourceLabel: "Venue & production addendum · Technical minimums",
    assessments: [
      {
        vendorId: "signalhouse",
        verdict: "addressed",
        rationale: "Proposes a 2.6 mm LED wall, which the requirement accepts as a comparable solution.",
        evidence: {
          excerpt:
            "Grand Ballroom primary image is a 2.6 mm LED wall at 24 ft × 13.5 ft, replacing projection.",
          locator: "Response §3.1 Ballroom video · page 5",
        },
      },
      {
        vendorId: "harborlight",
        verdict: "addressed",
        rationale: "States a 20,000 lumen laser projector, above the stated minimum.",
        evidence: {
          excerpt:
            "Center screen is driven by a 20,000 lumen laser projector with a backup projector in hot standby.",
          locator: "Response §4 Video · page 7",
        },
      },
      {
        vendorId: "lakeside",
        verdict: "partially_addressed",
        rationale:
          "States a projector but not its output. The stated minimum cannot be verified from the response.",
        evidence: {
          excerpt: "Center screen: 16:9 fast-fold with laser projector and confidence monitors.",
          locator: "Response, Ballroom equipment list · page 3",
        },
      },
    ],
  },
  {
    id: "playback-redundancy",
    title: "Redundant presentation playback",
    category: "Technical",
    mandatory: true,
    eligibilityGate: false,
    sourceLabel: "Venue & production addendum · Technical minimums",
    assessments: [
      {
        vendorId: "signalhouse",
        verdict: "addressed",
        rationale: "States mirrored playback machines with automatic failover.",
        evidence: {
          excerpt: "Two mirrored playback systems run in parallel with one-button failover at the switcher.",
          locator: "Response §3.3 Playback · page 6",
        },
      },
      {
        vendorId: "harborlight",
        verdict: "addressed",
        rationale: "States a primary and backup playback path.",
        evidence: {
          excerpt: "Primary and backup presentation playback are provided, with the backup cued to the same slide.",
          locator: "Response §4.4 Playback · page 8",
        },
      },
      {
        vendorId: "lakeside",
        verdict: "partially_addressed",
        rationale: "States a second laptop but not a redundant playback path.",
        evidence: {
          excerpt: "A spare presentation laptop is available at the tech table.",
          locator: "Response, Ballroom equipment list · page 3",
        },
      },
    ],
  },
  {
    id: "cameras",
    title: "Four-camera ballroom production",
    category: "Technical",
    mandatory: true,
    eligibilityGate: false,
    sourceLabel: "Event brief · Production scope",
    assessments: [
      {
        vendorId: "signalhouse",
        verdict: "addressed",
        rationale: "Four cameras with named operators match the requested configuration.",
        evidence: {
          excerpt: "Two operated cameras, one locked wide, and one confidence camera, with three camera operators.",
          locator: "Response §3.2 Cameras · page 5",
        },
      },
      {
        vendorId: "harborlight",
        verdict: "addressed",
        rationale: "Five cameras proposed, which meets and exceeds the requested four.",
        evidence: {
          excerpt: "Five-camera package including a jib for general sessions.",
          locator: "Response §4.2 Cameras · page 7",
        },
      },
      {
        vendorId: "lakeside",
        verdict: "addressed",
        rationale: "Four cameras stated for general sessions.",
        evidence: {
          excerpt: "Four-camera general session package with two operators and two locked positions.",
          locator: "Response, Ballroom equipment list · page 4",
        },
      },
    ],
  },
  {
    id: "captions",
    title: "Live captions in-room and in the virtual program",
    category: "Accessibility",
    mandatory: true,
    eligibilityGate: false,
    sourceLabel: "Event brief · Production scope",
    assessments: [
      {
        vendorId: "signalhouse",
        verdict: "addressed",
        rationale: "States in-room caption display and an embedded caption track for the stream.",
        evidence: {
          excerpt:
            "Live captions are displayed on a dedicated in-room caption screen and embedded in the virtual program feed.",
          locator: "Response §5.1 Accessibility · page 10",
        },
      },
      {
        vendorId: "harborlight",
        verdict: "addressed",
        rationale: "States captions for both audiences with a named captioning partner.",
        evidence: {
          excerpt: "Live captioning is provided for in-room and virtual audiences throughout the ballroom program.",
          locator: "Response §7 Accessibility · page 13",
        },
      },
      {
        vendorId: "lakeside",
        verdict: "addressed",
        rationale: "States captions for the ballroom program.",
        evidence: {
          excerpt: "Live captions provided for all Grand Ballroom general sessions.",
          locator: "Response, Accessibility · page 5",
        },
      },
    ],
  },
  {
    id: "union-labor",
    title: "Union labor assumption stated",
    category: "Operational",
    mandatory: true,
    eligibilityGate: false,
    sourceLabel: "Venue & production addendum · Access and labor planning",
    assessments: [
      {
        vendorId: "signalhouse",
        verdict: "addressed",
        rationale: "States minimum call hours and overtime thresholds in the response body.",
        evidence: {
          excerpt:
            "Labor is quoted on a 10-hour minimum call with overtime after 10 hours and doubletime after 14, per the venue's applicable work rules.",
          locator: "Response §8.1 Labor assumptions · page 15",
        },
      },
      {
        vendorId: "harborlight",
        verdict: "partially_addressed",
        rationale:
          "The response defers the figures to an exhibit that was not attached, so the assumption cannot be read from the submitted sources.",
        evidence: {
          excerpt: "Union labor is billed per the rates and minimum calls set out in Exhibit B.",
          locator: "Response §9 Commercial terms · page 17",
        },
        needsHumanReview: true,
        reviewReason:
          "Evidence is ambiguous: the cited passage points to Exhibit B, which is not among the submitted files.",
      },
      {
        vendorId: "lakeside",
        verdict: "missing",
        rationale:
          "No source passage stored. Treat this requirement as not stated rather than assuming standard terms.",
        evidence: null,
      },
    ],
  },
  {
    id: "breakout-recording-option",
    title: "Breakout recording priced as a labeled option",
    category: "Commercial",
    mandatory: false,
    eligibilityGate: false,
    sourceLabel: "Applied clarification · Rooms B and C",
    assessments: [
      {
        vendorId: "signalhouse",
        verdict: "addressed",
        rationale: "Base excludes Rooms B and C recording; a labeled option carries the price.",
        evidence: {
          excerpt: "Option 1 — Harbor B and Harbor C recording: $6,400 for the full program.",
          locator: "Response §10 Options · page 18",
        },
      },
      {
        vendorId: "harborlight",
        verdict: "addressed",
        rationale: "Option priced separately and clearly labeled.",
        evidence: {
          excerpt: "Optional breakout recording (Harbor B, Harbor C): $7,150.",
          locator: "Response §11 Options · page 19",
        },
      },
      {
        vendorId: "lakeside",
        verdict: "partially_addressed",
        rationale: "Mentions recording availability but does not separate it into a priced option.",
        evidence: {
          excerpt: "Breakout recording is available on request.",
          locator: "Response, Breakout rooms · page 4",
        },
      },
    ],
  },
  {
    id: "itemization",
    title: "Itemized equipment, labor, travel, service charge, and tax",
    category: "Commercial",
    mandatory: true,
    eligibilityGate: false,
    sourceLabel: "Event brief · Vendor response requirements",
    assessments: [
      {
        vendorId: "signalhouse",
        verdict: "addressed",
        rationale: "All five categories are itemized, including the 22% venue service charge.",
        evidence: {
          excerpt:
            "Equipment, labor, travel, the 22% venue service charge, and applicable tax are itemized in Schedule A.",
          locator: "Response §9 Investment · page 16",
        },
      },
      {
        vendorId: "harborlight",
        verdict: "addressed",
        rationale: "Full itemization provided across all requested categories.",
        evidence: {
          excerpt: "Schedule 1 itemizes equipment, crew, travel, service charge, and tax by day.",
          locator: "Response §10 Investment · page 18",
        },
      },
      {
        vendorId: "lakeside",
        verdict: "partially_addressed",
        rationale: "Equipment and labor are itemized; travel, service charge, and tax appear only as one combined line.",
        evidence: {
          excerpt: "Travel, service charges, and taxes: $18,900 (combined).",
          locator: "Response, Investment summary · page 6",
        },
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Step 13 — advisory recommendation                                   */
/* ------------------------------------------------------------------ */

export const recommendation = {
  vendorId: "signalhouse" as VendorId,
  headline: "SignalHouse AV is the strongest fit on current evidence",
  reasons: [
    {
      id: "eligibility",
      title: "Passes both eligibility gates",
      detail:
        "Backup stream path and ballroom image brightness are each supported by a cited passage.",
    },
    {
      id: "coverage",
      title: "8 of 8 requirements addressed",
      detail: "No partially addressed or missing requirements, and no open human-review flags.",
    },
    {
      id: "commercial",
      title: "$214,800 sits inside the planning range",
      detail: "Within the USD 180,000–240,000 range stated in the brief, with a labeled recording option.",
    },
  ],
  alternatives: [
    {
      vendorId: "harborlight" as VendorId,
      note: "Strongest scenic package, but $16,650 higher and one requirement is waiting on a missing exhibit.",
    },
    {
      vendorId: "lakeside" as VendorId,
      note: "Lowest total at $186,200, but only 2 of 8 requirements are addressed with a cited passage, and it does not clear the backup-stream eligibility gate.",
    },
  ],
  disclaimer: "Your team makes the final selection.",
} as const;

/* ------------------------------------------------------------------ */
/* Dashboard and proposal-list fixtures (steps 1–3)                    */
/* ------------------------------------------------------------------ */

export const dashboardMetrics = [
  { id: "proposals", label: "Total Proposals", value: "6", detail: "2 live · 4 in draft" },
  { id: "email-sent", label: "Total Email Sent", value: "9", detail: "Across 3 campaigns" },
  { id: "email-clicked", label: "Total Email Clicked", value: "7", detail: "78% recipient engagement" },
  { id: "views", label: "Total Proposal Views", value: "48", detail: "Across the last 30 days" },
  { id: "responses", label: "Vendor Responses", value: "11", detail: "Across 3 published RFPs" },
];

export const dashboardProposals = [
  {
    id: "northstar",
    title: "Northstar Leadership Summit 2026",
    venue: "Lakeside Grand Chicago",
    dates: "Sep 14–16, 2026",
    status: "Draft" as const,
    updated: "Updated 2 hours ago",
  },
  {
    id: "meridian",
    title: "Meridian Partner Forum",
    venue: "Riverbend Center, Austin",
    dates: "Nov 4–5, 2026",
    status: "Published" as const,
    updated: "Updated yesterday",
  },
  {
    id: "cascade",
    title: "Cascade Clinical Review",
    venue: "Harbor Point, Seattle",
    dates: "Jan 22–23, 2027",
    status: "Draft" as const,
    updated: "Updated 3 days ago",
  },
];

export const dashboardActivity = [
  { id: "a1", label: "Lakeside Live Events submitted a response", detail: "Meridian Partner Forum · 1 hour ago" },
  { id: "a2", label: "Readiness recalculated after a clarification", detail: "Cascade Clinical Review · 4 hours ago" },
  { id: "a3", label: "Meridian Partner Forum published", detail: "By Jordan Lee · yesterday" },
];
