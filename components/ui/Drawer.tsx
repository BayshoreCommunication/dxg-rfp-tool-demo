"use client";

import { cn } from "@/lib/cn";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { X } from "lucide-react";
import { useId, useRef, type ReactNode } from "react";

/**
 * Source/evidence drawer. Scoped to the simulated product stage rather than the
 * whole viewport, so the browser frame and player controls stay visible.
 */
export default function Drawer({
  open,
  title,
  eyebrow,
  subtitle,
  onClose,
  children,
  footer,
  testId,
}: {
  open: boolean;
  title: string;
  eyebrow?: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  testId?: string;
}) {
  const panelRef = useRef<HTMLElement>(null);
  const titleId = useId();
  useFocusTrap(panelRef, open, onClose);

  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-40 flex justify-end bg-navy/40"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        data-testid={testId}
        className={cn(
          "demo-drawer-panel flex h-full w-full max-w-xl flex-col overflow-hidden bg-white shadow-2xl outline-none",
        )}
      >
        <header className="z-10 flex shrink-0 items-start justify-between gap-4 border-b border-gray-border bg-white p-4 sm:p-5">
          <div className="min-w-0">
            {eyebrow ? (
              <p className="text-xs font-extrabold uppercase tracking-wide text-brand-deep">
                {eyebrow}
              </p>
            ) : null}
            <h3 id={titleId} className="mt-1 text-xl font-extrabold text-navy">
              {title}
            </h3>
            {subtitle ? <p className="mt-1 text-sm text-gray-soft">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-gray-border text-gray transition-colors hover:bg-gray-panel"
          >
            <X size={18} aria-hidden />
          </button>
        </header>
        <div
          role="region"
          aria-label={`${title} content`}
          tabIndex={0}
          className="demo-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 sm:p-5"
        >
          {children}
        </div>
        {footer ? (
          <div className="shrink-0 border-t border-gray-border bg-gray-panel/80 p-4 sm:p-5">
            {footer}
          </div>
        ) : null}
      </aside>
    </div>
  );
}
