import Link from 'next/link';
import Image from 'next/image';
import {
  AlertTriangle,
  ArrowRight,
  BriefcaseBusiness,
  CircleUserRound,
  FileText,
  GitCompare,
  Quote,
  ScanSearch,
  ShieldCheck,
} from 'lucide-react';

import AiShowcase from '@/components/landing/AiShowcase';
import { RfpilotWordmark } from '@/components/ui/Logo';
import StatusChip from '@/components/ui/StatusChip';
import WaitlistForm from '@/components/ui/WaitlistForm';
import { WAITLIST_LABEL } from '@/lib/config';
import { VENDOR_COMPARISON_STEP } from '@/data/tours';

const workflow = [
  {
    id: 'extract',
    icon: ScanSearch,
    label: '01',
    title: 'Extract cited requirements',
    body: 'RFPilot reads your brief, pulls out requirements, and links each one to the exact source passage.',
  },
  {
    id: 'gaps',
    icon: AlertTriangle,
    label: '02',
    title: 'Surface gaps before publishing',
    body: 'Open questions and missing details are flagged early so your team can resolve gaps before the RFP goes out.',
  },
  {
    id: 'control',
    icon: CircleUserRound,
    label: '03',
    title: 'Keep a human in control',
    body: 'Review, refine, approve, and publish every response. RFPilot drafts—the team decides.',
  },
  {
    id: 'compare',
    icon: GitCompare,
    label: '04',
    title: 'Compare on the same evidence',
    body: 'Evaluate every vendor against the same cited requirements, with the source behind every advisory verdict.',
  },
];

const requirementRows = [
  [
    '2.1',
    'At least 14,000 ANSI lumens per primary screen',
    'B-12',
    'Yes',
  ],
  ['2.2', 'Comparable LED solution', 'B-12', 'Yes'],
  ['2.3', 'Recording of main sessions included', 'B-18', 'Yes'],
  ['2.4', 'Rooms B and C include recording option', 'B-19', 'Option'],
];

