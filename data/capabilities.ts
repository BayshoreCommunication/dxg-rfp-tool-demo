/**
 * Scannable product capabilities shown on the homepage.
 *
 * Everything listed here maps to a surface in the interactive demo.
 */
export const useCases: Array<{ title: string; body: string }> = [
  {
    title: "Conversational proposal start",
    body: "Describe the event in plain language and let the workspace open around it.",
  },
  {
    title: "Eight-section builder",
    body: "Event, venue, rooms, creative, technical, evaluation, uploads, and contact & publish. Recording is configured inside each room.",
  },
  {
    title: "Basic and advanced modes",
    body: "Keep it light for a simple RFP, or switch on full production detail.",
  },
  {
    title: "Ask AI on any field",
    body: "Draft or tighten a single field without regenerating the whole document.",
  },
  {
    title: "Page-aware assistant",
    body: "Ask what a screen does, what to fix next, or how to start a proposal.",
  },
  {
    title: "Cited extraction",
    body: "Every captured detail links to the document, section, and page behind it.",
  },
  {
    title: "Guided questions",
    body: "RFPilot asks instead of guessing when the sources leave something open.",
  },
  {
    title: "Readiness scoring",
    body: "Blocking problems separated from advisory ones, each linked to its section.",
  },
  {
    title: "Approved requirement registry",
    body: "Freeze and version the requirement set before a single vendor sees it.",
  },
  {
    title: "Vendor-facing RFP document",
    body: "A branded, printable RFP with a scoped response link for approved vendors.",
  },
  {
    title: "Invitations and reminders",
    body: "Send invitations to propose and track opens, views, and submissions.",
  },
  {
    title: "Normalized response inbox",
    body: "Versioned submissions with commercial totals and attention flags.",
  },
  {
    title: "Eligibility gates",
    body: "Mandatory requirements a response must satisfy to stay in contention.",
  },
  {
    title: "Evidence drawer",
    body: "Open the vendor passage behind any verdict, or see that none was stored.",
  },
  {
    title: "Advisory ranking",
    body: "A defensible shortlist that never records the final selection for you.",
  },
  {
    title: "Exportable evidence",
    body: "Executive summary, requirement matrix, and evidence appendix in one report.",
  },
  {
    title: "Proposal lifecycle",
    body: "Draft, live, favourite, expired, archived, and saved states with duplication.",
  },
  {
    title: "Learn from past proposals",
    body: "Compare structure against proposals you pick, without copying values.",
  },
];

/**
 * Questions a procurement or events buyer asks before they will trust this.
 * Every answer here describes behaviour the product actually has.
 */
export const faqs: Array<{ question: string; answer: string }> = [
  {
    question: "Does RFPilot choose the vendor?",
    answer:
      "No. It produces an advisory ranking with the evidence behind it and stops there. Publishing an RFP and selecting a vendor are both explicit human actions, and the product never records a final selection.",
  },
  {
    question: "Where does the evidence come from?",
    answer:
      "Only from the documents you provide — your planning brief, venue paperwork, and the vendor responses themselves. Each captured detail and each verdict links back to the document, section, and page it came from.",
  },
  {
    question: "What happens when a vendor simply does not answer something?",
    answer:
      "It is recorded as not stated, never as satisfied. Compliance is never inferred from silence, and a requirement with no stored passage shows as missing rather than being filled in from context.",
  },
  {
    question: "Can we edit what the AI produces?",
    answer:
      "Yes. Generated sections stay editable right up to publishing, and the citations travel with them. Nothing is generated or published without a person acting first.",
  },
  {
    question: "Is this only for audiovisual and event production?",
    answer:
      "That is what it is built for. The section structure, requirement vocabulary, and evaluation criteria assume AV and event production sourcing — union venue rules, rigging, power, recording, and streaming.",
  },
  {
    question: "How large an RFP can it handle?",
    answer:
      "An approved registry for a mid-sized event routinely runs to well over a hundred requirements, and every one is compared the same way. The demo carries a trimmed set purely so the matrix stays readable on one screen.",
  },
  {
    question: "Is the interactive demo using our data?",
    answer:
      "No. The demo runs entirely on fictional sample data. Every organization, person, venue, contact detail, and price in it is invented, and it never calls a production API or a live AI service.",
  },
  {
    question: "How do vendors respond?",
    answer:
      "Publishing opens a scoped response link for approved vendors. Their submissions arrive in one inbox, normalized into the same shape and versioned, so they can be compared against the same requirement set.",
  },
];
