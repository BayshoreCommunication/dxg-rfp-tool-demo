"use client";

import { Lock, ShieldCheck } from "lucide-react";
import { useDemo } from "./DemoStore";
import { Logomark } from "@/components/ui/Logo";

/**
 * Lightweight browser chrome. It is decoration around the simulated product,
 * so it is hidden from assistive technology and never claims to be a real
 * address bar.
 */
export default function BrowserFrame() {
  const { step } = useDemo();

  return (
    <div
      data-testid="browser-frame"
      className="z-20 shrink-0 border-b border-gray-border bg-gray-shell px-3 py-2 sm:px-4"
      aria-hidden
    >
      <div className="mx-auto flex max-w-[1400px] items-center gap-3">
        <div className="hidden items-center gap-1.5 sm:flex">
          <span className="h-2.5 w-2.5 rounded-full bg-[#d9dcdd]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#d9dcdd]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#d9dcdd]" />
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-gray-border bg-white px-2.5 py-1.5">
          <Lock size={12} className="shrink-0 text-gray-soft" />
          <Logomark size={14} className="shrink-0" />
          <p className="truncate font-mono text-[11px] text-gray-soft">
            app.rfpilot.com<span className="text-navy">{step.browserPath}</span>
          </p>
        </div>

        <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-gray-border bg-white px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-gray-soft md:inline-flex">
          <ShieldCheck size={12} />
          Demo environment · sample data
        </span>
      </div>
    </div>
  );
}
