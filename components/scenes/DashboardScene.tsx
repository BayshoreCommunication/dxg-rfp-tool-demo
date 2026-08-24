"use client";

import {
  CalendarDays,
  Clock,
  Copy,
  CopyPlus,
  Edit3,
  Eye,
  FileText,
  Heart,
  Search,
  Share2,
  SlidersHorizontal,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";

import { useDemo } from "@/components/demo-player/DemoStore";
import ProductShell from "@/components/product-shell/ProductShell";
import { greetingFor } from "@/data/demo-clock";
import { dashboardProposals } from "@/data/northstar";
import { cn } from "@/lib/cn";
import NewProposalButton from "./NewProposalButton";

type Proposal = (typeof dashboardProposals)[number];
type ProposalFilter =
  | "all"
  | "draft"
  | "live"
  | "favorite"
  | "expired"
  | "archive"
  | "saved";

const filterTabs: Array<{ key: ProposalFilter; label: string }> = [
  { key: "all", label: "ALL" },
  { key: "draft", label: "DRAFT" },
  { key: "live", label: "LIVE" },
  { key: "favorite", label: "FAVORITE" },
  { key: "expired", label: "EXPIRED" },
  { key: "archive", label: "ARCHIVE" },
  { key: "saved", label: "SAVED" },
];

const proposalActionOverviewStepIds = new Set([
  "proposal-copy",
  "proposal-view",
  "proposal-edit",
  "proposal-duplicate",
  "proposal-delete",
  "proposal-share",
]);

/**
 * Dates are relative to the frozen "today" in `data/demo-clock.ts`
 * (Monday, July 13, 2026). Northstar expires on the response deadline quoted
 * in the brief, so publishing it during the tour still leaves a real window.
 */
const proposalMeta = {
  northstar: {
    owner: "Jordan Lee",
    created: "Jul 10, 2026",
    expiry: "Aug 7, 2026",
    expiryLabel: "25 days left",
    views: 12,
  },
  meridian: {
    owner: "Jordan Lee",
    created: "Jun 22, 2026",
    expiry: "Oct 15, 2026",
    expiryLabel: "94 days left",
    views: 34,
  },
  cascade: {
    owner: "Avery Chen",
    created: "Jul 6, 2026",
    expiry: "Jan 10, 2027",
    expiryLabel: "181 days left",
    views: 2,
  },
} as const;

const filterActiveClasses: Record<ProposalFilter, string> = {
  all: "border-transparent bg-slate-800 text-white shadow-md",
  draft: "border-transparent bg-amber-800 text-white shadow-md shadow-amber-200",
  live: "border-transparent bg-emerald-800 text-white shadow-md shadow-emerald-200",
  favorite: "border-transparent bg-rose-700 text-white shadow-md shadow-rose-200",
  expired: "border-transparent bg-red-600 text-white shadow-md shadow-red-200",
  archive: "border-transparent bg-slate-500 text-white shadow-md shadow-slate-200",
  saved: "border-transparent bg-violet-700 text-white shadow-md shadow-violet-200",
};

function ProposalAction({
  icon,
  label,
  emphasis = false,
  onClick,
  demoAnchor,
  testId,
  accessibleLabel,
}: {
  icon: ReactNode;
  label: string;
  emphasis?: boolean;
  onClick?: () => void;
  demoAnchor?: string;
  testId?: string;
  accessibleLabel?: string;
}) {
  const enabled = Boolean(onClick);

  return (
    <button
      type="button"
      disabled={!enabled}
      onClick={onClick}
      data-demo-anchor={demoAnchor}
      data-testid={testId}
      title={enabled ? accessibleLabel ?? label : `${label} is available in the full product`}
      aria-label={
        enabled
          ? accessibleLabel ?? label
          : `${label} — available in the full product`
      }
      className={cn(
        "inline-flex h-11 w-full min-w-0 items-center justify-center gap-1.5 rounded-xl border px-2 text-[10px] font-bold transition-colors disabled:cursor-not-allowed sm:px-0",
        emphasis
          ? "border-brand-deep bg-brand-deep text-white enabled:hover:bg-[#005580] sm:w-auto sm:px-4 sm:text-[13px]"
          : "border-slate-200 bg-white text-slate-500 sm:w-11",
      )}
    >
      <span className="shrink-0" aria-hidden>
        {icon}
      </span>
      <span className={emphasis ? "truncate" : "truncate sm:sr-only"}>{label}</span>
    </button>
  );
}

function ProposalCard({
  proposal,
  favorite,
  onToggleFavorite,
  shareEnabled,
  onShare,
  viewCount,
}: {
  proposal: Proposal;
  favorite: boolean;
  onToggleFavorite: () => void;
  shareEnabled: boolean;
  onShare: () => void;
  viewCount?: number;
}) {
  const meta =
    proposalMeta[proposal.id as keyof typeof proposalMeta] ?? proposalMeta.northstar;
  const live = proposal.status === "Published";
  const isNorthstar = proposal.id === "northstar";

  return (
    <article
      data-allow-visual-clipping="true"
      className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand/5 blur-3xl"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-blue-600/5 blur-3xl"
      />

      <div className="relative z-10 mb-3 flex items-start justify-between gap-3 sm:mb-4">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          {!live ? (
            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-700">
              Draft
            </span>
          ) : null}
          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-600">
            {live ? "Submitted" : "Not Submitted"}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold",
              live
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-slate-100 text-slate-700",
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                live ? "bg-emerald-400" : "bg-slate-400",
              )}
            />
            {live ? "Live" : "Offline"}
          </span>
          <span className="ml-1 inline-flex items-center gap-1 text-[11px] font-medium text-slate-600">
            <Clock size={10} aria-hidden />
            Created: <strong className="font-bold text-slate-700">{meta.created}</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={favorite ? "Remove favorite" : "Mark as favorite"}
          title={favorite ? "Remove favorite" : "Mark as favorite"}
          className={cn(
            "grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition-colors",
            favorite
              ? "border-rose-200 bg-rose-50 text-rose-500"
              : "border-transparent text-slate-400 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-600",
          )}
        >
          <Heart size={18} className={favorite ? "fill-current" : undefined} aria-hidden />
        </button>
      </div>

      <div className="relative z-10 flex flex-col justify-between gap-3 md:flex-row md:items-end md:gap-5">
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-xl font-extrabold tracking-tight text-slate-900 sm:text-[22px] md:truncate">
            {proposal.title}
          </h2>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <CalendarDays size={12} className="shrink-0 text-slate-400" aria-hidden />
            <span className="truncate">
              {proposal.venue} · {proposal.dates}
            </span>
          </p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
            <p className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <Users size={12} className="text-slate-400" aria-hidden />
              Owner: <strong className="font-semibold text-slate-800">{meta.owner}</strong>
            </p>
            <p className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
              <Clock size={12} className="text-slate-400" aria-hidden />
              Expiry: <strong className="font-semibold text-slate-800">{meta.expiry}</strong>
              <span className="rounded-full border border-emerald-100 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                {meta.expiryLabel}
              </span>
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-end sm:justify-end md:w-auto md:shrink-0">
          <div className="flex h-12 w-full items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-2 sm:h-auto sm:w-[74px] sm:block sm:text-center">
            <div className="text-3xl font-extrabold leading-none text-slate-800">
              {viewCount ?? meta.views}
            </div>
            <div className="flex items-center justify-center gap-1 text-[9px] font-bold uppercase tracking-widest text-slate-600 sm:mt-1">
              <TrendingUp size={9} className="text-emerald-500" aria-hidden />
              views
            </div>
          </div>

          <div
            role="group"
            aria-label={`Actions for ${proposal.title}`}
            data-demo-anchor={proposal.id === "northstar" ? "proposal-actions-northstar" : undefined}
            data-testid={proposal.id === "northstar" ? "proposal-action-overview" : undefined}
            className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:justify-end"
          >
            <ProposalAction
              icon={<Copy size={15} />}
              label="Copy"
              demoAnchor={isNorthstar ? "proposal-action-copy-northstar" : undefined}
              testId={isNorthstar ? "proposal-action-copy-northstar" : undefined}
            />
            <ProposalAction
              icon={<Eye size={15} />}
              label="View"
              demoAnchor={isNorthstar ? "proposal-action-view-northstar" : undefined}
              testId={isNorthstar ? "proposal-action-view-northstar" : undefined}
            />
            <ProposalAction
              icon={<Edit3 size={15} />}
              label="Edit"
              demoAnchor={isNorthstar ? "proposal-action-edit-northstar" : undefined}
              testId={isNorthstar ? "proposal-action-edit-northstar" : undefined}
            />
            <ProposalAction
              icon={<CopyPlus size={15} />}
              label="Duplicate"
              demoAnchor={isNorthstar ? "proposal-action-duplicate-northstar" : undefined}
              testId={isNorthstar ? "proposal-action-duplicate-northstar" : undefined}
            />
            <ProposalAction
              icon={<Trash2 size={15} />}
              label="Delete"
              demoAnchor={isNorthstar ? "proposal-action-delete-northstar" : undefined}
              testId={isNorthstar ? "proposal-action-delete-northstar" : undefined}
            />
            <ProposalAction
              icon={<Share2 size={15} />}
              label="Share"
              emphasis
              onClick={shareEnabled ? onShare : undefined}
              demoAnchor={
                shareEnabled
                  ? "proposal-share-northstar"
                  : isNorthstar
                    ? "proposal-action-share-northstar"
                    : undefined
              }
              testId={
                shareEnabled
                  ? "share-northstar-proposal"
                  : isNorthstar
                    ? "proposal-action-share-northstar"
                    : undefined
              }
              accessibleLabel={`Share ${proposal.title}`}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

export default function DashboardScene() {
  const { phase, step } = useDemo();
  const dashboardStateKey = phase === "touring" && step.id === "share"
    ? "guided-share"
    : "standard";

  return <DashboardSceneContent key={dashboardStateKey} />;
}

function DashboardSceneContent() {
  const { phase, step, scene, dispatchScene, completeInteraction, goToStep } = useDemo();
  const guidedShare = phase === "touring" && step.id === "share";
  const guidedProposalOverview =
    phase === "touring" && proposalActionOverviewStepIds.has(step.id);
  const guidedNewProposal = phase === "touring" && step.id === "new-proposal";
  const guidedListLocked = guidedShare || guidedProposalOverview || guidedNewProposal;
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<ProposalFilter>("all");
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(
    () => new Set(["meridian"]),
  );

  const visibleSearch = guidedListLocked ? "" : search;
  const visibleFilter = guidedListLocked ? "all" : activeFilter;
  const visibleFiltersOpen = guidedListLocked || filtersOpen;

  const proposals = dashboardProposals.map((proposal) =>
    proposal.id === "northstar" && scene.published
      ? { ...proposal, status: "Published" as const, updated: "Published just now" }
      : proposal,
  );

  const matchingProposals = proposals.filter((proposal) => {
    const normalizedSearch = visibleSearch.trim().toLowerCase();
    const matchesSearch =
      normalizedSearch.length === 0 ||
      `${proposal.title} ${proposal.venue} ${proposal.id}`
        .toLowerCase()
        .includes(normalizedSearch);
    const matchesFilter =
      visibleFilter === "all" ||
      (visibleFilter === "draft" && proposal.status === "Draft") ||
      (visibleFilter === "live" && proposal.status === "Published") ||
      (visibleFilter === "favorite" && favoriteIds.has(proposal.id));

    return matchesSearch && matchesFilter;
  });

  const countForFilter = (filter: ProposalFilter) => {
    if (filter === "all") return proposals.length;
    if (filter === "draft") {
      return proposals.filter((proposal) => proposal.status === "Draft").length;
    }
    if (filter === "live") {
      return proposals.filter((proposal) => proposal.status === "Published").length;
    }
    if (filter === "favorite") return favoriteIds.size;
    return 0;
  };

  const shareNorthstar = () => {
    dispatchScene({ type: "open-share-campaign" });
    if (phase === "explore") goToStep(15);
    else completeInteraction("share.open-campaign");
  };

  return (
    <ProductShell
      activeNavId="proposals"
      title="Proposals"
      subtitle={greetingFor("Jordan")}
      headerMode="page"
      headerAside={
        <NewProposalButton
          onClick={() => {
            if (phase === "explore") goToStep(9);
            else completeInteraction("dashboard.create-proposal");
          }}
        />
      }
    >
      <section aria-label="Proposal search and filters" className="space-y-5 py-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
          <label className="group relative flex-1">
            <span className="sr-only">Search proposals</span>
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-brand"
              aria-hidden
            />
            <input
              type="search"
              value={visibleSearch}
              disabled={guidedListLocked}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search proposals by name, client, or ID..."
              title={guidedListLocked ? "Search is paused during this tutorial step" : undefined}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-5 text-[13px] font-medium text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
            />
          </label>
          <button
            type="button"
            aria-controls="proposal-status-filters"
            aria-expanded={visibleFiltersOpen}
            disabled={guidedListLocked}
            onClick={() => setFiltersOpen((open) => !open)}
            title={guidedListLocked ? "Filters are fixed to All during this tutorial step" : undefined}
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-[13px] font-bold text-slate-600 shadow-sm transition-colors enabled:hover:border-brand/30 enabled:hover:bg-slate-50 enabled:hover:text-brand-deep disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
          >
            <SlidersHorizontal size={16} aria-hidden />
            Filters
          </button>
        </div>

        <div
          id="proposal-status-filters"
          role="group"
          aria-label="Filter proposals by status"
          className={cn(
            "demo-scrollbar -mb-2 items-center gap-2 overflow-x-auto pb-2",
            visibleFiltersOpen ? "flex" : "hidden",
          )}
        >
          {filterTabs.map((tab) => {
            const selected = visibleFilter === tab.key;

            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={selected}
                disabled={guidedListLocked}
                onClick={() => setActiveFilter(tab.key)}
                className={cn(
                  "flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg border px-4 text-[11px] font-extrabold tracking-widest transition-colors disabled:cursor-not-allowed",
                  selected
                    ? filterActiveClasses[tab.key]
                    : "border-slate-200 bg-white text-slate-600 enabled:hover:bg-slate-50 enabled:hover:text-slate-800",
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    "rounded-md px-1.5 py-0.5 text-[10px]",
                    selected ? "bg-white/20 text-white" : "bg-slate-100 text-slate-700",
                  )}
                >
                  {countForFilter(tab.key)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="proposal-list-title" className="mt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 id="proposal-list-title" className="text-sm font-extrabold text-slate-800">
            Your proposals
          </h2>
          <p className="text-xs font-semibold text-slate-600">
            Showing {matchingProposals.length} of {proposals.length}
          </p>
        </div>

        {matchingProposals.length > 0 ? (
          <div className="space-y-4">
            {matchingProposals.map((proposal) => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                favorite={favoriteIds.has(proposal.id)}
                shareEnabled={
                  proposal.id === "northstar" &&
                  scene.published &&
                  (step.id === "share" || phase === "explore")
                }
                onShare={shareNorthstar}
                viewCount={proposal.id === "northstar" && scene.published ? 0 : undefined}
                onToggleFavorite={() =>
                  setFavoriteIds((current) => {
                    const next = new Set(current);
                    if (next.has(proposal.id)) next.delete(proposal.id);
                    else next.add(proposal.id);
                    return next;
                  })
                }
              />
            ))}
          </div>
        ) : (
          <div className="grid min-h-56 place-items-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div>
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-tint text-brand-deep">
                <FileText size={24} aria-hidden />
              </span>
              <h3 className="mt-4 text-lg font-extrabold text-slate-900">
                No proposals found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try another search or choose a different status.
              </p>
            </div>
          </div>
        )}
      </section>
    </ProductShell>
  );
}
