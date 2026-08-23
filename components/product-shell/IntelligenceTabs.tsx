"use client";

import { useDemo } from "@/components/demo-player/DemoStore";
import { cn } from "@/lib/cn";
import { intelligenceTabs, type IntelligenceTab } from "@/lib/scene-state";

export const intelligenceTabLabel: Record<IntelligenceTab, string> = {
  overview: "Overview",
  requirements: "Requirements",
  technical: "Technical",
  commercial: "Commercial",
  risks: "Risks",
  evaluation: "Evaluation",
  reports: "Reports",
};

/**
 * Section switcher for Proposal intelligence.
 *
 * It is shared by the comparison and recommendation scenes because the two are
 * one screen in the product. Rendering it only on the comparison scene stranded
 * the reader: finishing the tour lands on the recommendation, and every other
 * section became unreachable even though all of them are built.
 *
 * `activeTab` is passed in rather than read from scene state, and may be null:
 * the recommendation is its own step rather than one of the comparison's
 * sections, so no tab is current while it is on screen.
 */
export default function IntelligenceTabs({
  activeTab,
  onSelect,
}: {
  activeTab: IntelligenceTab | null;
  onSelect: (tab: IntelligenceTab) => void;
}) {
  return (
    <nav
      aria-label="Comparison sections"
      data-testid="comparison-tabs"
      className="demo-scrollbar overflow-x-auto overscroll-x-contain"
    >
      <ul className="flex min-w-max items-center gap-1 rounded-2xl border border-gray-border bg-white p-1">
        {intelligenceTabs.map((item) => (
          <li key={item}>
            <button
              type="button"
              onClick={() => onSelect(item)}
              aria-current={activeTab === item ? "page" : undefined}
              data-testid={`intelligence-tab-${item}`}
              className={cn(
                "min-h-11 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-colors",
                activeTab === item
                  ? "bg-navy text-white"
                  : "text-gray hover:bg-gray-panel hover:text-navy",
              )}
            >
              {intelligenceTabLabel[item]}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Return to the comparison from the recommendation step.
 *
 * The comparison owns all seven sections, including its own overview panel, so
 * selecting any of them means moving the player back to that step and setting
 * the tab there. Handling this inside the comparison scene would be wrong — it
 * switches panels locally without moving the player at all.
 */
export function useReturnToComparison() {
  const { tour, dispatchScene, goToStep } = useDemo();

  return (tab: IntelligenceTab) => {
    const target = tour.steps.find((step) => step.scene === "comparison")?.number;
    if (target !== undefined) goToStep(target);
    // Order matters: `goToStep` replays the destination step by hydrating a
    // fresh scene state, so selecting the tab first would be overwritten.
    dispatchScene({ type: "set-intelligence-tab", tab });
  };
}
