"use client";

import {
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe,
  PencilLine,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useDemo } from "@/components/demo-player/DemoStore";
import ProductShell from "@/components/product-shell/ProductShell";
import ProposalJourney from "@/components/product-shell/ProposalJourney";
import Modal from "@/components/ui/Modal";
import { northstarEvent, northstarSources } from "@/data/northstar";

const buildDraftSections = (
  clarificationChoiceId: string | null,
  sourcesAdded: boolean,
) => {
  const recordingInstruction =
    clarificationChoiceId === "include"
      ? "Recording for Rooms B and C is included in the base scope."
      : clarificationChoiceId === "defer"
        ? "Recording for Rooms B and C remains an open planning question; vendors must state their assumption separately."
        : "Vendors must separate the base scope from optional recording pricing for Rooms B and C.";

  const evidence = (sourceCitation: string) =>
    sourcesAdded ? [sourceCitation] : ["Confirmed in AI conversation"];

  return [
    {
      id: "overview",
      heading: "Event Overview",
      shortDescription: "Identity & narrative",
      editorHeading: "Event Overview & Narrative",
      editorDescription: "These fields power the auto-generated narrative on the RFP cover page and set the tone for every section that follows.",
      text: `${northstarEvent.title} is a three-day hybrid leadership summit at ${northstarEvent.venue} for 450 in-person attendees and up to 300 virtual viewers.`,
      fields: [
        ["Event Name", northstarEvent.title, true],
        ["Edition / Year", "2026", false],
        ["Event summary / Narrative", "A three-day hybrid leadership summit for senior leaders, designed around keynote sessions, breakouts, and remote participation.", true],
        ["Event Type", "Leadership summit", true],
        ["Event Format", "Hybrid (In-Person + Virtual)", true],
        ["Primary Audience", "C-Suite Executives; Senior Leadership / VPs", true],
        ["Start Date", "09-14-2026", true],
        ["End Date", "09-16-2026", true],
        ["Total Attendance", "450", true],
      ] as const,
      citations: evidence("Event brief · page 1"),
    },
    {
      id: "venue-schedule",
      heading: "Venue & Schedule",
      shortDescription: "Dates, rooms, union",
      editorHeading: "Venue and Overall Event Schedule",
      editorDescription: "Venue details, union detection, and production timeline.",
      text: `${northstarEvent.venue} hosts the summit from September 14–16, 2026, with venue-controlled access, rigging, power, internet, and union labor windows.`,
      fields: [
        ["Venue Name", northstarEvent.venue, true],
        ["State", "Illinois", true],
        ["City", "Chicago", true],
        ["Venue Type", "Convention hotel", true],
        ["Venue Confirmed Status", "Confirmed", true],
        ["Time Zone", "Central Time", true],
        ["Union Status", "Yes — Union", true],
        ["Load-In Date & Time", "09-13-2026 · 8:00 AM", true],
        ["Rehearsal Date & Time", "09-13-2026 · 4:00 PM", false],
        ["Show Start Date & Time", "09-14-2026 · 8:00 AM", true],
        ["Show End Date & Time", "09-16-2026 · 4:30 PM", true],
        ["Strike Date & Time", "09-16-2026 · 5:00 PM", true],
      ] as const,
      citations: evidence("Venue addendum · page 1"),
    },
    {
      id: "rooms",
      heading: "Room Specifications",
      shortDescription: "AV per room",
      editorHeading: "Room Specifications & Schedule",
      editorDescription: "One module per room — each room generates its own section in the RFP.",
      text: `The ballroom requires a four-camera production, redundant presentation playback, live captions, and a backup general-session stream path. ${recordingInstruction}`,
      fields: [
        ["Number of Event Rooms", "3", true],
        ["Physical Room Name", "Grand Ballroom", true],
        ["Function Name", "Opening keynote and general session", true],
        ["# of Attendees", "450", true],
        ["Stage Dimensions", "40ft × 20ft × 3ft", false],
        ["Audio System Required?", "Yes", true],
        ["LED Wall Required?", "Yes", true],
        ["Cameras?", "Yes — four-camera production", false],
        ["Video Recording?", recordingInstruction, false],
        ["Lighting Requirements", "Stage wash; backlighting; audience lighting", true],
        ["Show Crew Needed", "A1; V1; TD; L1; camera operators; showcaller", true],
      ] as const,
      citations: sourcesAdded
        ? ["Event brief · page 3", "Venue addendum · page 3", "Confirmed answer"]
        : ["Confirmed in AI conversation", "Confirmed answer"],
    },
    {
      id: "creative",
      heading: "Content & Creative",
      shortDescription: "Ownership matrix",
      editorHeading: "Content & Creative",
      editorDescription: "Graphics, presentations, video, and content ownership matrix.",
      text: "Vendors should describe show-flow support, presentation management, graphics playback, caption integration, and responsibilities for supplied content.",
      fields: [
        ["Content / Creative Services Needed?", "Yes — creative/content services from the AV vendor", true],
        ["Presentation Management", "Vendor manages intake, formatting, version control, and playback", true],
        ["Graphics Playback", "Lower thirds, holding slides, stings, and session graphics", false],
        ["Video Content", "Client supplies masters; vendor validates playback and codecs", false],
        ["Ownership Matrix", "Client approves content; vendor owns live-show execution", true],
      ] as const,
      citations: evidence("Event brief · page 4"),
    },
    {
      id: "technical",
      heading: "Venue & Technical",
      shortDescription: "Power, rigging, COI",
      editorHeading: "Venue & Technical Infrastructure",
      editorDescription: "Rigging, power, internet, COI, and venue access details — used to scope labor and logistics.",
      text: "All production labor follows union work rules. Venue internet, rigging labor, approved points, and show power must be ordered through the venue.",
      fields: [
        ["Venue AV Contact", "Morgan Chen · Venue Production Services", false],
        ["In-House AV Company Name", "Venue Production Services", false],
        ["Rigging Required?", "Yes", true],
        ["Power Drops Required?", "Yes", true],
        ["Wireless Internet Required?", "Yes", true],
        ["COI Requirements", "Vendor must meet venue insurance minimums before load-in.", false],
        ["Venue Access Requirements", "All crew check in at the loading dock security desk.", false],
      ] as const,
      citations: evidence("Venue addendum · page 1"),
    },
    {
      id: "evaluation",
      heading: "Investment & Evaluation",
      shortDescription: "Scoring & timeline",
      editorHeading: "Investment & Evaluation",
      editorDescription: "Investment tier, evaluation matrix, proposal format requirements, and procurement timeline.",
      text: "Responses must separate base scope, optional recording, labor assumptions, and exclusions so the team can evaluate the same commercial structure.",
      fields: [
        ["Estimated AV Budget Range", "Production · $50K–$100K", true],
        ["Investment Flexibility", "Value-Engineering Welcome", false],
        ["Proposal Format Requested", "Itemized gear; labor breakdown; all-in total; alternate option", true],
        ["Weighted Evaluation Matrix", "Technical 35%; Crew 20%; Pricing 30%; Communication 15%", true],
        ["Vendor Questions Due", "07-24-2026", true],
        ["Proposal Submission Due", northstarEvent.responsesDueLabel, true],
        ["Vendor Selection", "08-14-2026", true],
        ["Competitive Bid?", "Yes", false],
      ] as const,
      citations: sourcesAdded
        ? ["Confirmed answer", "Event brief · page 6"]
        : ["Confirmed answer"],
    },
    {
      id: "uploads",
      heading: "Uploads & Co-Vendors",
      shortDescription: "Files & partners",
      editorHeading: "Uploads & Co-Vendors",
      editorDescription: "Reference files, brand assets, co-vendor coordination, and NDA settings.",
      text: "Supporting exhibits and named delivery partners can be attached here when they are useful; they are not required to start the proposal.",
      fields: [
        ["Brand Guide / Style Guide", "Northstar brand guide.pdf", false],
        ["Event Logo Files", "Northstar logo package.zip", false],
        ["Reference / Inspiration Materials", "Leadership summit references.pdf", false],
        ["Venue Documents", "Venue & production addendum.pdf", false],
        ["Co-Vendor Coordination", "In-house venue AV; event decorator; registration partner", false],
        ["NDA Required Before Sharing RFP?", "No", true],
      ] as const,
      citations: ["Planner review"],
    },
    {
      id: "contact-publish",
      heading: "Contact & Publish",
      shortDescription: "Review and publish",
      editorHeading: "Contact & Publish",
      editorDescription: "Primary contact details for proposal delivery, vendor communications, and the RFPilot portal.",
      text: `The proposal owner reviews the final scope and contact details before publishing. Responses are due ${northstarEvent.responsesDueLabel}.`,
      fields: [
        ["First Name", "Avery", true],
        ["Last Name", "Morgan", true],
        ["Job Title", "Director of Events", true],
        ["Organization (Display Name)", "Northstar Leadership Council", true],
        ["Email Address", "avery@example.com", true],
        ["Phone Number", "+1 312 555 0184", true],
        ["Preferred Contact Method", "Email", false],
        ["Anything Else to Share?", "Vendor invitations will be selected after publishing.", false],
      ] as const,
      citations: evidence("Event brief · page 6"),
    },
  ];
};

