"use client";

import { Check, LoaderCircle, Mail } from "lucide-react";
import { FormEvent, useId, useState } from "react";

type SubmitState = "idle" | "submitting" | "success" | "error";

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

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) return;

    setState("submitting");
    setMessage("");

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail, source }),
      });

      if (!response.ok) throw new Error("Waitlist request failed");

      window.localStorage.setItem("rfpilot-waitlist-email", normalizedEmail);
      setState("success");
      setMessage("You’re on the waitlist. We’ll keep you posted.");
      onJoined?.();
    } catch {
      setState("error");
      setMessage("We couldn’t add you right now. Please try again shortly.");
    }
  };

  if (state === "success") {
    return (
      <div
        role="status"
        data-testid={`${source}-waitlist-success`}
        className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-brand/30 bg-brand-muted px-4 text-sm font-extrabold text-brand-deep"
      >
        <Check size={17} strokeWidth={3} aria-hidden />
        {message}
      </div>
    );
  }

  return (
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
      {state === "error" ? (
        <p role="alert" className="mt-2 text-left text-xs font-semibold text-red-700">
          {message}
        </p>
      ) : null}
      {showPrivacy ? (
        <p className="mt-2 text-xs leading-5 text-gray-soft">
          Product updates only. No spam, and you can leave anytime.
        </p>
      ) : null}
    </form>
  );
}
