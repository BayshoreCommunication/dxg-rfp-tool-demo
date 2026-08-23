"use client";

import {
  Check,
  FileText,
  PencilLine,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";

import { useDemo } from "@/components/demo-player/DemoStore";
import ProductShell from "@/components/product-shell/ProductShell";
import ProposalJourney from "@/components/product-shell/ProposalJourney";
import { clarification, northstarEvent, northstarSources } from "@/data/northstar";
import { cn } from "@/lib/cn";

export default function ClarificationScene() {
  const { scene, dispatchScene, completeInteraction } = useDemo();
  const chosen = scene.clarificationChoiceId;
  const applied = scene.clarificationApplied;

  const apply = () => {
    if (!chosen || applied) return;
    dispatchScene({ type: "apply-clarification" });
    completeInteraction("clarification.apply");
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
      <ProposalJourney active="questions" complete={["information"]} />
      <div className="grid min-h-[620px] grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section
          aria-labelledby="guided-question-title"
          className="flex min-h-[620px] min-w-0 flex-col rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
        >
          <div className="ml-auto max-w-[70%] rounded-2xl rounded-tr-sm border border-cyan-200 bg-cyan-50 px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-700">
              Answer
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              Northstar Leadership Summit 2026
            </p>
          </div>

          <div className="mt-5 rounded-2xl border border-amber-300 bg-amber-50/80 p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-800">
                Guided question 2
              </p>
              <span className="rounded-full border border-amber-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                affects scope
              </span>
            </div>
            <h2 id="guided-question-title" className="mt-2 text-xl font-extrabold text-slate-900">
              {clarification.question}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-600">
              {scene.sourcesAdded
                ? clarification.context
                : "Your event description does not say whether breakout recording belongs in the base scope. RFPilot keeps the decision open instead of guessing."}
            </p>

            <fieldset className="mt-4" disabled={applied}>
              <legend className="sr-only">Choose an answer</legend>
              <div role="radiogroup" aria-label="Answer options" className="grid gap-2 sm:grid-cols-2">
                {clarification.options.map((option) => {
                  const selected = chosen === option.id;
                  return (
                    <label
                      key={option.id}
                      data-demo-anchor={`clarification-option-${option.id}`}
                      data-testid={`clarification-option-${option.id}`}
                      className={cn(
                        "group flex min-h-20 cursor-pointer items-start gap-3 rounded-xl border bg-white p-3.5 text-left transition-[border-color,box-shadow,background-color] focus-within:ring-2 focus-within:ring-cyan-300",
                        selected
                          ? "border-[#00aeb7] bg-cyan-50/50 shadow-sm"
                          : "border-slate-300 hover:border-cyan-400",
                        applied && "cursor-not-allowed",
                      )}
                    >
                      <input
                        type="radio"
                        name="clarification-answer"
                        value={option.id}
                        checked={selected}
                        onChange={() =>
                          dispatchScene({ type: "choose-clarification", optionId: option.id })
                        }
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden
                        className={cn(
                          "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 bg-white shadow-sm",
                          selected ? "border-[#008f96] ring-[3px] ring-cyan-100" : "border-slate-500",
                        )}
                      >
                        <span
                          className={cn(
                            "h-3 w-3 rounded-full bg-[#008f96] transition-all",
                            selected ? "scale-100 opacity-100" : "scale-50 opacity-0",
                          )}
                        />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-extrabold text-slate-900">
                          {option.label}
                        </span>
                        <span className="mt-0.5 block text-xs leading-5 text-slate-500">
                          {option.detail}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-amber-200 pt-4">
              <button
                type="button"
                data-demo-anchor="clarification-apply"
                data-testid="clarification-apply"
                onClick={apply}
                disabled={!chosen || applied}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#087f69] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0a9279] disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {applied ? <Check size={15} aria-hidden /> : null}
                {applied ? "Answer applied" : "Apply answer"}
              </button>
            </div>
          </div>

          <div className="mt-auto pt-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Attach a file (available in the full product)"
                  disabled
                  className="rounded-full p-2 text-slate-400"
                >
                  <Upload size={17} aria-hidden />
                </button>
                <p className="min-w-0 flex-1 text-sm text-slate-600">
                  Describe your event or ask for help…
                </p>
                <span
                  aria-hidden
                  className="grid h-10 w-10 place-items-center rounded-full bg-cyan-500/45 text-white"
                >
                  ↑
                </span>
              </div>
            </div>
          </div>
        </section>

        <aside className="min-w-0 space-y-4" aria-label="AI workspace tools">
          <section className="rounded-2xl bg-gradient-to-br from-[#064b59] to-[#087f69] p-4 text-white shadow-lg">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/25 bg-white/10">
                <Sparkles size={18} aria-hidden />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-100">AI workspace</p>
                <h2 className="mt-1 text-base font-extrabold">Ready to help</h2>
                <p className="mt-1 text-xs leading-5 text-cyan-50/80">Answer the highlighted question or choose another task.</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                ["Sources", scene.sourcesAdded ? "2" : "0"],
                ["Details", "9"],
                ["Open", applied ? "0" : "1"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-white/15 bg-white/10 p-2.5">
                  <p className="text-[9px] uppercase tracking-wide text-cyan-50">{label}</p>
                  <p className="mt-1 text-base font-extrabold">{value}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-2 text-[11px] text-cyan-50/90">
              <span className="h-2 w-2 rounded-full bg-emerald-300" />
              Secure proposal context is ready
            </p>
            <p className="mt-2 text-[10px] leading-4 text-cyan-50/75">
              Details are confirmed proposal facts. Open counts decisions still waiting for your answer.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-extrabold text-slate-900">Sources</h2>
            {scene.sourcesAdded ? (
              <ul className="mt-3 space-y-2">
                {northstarSources.map((source) => (
                  <li key={source.id} className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5">
                    <FileText size={15} className="shrink-0 text-[#008ad2]" aria-hidden />
                    <span className="min-w-0 flex-1 truncate text-xs text-slate-700">{source.fileName}</span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-700">ready</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3">
                <p className="text-xs font-semibold text-slate-700">No files attached</p>
                <p className="mt-1 text-[11px] leading-4 text-slate-500">
                  This proposal started from the conversation. Evidence can be added later.
                </p>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-extrabold text-slate-900">Suggested tasks</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {["Use what I’ve told you", "Generate draft", "Run readiness check"].map((task) => (
                <span key={task} className="rounded-full border border-[#087f69] px-3 py-1.5 text-xs font-semibold text-[#087f69]">
                  {task}
                </span>
              ))}
            </div>
          </section>

          <p className="flex items-start gap-2 px-1 text-[11px] leading-5 text-slate-600">
            <ShieldCheck size={13} className="mt-0.5 shrink-0 text-[#087f69]" aria-hidden />
            Nothing is published automatically.
          </p>
        </aside>
      </div>
    </ProductShell>
  );
}
