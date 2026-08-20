import Link from "next/link";
import {
  ArrowRight,
  FileText,
  GitCompare,
  Quote,
  ScanSearch,
  ShieldCheck,
} from "lucide-react";

import { RfpilotWordmark } from "@/components/ui/Logo";
import StatusChip from "@/components/ui/StatusChip";
import { surface } from "@/components/ui/surfaces";
import { BOOKING_LABEL, BOOKING_URL } from "@/lib/config";
import { VENDOR_COMPARISON_STEP } from "@/data/tours";

const story = [
  {
    id: "build",
    icon: ScanSearch,
    title: "Build the RFP",
    body: "Add your brief, schedule, and venue documents. RFPilot extracts requirements with citations and surfaces what the sources never answered.",
  },
  {
    id: "review",
    icon: FileText,
    title: "Review with evidence",
    body: "Confirmed requirements, assumptions, and open questions stay separate. You resolve the gaps, and you publish — never the model.",
  },
  {
    id: "compare",
    icon: GitCompare,
    title: "Compare responses",
    body: "Vendor responses are read against each requirement, with the passage behind every verdict. Rankings are advisory; the award is yours.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-white">
      <header className="border-b border-gray-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <RfpilotWordmark />
          <a
            href={BOOKING_URL}
            className="inline-flex h-10 items-center rounded-xl border border-gray-border px-4 text-sm font-extrabold text-navy transition-colors hover:bg-gray-panel"
          >
            {BOOKING_LABEL}
          </a>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-deep">
                RFPilot interactive demo
              </p>
              <h1 className="mt-3 text-[34px] font-extrabold leading-[1.08] tracking-tight text-navy sm:text-5xl">
                From event brief to decision-ready RFP.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-gray sm:text-lg">
                Upload your event files. RFPilot extracts cited requirements, surfaces
                gaps, drafts the proposal, and compares vendor responses—while your team
                stays in control.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/demo/northstar"
                  data-testid="start-interactive-tour"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-deep px-6 text-sm font-extrabold text-white transition-colors hover:bg-[#005882]"
                >
                  Start the interactive tour
                  <ArrowRight size={16} aria-hidden />
                </Link>
                <Link
                  href={`/demo/northstar?step=${VENDOR_COMPARISON_STEP}`}
                  data-testid="jump-to-comparison"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-gray-border bg-white px-5 text-sm font-extrabold text-navy transition-colors hover:bg-gray-panel"
                >
                  <GitCompare size={16} aria-hidden />
                  Jump to vendor comparison
                </Link>
              </div>

              <p className="mt-4 flex items-center gap-1.5 text-sm text-gray-soft">
                <ShieldCheck size={15} className="text-brand-deep" aria-hidden />
                No sign-in. No setup. About 3 minutes.
              </p>
            </div>

            {/* A composed preview, built from the same primitives as the demo —
                not a screenshot — so it stays crisp and readable at any width. */}
            <div
              aria-hidden
              className="rounded-3xl border border-gray-border bg-gray-shell p-3 sm:p-4"
            >
              <div className="rounded-2xl border border-gray-border bg-white p-4 shadow-[0_18px_45px_-28px_rgba(34,38,40,0.5)]">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-brand-deep">
                    Proposal context
                  </p>
                  <StatusChip status="complete" label="9 cited" />
                </div>

                <div className="mt-3 space-y-2">
                  <div className={`${surface.block} p-3`}>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-gray-soft">
                      Ballroom image brightness
                    </p>
                    <p className="mt-1 text-sm font-bold leading-6 text-navy">
                      At least 14,000 ANSI lumens per primary screen, or a comparable LED
                      solution
                    </p>
                    <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-gray-border bg-gray-panel px-2 py-1 text-[11px] font-extrabold text-brand-deep">
                      <Quote size={11} />
                      NLS-2026-ADD-02 · Technical minimums
                    </p>
                  </div>

                  <div className={`${surface.block} p-3`}>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-gray-soft">
                      Open question
                    </p>
                    <p className="mt-1 text-sm font-bold leading-6 text-navy">
                      Should Rooms B and C include recording, or should vendors price it as
                      an option?
                    </p>
                    <StatusChip status="attention" label="Awaiting your answer" className="mt-2" />
                  </div>

                  <div className={`${surface.block} border-brand p-3`}>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-gray-soft">
                      Vendor comparison
                    </p>
                    <p className="mt-1 text-sm font-bold leading-6 text-navy">
                      SignalHouse AV · 8 of 8 requirements addressed
                    </p>
                    <StatusChip status="attention" label="Advisory" className="mt-2" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="story-title"
          className="border-t border-gray-border bg-gray-panel"
        >
          <div className="mx-auto max-w-6xl px-5 py-12 sm:py-14">
            <h2 id="story-title" className="text-2xl font-extrabold tracking-tight text-navy">
              What you will see
            </h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {story.map((item, index) => {
                const Icon = item.icon;
                return (
                  <li key={item.id} className={surface.card}>
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand-deep">
                      <Icon size={19} aria-hidden />
                    </span>
                    <p className="mt-3 text-[11px] font-extrabold uppercase tracking-wide text-gray-soft">
                      Step {index + 1}
                    </p>
                    <h3 className="mt-1 text-lg font-extrabold text-navy">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-gray">{item.body}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-xs leading-5 text-gray-soft">
          <p>
            This demo runs entirely on sample data. Every organization, person, venue,
            contact detail, and price is fictional. No production API, customer data, or
            live AI service is used.
          </p>
          <p>
            RFPilot prepares drafts and advisory comparisons. A human reviews the work,
            publishes the RFP, and selects the vendor.
          </p>
        </div>
      </footer>
    </div>
  );
}
