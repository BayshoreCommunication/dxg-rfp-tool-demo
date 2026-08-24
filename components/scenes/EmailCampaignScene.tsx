"use client";

import {
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
  Mail,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useId, useRef, type FormEvent } from "react";

import { useDemo } from "@/components/demo-player/DemoStore";
import ProductShell from "@/components/product-shell/ProductShell";
import { greetingFor } from "@/data/demo-clock";
import { northstarEvent } from "@/data/northstar";
import {
  campaignRecipientsAreValid,
  parseCampaignRecipients,
} from "@/lib/scene-state";

export default function EmailCampaignScene() {
  const {
    scene,
    phase,
    dispatchScene,
    completeInteraction,
    goToStep,
  } = useDemo();
  const recipientsRef = useRef<HTMLInputElement>(null);
  const recipientHelpId = useId();
  const recipientErrorId = useId();
  const sendHelpId = useId();

  const recipients = parseCampaignRecipients(scene.campaignRecipients);
  const recipientsValid = campaignRecipientsAreValid(scene.campaignRecipients);
  const showRecipientError =
    scene.campaignRecipients.trim().length > 0 && !recipientsValid;
  const sending = scene.campaignStatus === "sending";
  const sent = scene.campaignStatus === "sent";
  const locked = sending || sent;
  const copyComplete =
    scene.campaignSubject.trim().length > 0 &&
    scene.campaignMessage.trim().length > 0;
  const canSend =
    recipientsValid &&
    scene.campaignPersonalized &&
    scene.campaignReviewed &&
    copyComplete &&
    scene.campaignStatus === "draft";

  const generatePersonalizedDraft = () => {
    if (!recipientsValid || locked) return;
    dispatchScene({ type: "generate-personalized-campaign" });
  };

  const sendCampaign = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSend) return;
    dispatchScene({ type: "request-campaign-send" });
  };

  const viewResponses = () => {
    if (phase === "explore") goToStep(9);
    else completeInteraction("campaign.view-responses");
  };

  return (
    <ProductShell
      activeNavId="email"
      title="Email Templates & Reminders"
      subtitle={greetingFor("Jordan")}
      headerMode="page"
      headerAside={
        <button
          type="button"
          onClick={() => recipientsRef.current?.focus()}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-light to-brand-deep px-5 text-sm font-extrabold uppercase tracking-[0.12em] text-white shadow-sm transition-opacity hover:opacity-90"
        >
          <Plus size={17} strokeWidth={2.5} aria-hidden />
          Email Send
        </button>
      }
    >
      <form
        onSubmit={sendCampaign}
        aria-labelledby="campaign-compose-heading"
        className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-700">
          <Mail size={17} className="text-brand" aria-hidden />
          <h2 id="campaign-compose-heading">Compose &amp; send</h2>
        </div>

        <div className="mt-5 grid min-w-0 gap-4 lg:grid-cols-2">
          <div className="min-w-0">
            <label
              htmlFor="campaign-proposal"
              className="text-xs font-semibold text-slate-600"
            >
              Select Proposal
            </label>
            <select
              id="campaign-proposal"
              data-testid="email-proposal-select"
              defaultValue="northstar"
              disabled={locked}
              className="mt-1.5 h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:bg-slate-50"
            >
              <option value="northstar">{northstarEvent.title}</option>
            </select>

            <div className="mt-2.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs leading-5 text-slate-600">
              <p>
                Proposal:{" "}
                <button
                  type="button"
                  disabled={phase !== "explore"}
                  onClick={() => {
                    if (phase === "explore") goToStep(6);
                  }}
                  title={
                    phase === "explore"
                      ? "Open the published proposal"
                      : "Proposal navigation unlocks in Explore mode"
                  }
                  className="font-semibold text-brand-deep underline underline-offset-2 enabled:hover:text-[#005580] disabled:cursor-not-allowed disabled:no-underline"
                >
                  Open proposal
                </button>
              </p>
              <p>A secure, recipient-specific access link is added when the campaign is sent.</p>
            </div>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="campaign-recipients"
              className="text-xs font-semibold text-slate-600"
            >
              Recipients{" "}
              <span className="font-normal text-slate-400">
                (Separate multiple addresses with commas)
              </span>
            </label>
            <input
              ref={recipientsRef}
              id="campaign-recipients"
              data-demo-anchor="campaign-recipients"
              data-testid="email-recipients"
              type="text"
              inputMode="email"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={scene.campaignRecipients}
              disabled={locked}
              aria-invalid={showRecipientError || undefined}
              aria-describedby={
                showRecipientError
                  ? `${recipientHelpId} ${recipientErrorId}`
                  : recipientHelpId
              }
              onChange={(event) => {
                dispatchScene({
                  type: "set-campaign-recipients",
                  value: event.target.value,
                });
              }}
              placeholder="bids@signalhouse.example, proposals@harborlight.example"
              className="mt-1.5 h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:bg-slate-50"
            />
            <p id={recipientHelpId} className="mt-2 text-xs leading-5 text-slate-500">
              Use sample addresses ending in <span className="font-semibold">example.com</span>{" "}
              or <span className="font-semibold">.example</span>. No real email is sent.
            </p>
            {showRecipientError ? (
              <p
                id={recipientErrorId}
                role="alert"
                className="mt-1 text-xs font-semibold text-rose-700"
              >
                Enter one or more valid fictional sample email addresses.
              </p>
            ) : recipientsValid ? (
              <p role="status" className="mt-1 text-xs font-semibold text-emerald-700">
                {recipients.length} sample {recipients.length === 1 ? "recipient" : "recipients"} ready.
              </p>
            ) : null}
          </div>
        </div>

        <section
          aria-labelledby="personalized-invitation-heading"
          className="mt-5 flex min-w-0 flex-col gap-4 rounded-2xl border border-violet-200 bg-violet-50/70 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 items-start gap-2.5">
            <Sparkles size={18} className="mt-0.5 shrink-0 text-violet-700" aria-hidden />
            <div className="min-w-0">
              <h3
                id="personalized-invitation-heading"
                className="text-sm font-semibold text-violet-900"
              >
                Personalized invitation
              </h3>
              <p className="mt-1 text-xs leading-5 text-violet-700">
                Draft event-specific subject and message copy, then keep you in control of the final send.
              </p>
              {scene.campaignPersonalized ? (
                <p role="status" className="mt-1.5 text-xs font-semibold text-violet-800">
                  Personalized draft generated. Review the invitation before sending.
                </p>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            data-demo-anchor="campaign-generate-draft"
            data-testid="generate-personalized-draft"
            onClick={generatePersonalizedDraft}
            disabled={!recipientsValid || scene.campaignPersonalized || locked}
            className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-violet-800 disabled:cursor-not-allowed disabled:bg-violet-200 disabled:text-violet-700 sm:w-auto"
          >
            {scene.campaignPersonalized ? (
              <CheckCircle2 size={15} aria-hidden />
            ) : (
              <Sparkles size={15} aria-hidden />
            )}
            {scene.campaignPersonalized
              ? "Personalized draft ready"
              : "Generate personalized draft"}
          </button>
        </section>

        <div className="mt-5 min-w-0">
          <label htmlFor="campaign-subject" className="text-xs font-semibold text-slate-600">
            Subject
          </label>
          <input
            id="campaign-subject"
            data-demo-anchor="campaign-subject"
            data-testid="email-subject"
            type="text"
            required
            value={scene.campaignSubject}
            disabled={locked}
            onChange={(event) =>
              dispatchScene({ type: "set-campaign-subject", value: event.target.value })
            }
            className="mt-1.5 h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:bg-slate-50"
          />
        </div>

        <div className="mt-5 min-w-0">
          <label htmlFor="campaign-message" className="text-xs font-semibold text-slate-600">
            Message
          </label>
          <textarea
            id="campaign-message"
            data-demo-anchor="campaign-message"
            data-testid="email-message"
            required
            rows={7}
            value={scene.campaignMessage}
            disabled={locked}
            onChange={(event) =>
              dispatchScene({ type: "set-campaign-message", value: event.target.value })
            }
            className="demo-scrollbar mt-1.5 min-h-40 w-full min-w-0 resize-y rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm leading-6 text-slate-700 outline-none focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:resize-none disabled:bg-slate-50"
          />
        </div>

        <div className="mt-5 flex min-w-0 flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between">
          <label
            data-demo-anchor="campaign-review-confirmation"
            className="flex min-h-11 min-w-0 cursor-pointer items-center gap-2.5 rounded-lg px-1 text-sm text-slate-600 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60"
          >
            <input
              data-testid="email-review-confirmation"
              type="checkbox"
              checked={scene.campaignReviewed}
              disabled={
                !recipientsValid ||
                !scene.campaignPersonalized ||
                !copyComplete ||
                locked
              }
              onChange={(event) =>
                dispatchScene({
                  type: "set-campaign-reviewed",
                  reviewed: event.target.checked,
                })
              }
              className="h-5 w-5 shrink-0 accent-[#0069a0]"
            />
            <ShieldCheck size={16} className="shrink-0 text-brand" aria-hidden />
            <span>I reviewed the recipients and invitation text.</span>
          </label>

          <button
            type="submit"
            data-demo-anchor="campaign-send"
            data-testid="send-campaign"
            disabled={!canSend}
            aria-busy={sending || undefined}
            aria-describedby={!canSend && !sent && !sending ? sendHelpId : undefined}
            className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-deep px-4 text-xs font-extrabold uppercase tracking-wide text-white shadow-sm transition-colors hover:bg-[#005580] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 sm:w-auto"
          >
            {sending ? (
              <LoaderCircle size={15} className="animate-spin" aria-hidden />
            ) : sent ? (
              <CheckCircle2 size={15} aria-hidden />
            ) : (
              <Send size={15} aria-hidden />
            )}
            {sending ? "Sending…" : sent ? "Campaign sent" : "Send Campaign"}
          </button>
        </div>
        {!canSend && !sent && !sending ? (
          <p id={sendHelpId} className="mt-2 text-xs text-slate-500">
            Add sample recipients, generate the personalized draft, and confirm your review to send.
          </p>
        ) : null}

        {sent ? (
          <div className="mt-5 flex min-w-0 flex-col gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="status"
              aria-live="polite"
              data-testid="campaign-sent-status"
              className="flex min-w-0 items-start gap-3"
            >
              <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-700" aria-hidden />
              <div className="min-w-0">
                <p className="font-bold text-emerald-900">Campaign sent</p>
                <p className="mt-1 text-sm leading-5 text-emerald-800">
                  {recipients.length} simulated vendor {recipients.length === 1 ? "invitation" : "invitations"} sent with secure, recipient-specific proposal links.
                </p>
              </div>
            </div>
            <button
              type="button"
              data-demo-anchor="campaign-view-responses"
              data-testid="campaign-view-responses"
              onClick={viewResponses}
              className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-deep px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#005580] sm:w-auto"
            >
              View vendor responses
              <ArrowRight size={15} aria-hidden />
            </button>
          </div>
        ) : null}
      </form>
    </ProductShell>
  );
}
