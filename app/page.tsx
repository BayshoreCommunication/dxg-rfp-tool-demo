import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  BriefcaseBusiness,
  CircleUserRound,
  GitCompare,
  ScanSearch,
  ShieldCheck,
} from 'lucide-react';

import AiFirstHero from '@/components/landing/AiFirstHero';
import AiShowcase from '@/components/landing/AiShowcase';
import { RfpilotWordmark } from '@/components/ui/Logo';
import WaitlistForm from '@/components/ui/WaitlistForm';
import { WAITLIST_LABEL } from '@/lib/config';
import { faqs, useCases } from '@/data/capabilities';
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
            <Link
              href="/demo/northstar"
              className="text-sm font-bold text-gray transition-colors hover:text-brand-deep"
            >
              Interactive demo
            </Link>
            <a
              href="#faq"
              className="text-sm font-bold text-gray transition-colors hover:text-brand-deep"
            >
              FAQ
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <a
              href="#waitlist"
              className="inline-flex h-11 items-center rounded-xl border border-brand-deep px-3 text-sm font-extrabold text-brand-deep transition-colors hover:bg-brand-tint sm:px-4"
            >
              <span className="sm:hidden">Waitlist</span>
              <span className="hidden sm:inline">{WAITLIST_LABEL}</span>
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <AiFirstHero />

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
          id="use-cases"
          aria-labelledby="use-cases-title"
          className="scroll-mt-8 border-b border-gray-border"
        >
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
            <div className="max-w-3xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-deep">
                Across the product
              </p>
              <h2
                id="use-cases-title"
                className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-navy sm:text-4xl"
              >
                Everything an AV sourcing round actually needs.
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-7 text-gray">
                From the first plain-language brief through to an evidence pack you can
                still defend months after the award.
              </p>
            </div>

            <ul className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-gray-border bg-gray-border sm:grid-cols-2 lg:grid-cols-3">
              {useCases.map((item) => (
                <li key={item.title} className="bg-white p-5 sm:p-6">
                  <h3 className="text-sm font-extrabold leading-snug text-navy">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-gray">{item.body}</p>
                </li>
              ))}
            </ul>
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
          id="faq"
          aria-labelledby="faq-title"
          className="scroll-mt-8 border-t border-gray-border bg-gray-panel"
        >
          <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-20">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-deep">
              Questions &amp; answers
            </p>
            <h2
              id="faq-title"
              className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-navy sm:text-4xl"
            >
              What buyers ask before they trust it.
            </h2>

            <div className="mt-8 grid gap-px overflow-hidden rounded-3xl border border-gray-border bg-gray-border">
              {faqs.map((item) => (
                <details
                  key={item.question}
                  name="rfpilot-faq"
                  className="group bg-white"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-extrabold text-navy marker:content-none hover:bg-gray-panel sm:px-6 sm:text-base">
                    {item.question}
                    <ChevronDown
                      size={18}
                      aria-hidden
                      className="shrink-0 text-brand-deep transition-transform group-open:rotate-180"
                    />
                  </summary>
                  <p className="px-5 pb-5 text-sm leading-6 text-gray sm:px-6 sm:pb-6">
                    {item.answer}
                  </p>
                </details>
              ))}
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

    </div>
  );
}
