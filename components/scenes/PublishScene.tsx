"use client";

import {
  ArrowRight,
  Check,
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
      text: `${northstarEvent.title} is a three-day hybrid leadership summit at ${northstarEvent.venue} for 450 in-person attendees and up to 300 virtual viewers.`,
      citations: evidence("Event brief · page 1"),
    },
    {
      id: "venue-schedule",
      heading: "Venue & Schedule",
      text: `${northstarEvent.venue} hosts the summit from September 14–16, 2026, with venue-controlled access, rigging, power, internet, and union labor windows.`,
      citations: evidence("Venue addendum · page 1"),
    },
    {
      id: "rooms",
      heading: "Room Specifications",
      text: `The ballroom requires a four-camera production, redundant presentation playback, live captions, and a backup general-session stream path. ${recordingInstruction}`,
      citations: sourcesAdded
        ? ["Event brief · page 3", "Venue addendum · page 3", "Confirmed answer"]
        : ["Confirmed in AI conversation", "Confirmed answer"],
    },
    {
      id: "creative",
      heading: "Content & Creative",
      text: "Vendors should describe show-flow support, presentation management, graphics playback, caption integration, and responsibilities for supplied content.",
      citations: evidence("Event brief · page 4"),
    },
    {
      id: "technical",
      heading: "Venue & Technical",
      text: "All production labor follows union work rules. Venue internet, rigging labor, approved points, and show power must be ordered through the venue.",
      citations: evidence("Venue addendum · page 1"),
    },
    {
      id: "evaluation",
      heading: "Investment & Evaluation",
      text: "Responses must separate base scope, optional recording, labor assumptions, and exclusions so the team can evaluate the same commercial structure.",
      citations: sourcesAdded
        ? ["Confirmed answer", "Event brief · page 6"]
        : ["Confirmed answer"],
    },
    {
      id: "uploads",
      heading: "Uploads & Co-Vendors",
      text: "Supporting exhibits and named delivery partners can be attached here when they are useful; they are not required to start the proposal.",
      citations: ["Planner review"],
    },
    {
      id: "contact-publish",
      heading: "Contact & Publish",
      text: `The proposal owner reviews the final scope and contact details before publishing. Responses are due ${northstarEvent.responsesDueLabel}.`,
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
  const [aiSuggestionSection, setAiSuggestionSection] = useState<string | null>(null);
  const [editableDraft, setEditableDraft] = useState<Record<string, string>>(() =>
    Object.fromEntries(draftSections.map((section) => [section.id, section.text])),
  );

  useEffect(() => {
    if (scene.draftReviewed) reviewHeadingRef.current?.focus();
  }, [scene.draftReviewed]);

  const openResponses = () => {
    if (phase === "explore") goToStep(7);
    else completeInteraction("publish.view-responses");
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
          className="inline-flex h-10 cursor-not-allowed items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-400 shadow-sm"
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
          {!scene.draftReviewed ? (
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
                      This sample uses the same eight Advanced production sections as the full product. Basic mode keeps the form lighter; both modes remain editable.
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
                  onClick={() => dispatchScene({ type: "review-draft" })}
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
                  <button
                    type="button"
                    data-demo-anchor="publish-view-responses"
                    data-testid="view-vendor-responses"
                    onClick={openResponses}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0069a0] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#005580] sm:w-auto"
                  >
                    View vendor responses
                    <ArrowRight size={15} aria-hidden />
                  </button>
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

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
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
              onClick={() => dispatchScene({ type: "confirm-publish" })}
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
