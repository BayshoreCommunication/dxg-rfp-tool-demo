"use client";

import { Plus } from "lucide-react";

export default function NewProposalButton({
  onClick,
  anchor = "dashboard-create-proposal",
  testId = "create-proposal",
}: {
  onClick: () => void;
  anchor?: string;
  testId?: string;
}) {
  return (
    <button
      type="button"
      data-demo-anchor={anchor}
      data-testid={testId}
      onClick={onClick}
      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-deep px-5 text-[12px] font-extrabold uppercase tracking-[0.14em] text-white shadow-[0_10px_24px_-12px_rgba(0,105,160,0.9)] transition-colors hover:bg-[#005580]"
    >
      <Plus size={17} strokeWidth={2.5} aria-hidden />
      New Proposal
    </button>
  );
}
