"use client";

import { AlertTriangle, Check, LoaderCircle, Mail, X } from "lucide-react";
import emailjs from "@emailjs/browser";
import { FormEvent, useId, useRef, useState } from "react";
import { useFocusTrap } from "@/lib/use-focus-trap";

type SubmitState = "idle" | "submitting" | "success" | "error";

const EMAILJS_SERVICE_ID = "service_28aeyl4";
const EMAILJS_TEMPLATE_ID = "template_7xfnpln";
const EMAILJS_PUBLIC_KEY = "JJbrXAjJx5I2RoK35";

export default function WaitlistForm({
  source,
  onJoined,
  showPrivacy = true,
}: {
  source: "landing" | "tour-finish";
  onJoined?: () => void;
  showPrivacy?: boolean;
}) {
  const inputId = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<SubmitState>("idle");
  const [message, setMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) return;

    setState("submitting");
    setMessage("");

    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          email: normalizedEmail,
          source,
          time: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
        },
        { publicKey: EMAILJS_PUBLIC_KEY },
      );

      window.localStorage.setItem("rfpilot-waitlist-email", normalizedEmail);
      setState("success");
      setMessage("You’re on the waitlist. We’ll keep you posted.");
      setModalOpen(true);
      onJoined?.();
    } catch {
      setState("error");
      setMessage("We couldn’t add you right now. Please try again shortly.");
      setModalOpen(true);
    }
  };

  return (
    <>
      <WaitlistResultModal
        open={modalOpen}
        state={state}
        message={message}
        source={source}
        onClose={() => setModalOpen(false)}
      />
      <form onSubmit={submit} className="w-full" data-testid={`${source}-waitlist-form`}>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor={inputId} className="sr-only">
            Work email
          </label>
          <div className="relative min-w-0 flex-1">
            <Mail
              size={16}
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-soft"
            />
            <input
              id={inputId}
              type="email"
              name="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              maxLength={254}
              autoComplete="email"
              inputMode="email"
              placeholder="you@company.com"
              data-testid={`${source}-waitlist-email`}
              className="h-12 w-full rounded-xl border border-gray-border bg-white pl-10 pr-4 text-base font-semibold text-navy outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10 sm:text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={state === "submitting"}
            data-testid={`${source}-waitlist-submit`}
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-deep px-5 text-sm font-extrabold text-white transition-colors hover:bg-[#005882] disabled:cursor-wait disabled:opacity-70"
          >
            {state === "submitting" ? (
              <LoaderCircle size={16} className="animate-spin" aria-hidden />
            ) : null}
            {state === "submitting" ? "Joining…" : "Join our waitlist"}
          </button>
        </div>
        {showPrivacy ? (
          <p className="mt-2 text-xs leading-5 text-gray-soft">
            Product updates only. No spam, and you can leave anytime.
          </p>
        ) : null}
      </form>
    </>
  );
}

function WaitlistResultModal({
  open,
  state,
  message,
  source,
  onClose,
}: {
  open: boolean;
  state: SubmitState;
  message: string;
  source: string;
  onClose: () => void;
}) {
  const isSuccess = state === "success";
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const bodyId = useId();
  useFocusTrap(panelRef, open, onClose);

  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-40 grid place-items-center bg-navy/50 p-4 backdrop-blur-[2px]"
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
        data-testid={`${source}-waitlist-modal`}
        className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-gray-border bg-white px-6 pb-6 pt-8 text-center shadow-2xl outline-none"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 grid size-8 place-items-center rounded-full text-gray-soft transition-colors hover:bg-gray-panel hover:text-navy"
        >
          <X size={16} aria-hidden />
        </button>

        <div
          role={isSuccess ? "status" : "alert"}
          data-testid={`${source}-waitlist-${isSuccess ? "success" : "error"}`}
          className="flex flex-col items-center"
        >
          <span
            className={
              isSuccess
                ? "grid size-14 shrink-0 place-items-center rounded-full bg-brand-muted ring-8 ring-brand-muted/40"
                : "grid size-14 shrink-0 place-items-center rounded-full bg-red-50 ring-8 ring-red-50/60"
            }
          >
            {isSuccess ? (
              <Check size={26} strokeWidth={3} className="text-brand-deep" aria-hidden />
            ) : (
              <AlertTriangle size={24} strokeWidth={2.5} className="text-red-600" aria-hidden />
            )}
          </span>

          <h3 id={titleId} className="mt-4 text-lg font-extrabold text-navy">
            {isSuccess ? "You’re on the list" : "Something went wrong"}
          </h3>
          <p id={bodyId} className="mt-1.5 text-sm leading-6 text-gray">
            {message}
          </p>

          <button
            type="button"
            onClick={onClose}
            className={
              isSuccess
                ? "mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand-deep px-6 text-sm font-extrabold text-white transition-colors hover:bg-[#005882]"
                : "mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl border border-gray-border bg-white px-6 text-sm font-extrabold text-navy transition-colors hover:bg-gray-panel"
            }
          >
            {isSuccess ? "Got it" : "Try again"}
          </button>
        </div>
      </div>
    </div>
  );
}
