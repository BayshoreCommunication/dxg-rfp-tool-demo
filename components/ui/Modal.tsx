"use client";

import { useFocusTrap } from "@/lib/use-focus-trap";
import { useId, useRef, type ReactNode } from "react";

/** Confirmation dialog, scoped to the simulated product stage. */
export default function Modal({
  open,
  title,
  onClose,
  children,
  footer,
  testId,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
  testId?: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const bodyId = useId();
  useFocusTrap(panelRef, open, onClose);

  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-40 grid place-items-center bg-navy/45 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        tabIndex={-1}
        data-testid={testId}
        className="demo-scrollbar max-h-full w-full max-w-lg overflow-y-auto rounded-3xl border border-gray-border bg-white p-6 shadow-2xl outline-none"
      >
        <h3 id={titleId} className="text-xl font-extrabold text-navy">
          {title}
        </h3>
        <div id={bodyId} className="mt-3 space-y-3 text-sm leading-6 text-gray">
          {children}
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div>
      </div>
    </div>
  );
}