export default function LandingPage() {
  return (
    <div data-testid="landing-root" className="min-h-dvh bg-white">
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-lg bg-white px-4 py-3 text-sm font-extrabold text-brand-deep shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>
      <header className="border-b border-gray-border bg-white/95">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-5 px-5 sm:px-8">
          <Link href="/" aria-label="RFPilot home">
            <RfpilotWordmark />
          </Link>
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            <a
              href="#workflow"
              className="text-sm font-bold text-gray transition-colors hover:text-brand-deep"
            >
              How it works
            </a>
            <a
              href="#ai"
              className="text-sm font-bold text-gray transition-colors hover:text-brand-deep"
            >
              AI capabilities
            </a>
            <Link
              href="/demo/northstar"
              className="text-sm font-bold text-gray transition-colors hover:text-brand-deep"
            >
              Interactive demo
            </Link>
            <a
              href="#trust"
              className="text-sm font-bold text-gray transition-colors hover:text-brand-deep"
            >
              Trust
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <a
              href="#waitlist"
              className="inline-flex h-11 items-center rounded-xl border border-brand-deep px-3 text-sm font-extrabold text-brand-deep transition-colors hover:bg-brand-tint sm:px-4"
            >
              <span className="sm:hidden">Waitlist</span>
              <span className="hidden sm:inline">
                {WAITLIST_LABEL}
              </span>
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section
          data-testid="landing-hero"
          className="relative isolate overflow-hidden border-b border-gray-border bg-white"
        >
          <Image
            src="/landing/rfpilot-grid-shade.webp"
            alt=""
            fill
            priority
            sizes="1672px"
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 object-none object-[20%_top] xl:object-cover xl:object-center"
          />
          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:py-16 xl:grid-cols-[0.86fr_1.14fr] xl:gap-12">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-deep">
                RFPilot interactive demo
              </p>
              <h1 className="mt-4 max-w-xl text-4xl font-extrabold leading-[1] tracking-[-0.035em] text-navy min-[375px]:text-[42px] sm:text-5xl lg:text-[54px]">
                Evidence-grounded AI for every RFP.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-gray sm:text-lg">
                Upload your event brief and vendor responses. RFPilot
                extracts cited requirements, surfaces gaps, creates
                proposal drafts with AI, and reveals proposal
                intelligence—so your team can defend every answer.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/demo/northstar"
                  data-testid="start-interactive-tour"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-deep px-6 text-sm font-extrabold text-white shadow-[0_10px_24px_-14px_rgba(0,73,111,0.9)] transition-colors hover:bg-[#005882]"
                >
                  Explore the interactive demo
                  <ArrowRight size={16} aria-hidden />
                </Link>
                <a
                  href="#waitlist"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-gray-border bg-white px-5 text-sm font-extrabold text-navy transition-colors hover:bg-gray-panel"
                >
                  {WAITLIST_LABEL}
                </a>
              </div>

              <p className="mt-4 flex items-center gap-1.5 text-sm text-gray-soft">
                <ShieldCheck
                  size={15}
                  className="text-brand-deep"
                  aria-hidden
                />
                No sign-in. No setup. About 3 minutes.
              </p>
            </div>

            <div
              aria-label="Cited requirements preview"
              className="rounded-3xl border border-gray-border bg-white p-3 shadow-[0_28px_70px_-42px_rgba(0,75,112,0.55)] sm:p-4"
            >
              <div className="grid overflow-hidden rounded-2xl border border-gray-border lg:grid-cols-[1.08fr_0.92fr]">
                <div className="min-w-0 bg-white">
                  <div className="flex min-h-14 items-center justify-between gap-3 border-b border-gray-border px-3 py-2 sm:px-4">
                    <div>
                      <p className="text-sm font-extrabold text-navy">
                        Requirements
                      </p>
                      <p className="text-[11px] text-gray-soft">
                        Approved requirement set
                      </p>
                    </div>
                    <StatusChip status="complete" label="Cited" />
                  </div>
                  <div className="divide-y divide-gray-border">
                    {requirementRows.map(
                      ([id, requirement, source, answer]) => (
                        <div
                          key={id}
                          className="grid grid-cols-[32px_1fr_42px] gap-2 px-4 py-3 text-xs"
                        >
                          <span className="font-extrabold text-gray-soft">
                            {id}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold leading-5 text-navy">
                              {requirement}
                            </p>
                            <span className="mt-1 inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                              {answer}
                            </span>
                          </div>
                          <span className="h-fit rounded-md border border-brand/30 bg-brand-tint px-1.5 py-1 text-center text-[10px] font-extrabold text-brand-deep">
                            {source}
                          </span>
                        </div>
                      ),
                    )}
                  </div>
                </div>

                <aside className="border-t border-gray-border bg-gray-panel p-4 sm:p-5 md:border-l md:border-t-0">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-extrabold text-navy">
                      Source passage
                    </p>
                    <span className="text-[11px] font-bold text-gray-soft">
                      Page B-12
                    </span>
                  </div>
                  <div className="mt-5 flex items-center gap-2 text-xs font-bold text-gray">
                    <FileText
                      size={15}
                      className="text-brand-deep"
                      aria-hidden
                    />
                    Event Brief.pdf
                  </div>
                  <p className="mt-5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-navy">
                    2.1 Ballroom image brightness
                  </p>
                  <blockquote className="mt-3 border-l-2 border-amber-400 bg-amber-50 px-3 py-3 text-sm font-semibold leading-6 text-navy">
                    At least 14,000 ANSI lumens per primary screen, or
                    a comparable LED solution.
                  </blockquote>
                  <Image
                    src="/landing/ballroom-source.png"
                    alt="Architectural sketch of a ballroom with dual projection screens"
                    width={480}
                    height={320}
                    className="mt-4 aspect-3/2 w-full rounded-xl border border-gray-border bg-white object-cover"
                  />
                  <div className="mt-5 rounded-xl border border-gray-border bg-white p-3">
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-gray-soft">
                      Why this matches
                    </p>
                    <p className="mt-1.5 text-xs leading-5 text-gray">
                      The answer confirms the required brightness and
                      keeps the source passage attached for review.
                    </p>
                  </div>
                  <p className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-brand/30 bg-brand-tint px-2 py-1 text-[11px] font-extrabold text-brand-deep">
                    <Quote size={11} aria-hidden /> Citation B-12
                  </p>
                </aside>
              </div>
            </div>
          </div>
        </section>

        <section
          id="workflow"
          aria-labelledby="workflow-title"
          className="scroll-mt-8"
        >
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-deep">
                The RFPilot way
              </p>
              <h2
                id="workflow-title"
                className="mt-3 text-3xl font-extrabold leading-tight text-navy sm:text-5xl"
              >
                From source passage to defensible decision.
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray">
                RFPilot keeps every answer connected to where it came
                from—so your team can move faster with clarity and
                confidence.
              </p>
            </div>

            <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-gray-border bg-gray-border md:grid-cols-2">
              {workflow.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.id}
                    className="bg-white p-6 sm:p-8"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-muted text-brand-deep">
                        <Icon size={20} aria-hidden />
                      </span>
                      <span className="text-xs font-extrabold tracking-[0.18em] text-gray-soft">
                        {item.label}
                      </span>
                    </div>
                    <h3 className="mt-5 text-xl font-extrabold text-navy">
                      {item.title}
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-6 text-gray">
                      {item.body}
                    </p>
                    {item.id === 'compare' ? (
                      <Link
                        href={`/demo/northstar?step=${VENDOR_COMPARISON_STEP}`}
                        data-testid="jump-to-comparison"
                        className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-brand-deep hover:text-[#005882]"
                      >
                        Explore vendor comparison{' '}
                        <ArrowRight size={15} aria-hidden />
                      </Link>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="ai"
          aria-labelledby="ai-title"
          className="scroll-mt-8 border-y border-gray-border bg-gray-panel"
        >
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
            <div className="max-w-3xl">
              <h2
                id="ai-title"
                className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-deep"
              >
                AI that works from your evidence.
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-7 text-gray">
                Ask questions, create proposal sections, and spot risk
                before publishing. Every output stays editable,
                reviewable, and grounded in approved evidence.
              </p>
            </div>

            <div className="mt-10">
              <AiShowcase />
            </div>
          </div>
        </section>

        <section id="trust" aria-labelledby="trust-title">
          <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
            <h2 id="trust-title" className="sr-only">
              Built for responsible RFP work
            </h2>
            <div className="grid gap-8 md:grid-cols-3">
              <article>
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-muted text-brand-deep">
                  <CircleUserRound size={20} aria-hidden />
                </span>
                <h3 className="mt-4 text-lg font-extrabold text-navy">
                  Human review required
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray">
                  People review, approve, and publish every response.
                  RFPilot drafts—your team decides.
                </p>
              </article>
              <article>
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-muted text-brand-deep">
                  <ShieldCheck size={20} aria-hidden />
                </span>
                <h3 className="mt-4 text-lg font-extrabold text-navy">
                  Sample data only
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray">
                  This interactive demo uses fictional sample
                  data—never production APIs, live customer data, or a
                  live AI service.
                </p>
              </article>
              <article>
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-muted text-brand-deep">
                  <BriefcaseBusiness size={20} aria-hidden />
                </span>
                <h3 className="mt-4 text-lg font-extrabold text-navy">
                  Built for procurement and events
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray">
                  RFPilot helps procurement teams and their advisors
                  run fair, transparent, and well-documented
                  evaluations.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section
          id="waitlist"
          aria-labelledby="waitlist-title"
          className="scroll-mt-4 border-t border-gray-border bg-brand-tint"
        >
          <div className="mx-auto max-w-4xl px-5 py-14 text-center sm:px-8 sm:py-20">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-deep">
              Early access
            </p>
            <h2
              id="waitlist-title"
              className="mt-3 text-3xl font-extrabold tracking-tight text-navy sm:text-5xl"
            >
              Be first to try RFPilot
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-gray sm:text-base">
              Join the waitlist for product updates and early access
              to faster, evidence-backed AI workflows for RFP creation
              and review.
            </p>
            <div className="mx-auto mt-7 max-w-2xl">
              <WaitlistForm source="landing" />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-border bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 text-xs leading-5 text-gray-soft sm:px-8 md:grid-cols-2">
          <p>
            This demo runs entirely on sample data. Every
            organization, person, venue, contact detail, and price is
            fictional. No production API, customer data, or live AI
            service is used.
          </p>
          <p>
            RFPilot prepares drafts and advisory comparisons. A human
            reviews the work, publishes the RFP, and selects the
            vendor.
          </p>
        </div>
      </footer>
    </div>
  );
}
