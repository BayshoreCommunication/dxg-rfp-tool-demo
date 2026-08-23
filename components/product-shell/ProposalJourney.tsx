import { Check } from "lucide-react";

import { cn } from "@/lib/cn";

export type ProposalStageId =
  | "information"
  | "draft"
  | "questions"
  | "guidance"
  | "publish";

const stages: Array<{ id: ProposalStageId; label: string; detail: string }> = [
  { id: "information", label: "Provide Information", detail: "Conversation, notes, or files" },
  { id: "draft", label: "Review the Draft", detail: "Review AI suggestions" },
  { id: "questions", label: "Answer Key Questions", detail: "Resolve important gaps" },
  { id: "guidance", label: "See Guidance", detail: "Readiness and risks" },
  { id: "publish", label: "Publish", detail: "Final validation" },
];

export default function ProposalJourney({
  active,
  complete = [],
}: {
  active: ProposalStageId;
  complete?: ProposalStageId[];
}) {
  return (
    <section
      aria-label="Proposal journey"
      className="mb-5 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#087f69]">
            Proposal journey
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            These are the five stages in the full product. You can return to any stage as the proposal evolves.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">
          5 stages
        </span>
      </div>

      <ol className="mt-3 grid gap-2 sm:grid-cols-5">
        {stages.map((stage, index) => {
          const isActive = stage.id === active;
          const isComplete = complete.includes(stage.id);

          return (
            <li
              key={stage.id}
              aria-current={isActive ? "step" : undefined}
              className={cn(
                "min-w-0 rounded-xl border px-3 py-2.5",
                isActive
                  ? "border-[#087f69] bg-emerald-50 shadow-sm"
                  : "border-slate-200 bg-slate-50/70",
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-extrabold",
                    isActive || isComplete
                      ? "bg-[#087f69] text-white"
                      : "bg-white text-slate-500 ring-1 ring-slate-200",
                  )}
                >
                  {isComplete ? <Check size={12} aria-hidden /> : index + 1}
                </span>
                <span className="min-w-0 text-[11px] font-extrabold leading-4 text-slate-800">
                  {stage.label}
                </span>
              </div>
              <p className="mt-1 pl-8 text-[10px] leading-4 text-slate-500">{stage.detail}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
