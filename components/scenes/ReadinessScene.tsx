"use client";

import {
  Check,
  CircleHelp,
  FileText,
  Loader2,
  PencilLine,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  Upload,
} from "lucide-react";
import { useEffect } from "react";

import { useDemo } from "@/components/demo-player/DemoStore";
import ProductShell from "@/components/product-shell/ProductShell";
import ProposalJourney from "@/components/product-shell/ProposalJourney";
import {
  clarification,
  northstarEvent,
  northstarSources,
  readiness,
} from "@/data/northstar";

const capturedDetails = [
  ["Event", northstarEvent.title],
  ["Location", `${northstarEvent.venue}, ${northstarEvent.city}`],
  ["Dates", northstarEvent.datesLabel],
  ["Attendance", northstarEvent.attendanceLabel],
  ["Budget", northstarEvent.budgetLabel],
  ["Format", "Hybrid leadership summit"],
] as const;

const weakestSections = [
  ["Vendor qualifications", "3/4"],
  ["Pricing structure", "4/5"],
  ["Evaluation criteria", "3/4"],
] as const;

export default function ReadinessScene() {
  const { scene, phase, step, dispatchScene, completeInteraction, goToStep } = useDemo();
  const generating = scene.draftStatus === "generating";
  const draftComplete = scene.draftStatus === "complete";
  const clarificationAnswer = clarification.options.find(
    (option) => option.id === scene.clarificationChoiceId,
  );

  const checkReadiness = () => {
    if (scene.readinessReviewed) return;
    dispatchScene({ type: "review-readiness" });
  };

  useEffect(() => {
    if (phase === "explore" && step.number === 12 && scene.draftStatus === "complete") {
      goToStep(13);
    }
  }, [goToStep, phase, scene.draftStatus, step.number]);

  const generateDraft = () => {
    if (!scene.readinessReviewed || generating || draftComplete) return;
    dispatchScene({ type: "request-draft" });
    completeInteraction("readiness.generate-draft");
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
        active="guidance"
        complete={["information", "questions"]}
      />
      <div className="grid min-h-[620px] grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section
          aria-label="AI assistant conversation"
          className="flex min-h-[620px] min-w-0 flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="ml-auto max-w-[82%] rounded-2xl rounded-tr-sm border border-cyan-200 bg-cyan-50 px-4 py-3 sm:max-w-[68%]">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-700">
              Answer
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {clarificationAnswer?.label ?? "Clarification saved"}
            </p>
          </div>

          <div className="mt-5 w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-slate-900">
                Here&apos;s what I have for {northstarEvent.title}
              </p>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                Confirmed in proposal
              </span>
            </div>
            <dl className="mt-3 grid grid-cols-1 gap-x-5 gap-y-1.5 sm:grid-cols-2">
              {capturedDetails.map(([label, value]) => (
                <div
                  key={label}
                  className="flex min-w-0 flex-col gap-0.5 border-b border-slate-100 pb-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3"
                >
                  <dt className="shrink-0 text-xs font-semibold uppercase tracking-wide text-slate-600">
                    {label}
                  </dt>
                  <dd className="min-w-0 break-words text-sm text-slate-800 sm:text-right">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-2.5 text-xs text-slate-500">
              9 details captured from your {scene.sourcesAdded ? "sources and answers" : "conversation and answers"}.
            </p>
          </div>

          {!scene.readinessReviewed ? (
            <div className="mt-4 w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#087f69]">
                See Guidance
              </p>
              <h2 className="mt-1 text-lg font-extrabold text-slate-900">
                Check whether the proposal is ready for vendors
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                The check separates required items, assumptions, and open questions. It does not change the proposal or publish anything.
              </p>
              <button
                type="button"
                data-demo-anchor="proposal-check-readiness"
                data-testid="check-readiness"
                onClick={checkReadiness}
                className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#087f69] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#066b5a] sm:w-auto"
              >
                <ShieldCheck size={14} aria-hidden />
                Check readiness
              </button>
            </div>
          ) : (
          <div className="mt-4 w-full max-w-3xl rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-emerald-900">
                Your proposal details are 86% filled in
              </p>
              <span className="text-xs font-bold tabular-nums text-emerald-800">86%</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={86}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Proposal completeness"
              className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-emerald-100"
            >
              <div className="h-full w-[86%] rounded-full bg-[#087f69]" />
            </div>
            <ul className="mt-3 grid gap-1.5 sm:grid-cols-3">
              {weakestSections.map(([label, score]) => (
                <li
                  key={label}
                  className="flex items-baseline justify-between gap-3 rounded-lg border border-emerald-100 bg-white px-2.5 py-1.5 text-xs text-slate-700"
                >
                  <span className="min-w-0 truncate" title={label}>
                    {label}
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-slate-500">
                    {score}
                  </span>
                </li>
              ))}
            </ul>

            {/*
              What is *not* settled is the point of a readiness check, so the
              assumptions and open questions sit next to the score rather than
              below the fold. Burying them made the step read as a formality.
            */}
            <section
              data-testid="readiness-gaps"
              aria-label="Assumptions and open questions"
              className="mt-3 rounded-xl border border-amber-200 bg-white p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold uppercase tracking-wide text-amber-800">
                  Before this goes out
                </p>
                <span className="text-[11px] font-bold text-slate-500">
                  {readiness.confirmedCount} confirmed ·{" "}
                  {readiness.assumptions.length} assumed ·{" "}
                  {readiness.openItems.length} open
                </span>
              </div>

              <ul className="mt-2.5 grid gap-2">
                {readiness.openItems.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-lg border border-amber-200 bg-amber-50 p-2.5"
                  >
                    <p className="flex items-start gap-1.5 text-xs font-bold text-amber-900">
                      <CircleHelp size={13} aria-hidden className="mt-0.5 shrink-0" />
                      Open question · {item.title}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-700">{item.detail}</p>
                    <p className="mt-1 font-mono text-[10px] text-slate-500">
                      {item.source}
                    </p>
                  </li>
                ))}
                {readiness.assumptions.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-2.5"
                  >
                    <p className="flex items-start gap-1.5 text-xs font-bold text-slate-800">
                      <TriangleAlert size={13} aria-hidden className="mt-0.5 shrink-0" />
                      Assumption · {item.title}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-700">
                      {item.detail}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-slate-500">
                      {item.source}
                    </p>
                  </li>
                ))}
              </ul>

              <p className="mt-2.5 text-[11px] leading-5 text-slate-500">
                Nothing here blocks the draft. Each one is carried into the RFP as a
                labelled assumption or an open question, so vendors price the same thing.
              </p>
            </section>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-demo-anchor="proposal-generate-draft"
                data-testid="review-final-proposal"
                onClick={generateDraft}
                disabled={generating || draftComplete}
                aria-busy={generating}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#087f69] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#066b5a] disabled:cursor-not-allowed disabled:opacity-80 sm:w-auto"
              >
                {generating ? (
                  <Loader2 size={14} className="motion-safe:animate-spin" aria-hidden />
                ) : draftComplete ? (
                  <Check size={14} aria-hidden />
                ) : (
                  <Sparkles size={14} aria-hidden />
                )}
                {generating
                  ? "Generating…"
                  : draftComplete
                    ? "Draft ready"
                    : "Generate proposal draft"}
              </button>
              <span className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-4 text-xs font-semibold text-emerald-700 sm:w-auto">
                <Check size={14} aria-hidden /> Readiness complete
              </span>
              <button
                type="button"
                disabled
                title="Available in the full product"
                className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center rounded-lg px-3 text-xs font-semibold text-slate-400 sm:w-auto"
              >
                Edit all details
              </button>
            </div>
          </div>
          )}

          {generating ? (
            <div
              role="status"
              aria-live="polite"
              data-testid="draft-progress-card"
              className="mt-4 w-full max-w-3xl overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-[0_10px_30px_-18px_rgba(15,23,42,0.35)]"
            >
              <div className="flex items-start gap-3 bg-gradient-to-r from-emerald-50 via-white to-cyan-50/70 px-4 py-4 sm:px-5">
                <span className="relative mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#087f69] text-white shadow-sm">
                  <FileText size={17} aria-hidden />
                  <span className="absolute -right-1 -top-1 h-3 w-3 motion-safe:animate-pulse rounded-full border-2 border-white bg-[#00c2c9]" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-slate-900">
                      Creating your proposal draft…
                    </h2>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                      <Loader2 size={10} className="motion-safe:animate-spin" aria-hidden />
                      In progress
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    Using your latest proposal details and answers. You can keep working while this finishes.
                  </p>
                </div>
              </div>
            </div>
          ) : draftComplete ? (
            <div
              role="status"
              className="mt-4 w-full max-w-3xl rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900"
            >
              <p className="flex items-start gap-2">
                <Check size={17} className="mt-0.5 shrink-0" aria-hidden />
                Proposal draft is ready. Use Next to review and edit it.
              </p>
            </div>
          ) : null}
        </section>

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
                <p className="mt-1 text-sm font-bold">
                  {scene.readinessReviewed ? "Ready to draft" : "Ready for guidance"}
                </p>
                <p className="mt-1 text-xs leading-5 text-cyan-50/80">
                  {scene.readinessReviewed
                    ? "The readiness result is ready to review."
                    : "Check what needs attention before drafting."}
                </p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                ["Sources", scene.sourcesAdded ? "2" : "0"],
                ["Details", "9"],
                ["Open", "0"],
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
              Secure proposal context is ready
            </p>
            <p className="mt-2 text-[10px] leading-4 text-cyan-50/75">
              Details are confirmed proposal facts from the conversation, notes, or files.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900">Sources</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {scene.sourcesAdded ? "Files used for this proposal" : "Optional evidence"}
            </p>
            {scene.sourcesAdded ? (
              <div className="mt-3 space-y-2">
                {northstarSources.map((source) => (
                  <div key={source.id} className="flex items-start gap-2 rounded-xl bg-slate-50 p-2.5">
                    <FileText size={15} className="mt-0.5 shrink-0 text-[#087f69]" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-700">{source.fileName}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[10px] text-emerald-700">
                        <Check size={10} aria-hidden /> Ready
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-[11px] leading-4 text-slate-500">
                No files attached. The draft can continue from the conversation, and evidence can be added later.
              </p>
            )}
            <button
              type="button"
              disabled
              title="Available in the full product"
              className="mt-3 inline-flex min-h-10 w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-400"
            >
              <Upload size={13} aria-hidden /> Upload file
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900">Suggested tasks</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {["Use what I’ve told you", "Generate draft", "Investment guidance"].map((task) => (
                <span key={task} className="rounded-full border border-emerald-600 px-3 py-1.5 text-xs text-emerald-700">
                  {task}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-3.5 text-xs leading-5 text-emerald-900">
            <p className="flex items-start gap-2 font-semibold">
              <ShieldCheck size={15} className="mt-0.5 shrink-0" aria-hidden />
              Nothing is generated or published without your action.
            </p>
          </div>
        </aside>
      </div>
    </ProductShell>
  );
}