function WorkspaceAside({
  published,
  sourcesAdded,
}: {
  published: boolean;
  sourcesAdded: boolean;
}) {
  return (
    <aside aria-label="AI workspace" className="min-w-0 space-y-4">
      <div className="rounded-2xl bg-gradient-to-br from-[#064f62] to-[#087f69] p-4 text-white shadow-md">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/30 bg-white/10">
            <Sparkles size={18} aria-hidden />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-100">
              AI workspace
            </p>
            <p className="mt-1 text-sm font-bold">{published ? "Proposal is live" : "Draft ready"}</p>
            <p className="mt-1 text-xs leading-5 text-cyan-50/80">
              {published ? "Responses can now be submitted." : "Review before you publish."}
            </p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            ["Sources", sourcesAdded ? "2" : "0"],
            ["Details", "9"],
            ["Sections", "8"],
          ].map(
            ([label, value]) => (
              <div key={label} className="rounded-xl border border-white/20 bg-white/10 p-2">
                <p className="text-[9px] uppercase tracking-wide text-cyan-100/80">{label}</p>
                <p className="mt-1 text-sm font-bold">{value}</p>
              </div>
            ),
          )}
        </div>
        <p className="mt-3 flex items-center gap-2 text-[10px] text-cyan-50/85">
          <span className="h-2 w-2 rounded-full bg-emerald-300" />
          Every generated section keeps its sources
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900">Sources</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          {sourcesAdded ? "Grounding this draft" : "Optional evidence"}
        </p>
        {sourcesAdded ? (
          <div className="mt-3 space-y-2">
            {northstarSources.map((source) => (
              <div key={source.id} className="flex items-start gap-2 rounded-xl bg-slate-50 p-2.5">
                <FileText size={15} className="mt-0.5 shrink-0 text-[#087f69]" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-700">{source.fileName}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-[10px] text-emerald-700">
                    <Check size={10} aria-hidden /> Included
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-[11px] leading-4 text-slate-500">
            No files attached. This draft was created from the conversation and confirmed answers.
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900">Suggested tasks</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {["Regenerate draft", "Run readiness check", "Investment guidance"].map((task) => (
            <span key={task} className="rounded-full border border-emerald-600 px-3 py-1.5 text-xs text-emerald-700">
              {task}
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
}

export default function PublishScene() {
  const { scene, phase, dispatchScene, completeInteraction, goToStep } = useDemo();
  const published = scene.published;
  const draftSections = buildDraftSections(
    scene.clarificationChoiceId,
    scene.sourcesAdded,
  );
  const citationCount = draftSections.reduce(
    (total, section) => total + section.citations.length,
    0,
  );
  const reviewHeadingRef = useRef<HTMLHeadingElement>(null);
  const publishedSuccessRef = useRef<HTMLDivElement>(null);
  const [aiSuggestionSection, setAiSuggestionSection] = useState<string | null>(null);
  const [editableDraft, setEditableDraft] = useState<Record<string, string>>(() =>
    Object.fromEntries(draftSections.map((section) => [section.id, section.text])),
  );
  const [editableFields, setEditableFields] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      draftSections.flatMap((section) =>
        section.fields.map(([label, value]) => [`${section.id}:${label}`, value]),
      ),
    ),
  );
  const activeReviewSection = draftSections[Math.max(scene.draftReviewStep - 1, 0)];
  const canCompleteReview = [1, 2, 3, 4, 5, 6, 7].every((step) =>
    scene.draftReviewCompletedSteps.includes(step),
  );

  useEffect(() => {
    if (scene.draftReviewed) reviewHeadingRef.current?.focus();
  }, [scene.draftReviewed]);

  useEffect(() => {
    if (!published) return;
    const frame = window.requestAnimationFrame(() => {
      publishedSuccessRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [published]);

  const confirmPublish = () => {
    dispatchScene({ type: "confirm-publish" });
    if (phase === "explore") goToStep(14);
    else completeInteraction("publish.confirm");
  };

  return (
    <ProductShell
      activeNavId="proposals"
      title={northstarEvent.title}
      subtitle="All proposals / Northstar Leadership Summit 2026"
      headerMode="workspace"
      headerAside={
        <button
          type="button"
          disabled
          title="Available in the full product"
          className="inline-flex h-11 cursor-not-allowed items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-400 shadow-sm"
        >
          <PencilLine size={14} aria-hidden />
          Edit all details
        </button>
      }
    >
      <ProposalJourney
        active={scene.draftReviewed ? "publish" : "draft"}
        complete={
          scene.draftReviewed
            ? ["information", "draft", "questions", "guidance"]
            : ["information", "questions", "guidance"]
        }
      />
      <div className="grid min-h-[620px] grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section
          aria-label="Generated proposal draft"
          className="min-h-[620px] min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >
          {!scene.draftReviewed && scene.draftReviewStep === 0 ? (
            <div
              data-testid="generated-draft"
              className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_10px_30px_-18px_rgba(15,23,42,0.35)]"
            >
              <header className="border-b border-slate-100 bg-gradient-to-r from-emerald-50/80 via-white to-cyan-50/60 px-4 py-4 sm:px-5">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#087f69] text-white shadow-sm">
                    <FileText size={17} aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-bold text-slate-900">Proposal draft ready</h2>
                      <span className="rounded-full border border-emerald-200 bg-white/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                        Current draft
                      </span>
                      <span className="rounded-full border border-emerald-200 bg-white/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                        {draftSections.length} sections
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      I created a proposal draft from your latest conversation, confirmed answers, and any attached evidence. Review every section before publishing.
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-500">
                        Basic mode
                      </span>
                      <span className="rounded-full border border-[#087f69] bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-[#087f69]">
                        Advanced production · selected
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-5 text-slate-500">
                      This uses the same eight-section Advanced production structure as the real product. Video recording is configured inside Room Specifications.
                    </p>
                  </div>
                </div>
              </header>

              <article className="space-y-3 px-4 py-4 sm:px-5" aria-label="Proposal draft preview">
                {draftSections.map((section, index) => (
                  <section
                    key={section.id}
                    data-testid={`draft-section-${section.id}`}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_4px_14px_-12px_rgba(15,23,42,0.45)]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[10px] font-bold text-[#087f69]">
                        {index + 1}
                      </span>
                      <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-600">
                        {section.heading}
                      </h3>
                    </div>
                    <div className="mt-3 sm:pl-8">
                      <p className="text-sm leading-6 text-slate-700">{section.text}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Sources">
                        {section.citations.map((citation) => (
                          <span
                            key={citation}
                            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-500"
                          >
                            <Check size={9} className="text-emerald-600" aria-hidden />
                            {citation}
                          </span>
                        ))}
                      </div>
                    </div>
                  </section>
                ))}
              </article>

              <footer className="flex flex-wrap items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3 sm:px-5">
                <button
                  type="button"
                  data-demo-anchor="review-generated-draft"
                  data-testid="review-generated-draft"
                  onClick={() => dispatchScene({ type: "start-draft-review" })}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#087f69] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#066b5a] sm:w-auto"
                >
                  <PencilLine size={14} aria-hidden />
                  Review &amp; edit draft
                </button>
                <button
                  type="button"
                  disabled
                  title="Available in the full product"
                  className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-400 sm:w-auto"
                >
                  Regenerate draft
                </button>
              </footer>
            </div>
          ) : !scene.draftReviewed && activeReviewSection ? (
            <div data-testid="draft-review-workflow" className="space-y-5">
              <header className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#087f69]">
                    Review &amp; edit draft
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                    Start simple. Add production detail when you need it.
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    The full product keeps technical, creative, recording, vendor, and evaluation controls in eight sections. Changes save automatically, and publishing remains unavailable until final validation passes.
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-[#087f69]">
                  Section {scene.draftReviewStep} of {draftSections.length}
                </span>
              </header>

              <section aria-label="Proposal workflow controls" className="rounded-2xl border border-[#dce7ed] bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.17em] text-[#0786cf]">Proposal builder</p>
                    <p className="mt-1 text-lg font-extrabold text-slate-900">Start simple. Add production detail when you need it.</p>
                  </div>
                  <div role="group" aria-label="Proposal detail mode" className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                    <button type="button" aria-pressed="false" className="min-h-11 rounded-lg px-4 text-sm font-bold text-slate-500">Basic mode</button>
                    <button type="button" aria-pressed="true" className="min-h-11 rounded-lg bg-white px-4 text-sm font-bold text-[#0786cf] shadow-sm ring-1 ring-slate-200">Advanced production</button>
                  </div>
                </div>
                <div className="mt-5">
                  <div className="flex items-center justify-between gap-4 text-xs font-bold text-slate-600">
                    <span>Proposal readiness</span>
                    <span>{scene.draftReviewCompletedSteps.length} of 8 sections complete</span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Proposal readiness progress" aria-valuemin={0} aria-valuemax={8} aria-valuenow={scene.draftReviewCompletedSteps.length}>
                    <div className="h-full rounded-full bg-gradient-to-r from-[#2fc6f5] to-[#008ad2] transition-[width]" style={{ width: `${(scene.draftReviewCompletedSteps.length / 8) * 100}%` }} />
                  </div>
                </div>
              </section>

              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_250px]">
                <nav aria-label="Draft review sections" className="rounded-2xl border border-slate-200 bg-slate-50 p-3 lg:order-2">
                  <p className="px-2 pt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">Workflow sections</p>
                  <p className="px-2 pb-2 pt-1 text-[11px] text-slate-400">Select any section to review or edit.</p>
                  <ol className="relative space-y-1 before:absolute before:bottom-6 before:left-[21px] before:top-6 before:w-px before:bg-slate-300">
                    {draftSections.map((section, index) => {
                      const stepNumber = index + 1;
                      const active = stepNumber === scene.draftReviewStep;
                      const complete = scene.draftReviewCompletedSteps.includes(stepNumber);
                      return (
                        <li key={section.id} className="relative">
                          <button
                            type="button"
                            data-testid={`review-step-${section.id}`}
                            aria-current={active ? "step" : undefined}
                            onClick={() =>
                              dispatchScene({ type: "set-draft-review-step", step: stepNumber })
                            }
                            className={`flex w-full items-start gap-3 rounded-xl border px-2.5 py-3 text-left transition-colors ${
                              active
                                ? "border-cyan-200 bg-white shadow-sm"
                                : "border-transparent hover:bg-white"
                            }`}
                          >
                            <span
                              className={`relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border text-xs font-bold shadow-sm ${
                                active
                                  ? "border-[#148bc5] bg-[#148bc5] text-white ring-4 ring-cyan-100"
                                  : complete
                                    ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                                    : "border-slate-300 bg-white text-slate-500"
                              }`}
                            >
                              {complete ? <Check size={14} aria-hidden /> : stepNumber}
                            </span>
                            <span className="min-w-0 pt-0.5">
                              <span className={`block text-sm font-semibold ${active ? "text-slate-900" : "text-slate-600"}`}>
                                {section.heading}
                              </span>
                              <span className="mt-0.5 block text-[11px] leading-4 text-slate-400">
                                {section.shortDescription}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </nav>

                <section
                  data-testid={`active-review-section-${activeReviewSection.id}`}
                  aria-labelledby="active-review-section-title"
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:order-1"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#087f69]">
                        Section {scene.draftReviewStep}
                      </p>
                      <h3 id="active-review-section-title" className="mt-1 text-xl font-extrabold text-slate-900">
                        {activeReviewSection.editorHeading}
                      </h3>
                      <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">{activeReviewSection.editorDescription}</p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {activeReviewSection.fields.map(([label, initialValue, required], fieldIndex) => {
                      const fieldKey = `${activeReviewSection.id}:${label}`;
                      const fieldId = `review-field-${activeReviewSection.id}-${fieldIndex}`;
                      const suggestionOpen = aiSuggestionSection === fieldKey;
                      const longField = initialValue.length > 90;
                      return (
                        <div key={label} className={longField ? "sm:col-span-2" : ""}>
                          <span className="flex flex-wrap items-center justify-between gap-2">
                            <label htmlFor={fieldId} className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-700">
                              {label} {required ? <span className="text-rose-600">*</span> : <span className="font-medium normal-case tracking-normal text-slate-400">(optional)</span>}
                            </label>
                            <button type="button" onClick={() => setAiSuggestionSection(fieldKey)} className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#0786cf] px-2.5 text-[10px] font-bold text-[#0786cf] hover:bg-cyan-50">
                              <Sparkles size={11} aria-hidden /> Ask AI
                            </button>
                          </span>
                          {longField ? (
                            <textarea id={fieldId} rows={3} value={editableFields[fieldKey] ?? initialValue} onChange={(event) => setEditableFields((current) => ({ ...current, [fieldKey]: event.target.value }))} className="mt-2 w-full resize-y rounded-xl border border-slate-300 px-3 py-2.5 text-sm leading-6 text-slate-700 outline-none focus:border-[#0786cf] focus:ring-4 focus:ring-cyan-100" />
                          ) : (
                            <input id={fieldId} data-allow-visual-clipping="true" value={editableFields[fieldKey] ?? initialValue} onChange={(event) => setEditableFields((current) => ({ ...current, [fieldKey]: event.target.value }))} className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm text-slate-700 outline-none focus:border-[#0786cf] focus:ring-4 focus:ring-cyan-100" />
                          )}
                          {suggestionOpen ? <p role="status" className="mt-2 rounded-lg bg-cyan-50 px-3 py-2 text-[11px] leading-4 text-slate-600">AI suggestion ready for review. It will not replace this field unless you choose to apply it.</p> : null}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">Evidence and confirmations</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {activeReviewSection.citations.map((citation) => (
                        <span key={citation} className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 text-[10px] text-slate-600">
                          <Check size={10} className="text-emerald-600" aria-hidden /> {citation}
                        </span>
                      ))}
                    </div>
                  </div>

                  <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                    <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      data-testid="review-previous-section"
                      disabled={scene.draftReviewStep === 1}
                      onClick={() => dispatchScene({ type: "back-draft-review" })}
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft size={15} aria-hidden /> Previous section
                    </button>
                    <button type="button" className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700">Save draft</button>
                    </div>
                    {scene.draftReviewStep < draftSections.length ? (
                      <button
                        type="button"
                        data-demo-anchor="proposal-review-next"
                        data-testid="review-next-section"
                        onClick={() => dispatchScene({ type: "advance-draft-review" })}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#087f69] px-5 text-sm font-bold text-white shadow-sm hover:bg-[#066b5a]"
                      >
                        Save &amp; continue <ChevronRight size={15} aria-hidden />
                      </button>
                    ) : (
                      <button
                        type="button"
                        data-demo-anchor="proposal-complete-review"
                        data-testid="complete-draft-review"
                        disabled={!canCompleteReview}
                        onClick={() => dispatchScene({ type: "review-draft" })}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#087f69] px-5 text-sm font-bold text-white shadow-sm hover:bg-[#066b5a] disabled:cursor-not-allowed disabled:bg-slate-300"
                      >
                        <Check size={15} aria-hidden /> {canCompleteReview ? "Complete review" : "Review remaining sections"}
                      </button>
                    )}
                  </footer>
                </section>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#087f69]">
                    Final review
                  </p>
                  <h2
                    ref={reviewHeadingRef}
                    tabIndex={-1}
                    className="mt-1 text-2xl font-extrabold text-slate-900 outline-none"
                  >
                    {published ? "Proposal published" : "Review complete — ready to publish"}
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    {published
                      ? "The dedicated link for this proposal is live. Vendors can now submit a response that remains preserved for review."
                      : "The generated draft remains editable. Publishing is a separate action and never selects or awards a vendor."}
                  </p>
                </div>
                {published ? (
                  <span
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-sm font-bold text-emerald-800 sm:w-auto"
                  >
                    <Check size={15} aria-hidden />
                    Published
                  </span>
                ) : (
                  <button
                    type="button"
                    data-demo-anchor="publish-button"
                    data-testid="publish-proposal"
                    onClick={() => dispatchScene({ type: "open-publish-dialog" })}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0069a0] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#005580] sm:w-auto"
                  >
                    <Send size={15} aria-hidden />
                    Publish proposal
                  </button>
                )}
              </div>

              <div
                ref={publishedSuccessRef}
                data-demo-anchor={published ? "publish-success" : undefined}
                data-testid={published ? "publish-success" : undefined}
                role={published ? "status" : undefined}
                tabIndex={published ? -1 : undefined}
                className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
              >
                <p className="flex items-start gap-2 text-sm font-semibold text-emerald-900">
                  <Check size={17} className="mt-0.5 shrink-0" aria-hidden />
                  {published
                    ? "Published and live · responses are open until the stated deadline."
                    : `Validation passed · 8 sections and ${citationCount} evidence references reviewed.`}
                </p>
              </div>

              <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(260px,0.75fr)]">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Proposal outline
                  </p>
                  <ol className="mt-3 space-y-3">
                    {draftSections.map((section, index) => (
                      <li key={section.id} className="flex flex-wrap items-start gap-3 rounded-xl border border-slate-200 p-3">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-slate-100 text-xs font-bold text-slate-700">
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1 basis-[220px]">
                          <span className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-bold text-slate-900">{section.heading}</span>
                            <button
                              type="button"
                              disabled={published}
                              onClick={() => setAiSuggestionSection(section.id)}
                              className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#087f69] px-2.5 text-[11px] font-bold text-[#087f69] transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400"
                            >
                              <Sparkles size={12} aria-hidden /> Ask AI
                            </button>
                          </span>
                          <textarea
                            aria-label={section.heading}
                            rows={3}
                            value={editableDraft[section.id] ?? section.text}
                            disabled={published}
                            onChange={(event) =>
                              setEditableDraft((current) => ({
                                ...current,
                                [section.id]: event.target.value,
                              }))
                            }
                            className="mt-2 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm leading-6 text-slate-700 outline-none focus:border-[#008ad2] focus:ring-4 focus:ring-[#008ad2]/10 disabled:resize-none disabled:bg-slate-50"
                          />
                          {aiSuggestionSection === section.id && !published ? (
                            <span role="status" className="mt-2 block rounded-lg bg-cyan-50 px-3 py-2 text-[11px] leading-4 text-slate-600">
                              AI suggestion ready for review. It will not replace this field unless you choose to apply it.
                            </span>
                          ) : null}
                        </div>
                        <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                          Complete
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Publishing controls
                  </p>
                  <ul className="mt-3 space-y-2.5 text-sm leading-5 text-slate-600">
                    <li className="flex items-start gap-2">
                      <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#087f69]" aria-hidden />
                      Opens a dedicated response link for this proposal. Vendor invitations are sent separately.
                    </li>
                    <li className="flex items-start gap-2">
                      <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#087f69]" aria-hidden />
                      Does not email, rank, select, or award any vendor.
                    </li>
                  </ul>
                  <p className="mt-4 border-t border-slate-200 pt-3 text-xs text-slate-500">
                    Responses due {northstarEvent.responsesDueLabel}.
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        <WorkspaceAside published={published} sourcesAdded={scene.sourcesAdded} />
      </div>

      <Modal
        open={scene.publishDialogOpen}
        testId="publish-modal"
        title="Publish this proposal?"
        onClose={() => dispatchScene({ type: "close-publish-dialog" })}
        footer={
          <>
            <button
              type="button"
              onClick={() => dispatchScene({ type: "close-publish-dialog" })}
              className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              data-testid="confirm-publish"
              onClick={confirmPublish}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0069a0] px-4 text-sm font-bold text-white transition-colors hover:bg-[#005580]"
            >
              <Globe size={15} aria-hidden />
              Publish proposal
            </button>
          </>
        }
      >
        <p>
          Publishing makes <strong className="font-bold text-slate-900">{northstarEvent.title}</strong>{" "}
          live at a dedicated link for this proposal and opens response submission until {northstarEvent.responsesDueLabel}.
        </p>
        <p>
          It does not notify, rank, select, or award a vendor. Those remain your decisions.
        </p>
      </Modal>
    </ProductShell>
  );
}
