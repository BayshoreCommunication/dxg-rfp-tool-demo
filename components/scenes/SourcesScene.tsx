"use client";

import Image from "next/image";
import { ArrowUp, Check, Mic, Paperclip } from "lucide-react";
import { useState, type FormEvent, type KeyboardEvent } from "react";

import { useDemo } from "@/components/demo-player/DemoStore";
import ProductShell from "@/components/product-shell/ProductShell";
import { demoClock } from "@/data/demo-clock";
import { northstarEvent, prefilledPrompt } from "@/data/northstar";

export default function SourcesScene() {
  const { scene, phase, dispatchScene, completeInteraction, goToStep } = useDemo();
  const [prompt, setPrompt] = useState(prefilledPrompt);
  const sent = scene.analysisRequested;
  const firstName = northstarEvent.plannerName.split(" ")[0];

  const sendBrief = () => {
    if (!prompt.trim() || sent) return;
    dispatchScene({ type: "request-analysis" });
    if (phase === "explore") goToStep(10);
    else completeInteraction("sources.send-brief");
  };

  const submitBrief = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendBrief();
  };

  const handleComposerKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    sendBrief();
  };

  return (
    <ProductShell
      activeNavId="proposals"
      title="New proposal"
      subtitle="AI assistant"
      headerMode="workspace"
    >
      <section
        aria-label="Proposal assistant workspace"
        className="mx-auto flex min-h-[30rem] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white px-4 py-5 shadow-sm sm:min-h-[34rem] sm:p-6 lg:p-7"
      >
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-5 px-2 pb-8 text-center sm:gap-6 sm:px-6">
          <div
            aria-hidden
            className="relative h-32 w-32 shrink-0 motion-safe:animate-[demo-fade-in_500ms_ease-out] sm:h-40 sm:w-40"
          >
            <Image
              src="/ai-assistant/orb-soft-v2.png"
              alt=""
              fill
              priority
              sizes="(min-width: 640px) 160px, 128px"
              className="object-contain"
            />
          </div>

          <div>
            <h2 className="text-balance text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {demoClock.greeting}, {firstName}
            </h2>
            <p className="mt-2 text-base font-semibold text-[#087f69] sm:text-xl">
              Tell me about your event?
            </p>
          </div>
        </div>

        {/*
          Once sent, the brief belongs in the transcript, not in the input.
          Leaving it in a disabled textarea made the send look like it had
          failed.
        */}
        {sent ? (
          <div className="mx-auto mb-3 w-full max-w-2xl shrink-0">
            <p
              data-testid="sent-brief-bubble"
              className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-[#e6f6f2] px-3.5 py-2.5 text-left text-sm leading-5 text-slate-800"
            >
              {prefilledPrompt}
            </p>
          </div>
        ) : null}

        <form
          onSubmit={submitBrief}
          className="mx-auto w-full max-w-2xl shrink-0"
          aria-label="Start the Northstar proposal"
        >
          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-2 shadow-[0_8px_28px_-18px_rgba(15,23,42,0.55)] transition-[border-color,box-shadow] focus-within:border-[#00c2c9] focus-within:shadow-[0_0_0_3px_rgba(0,194,201,0.12)] sm:rounded-2xl">
            <label htmlFor="assistant-brief" className="sr-only">
              Describe your event or ask for help
            </label>
            <textarea
              id="assistant-brief"
              rows={2}
              value={sent ? "" : prompt}
              onChange={(event) => setPrompt(event.target.value)}
              onKeyDown={handleComposerKeyDown}
              disabled={sent}
              className="demo-scrollbar max-h-32 min-h-16 w-full resize-none bg-transparent px-3 py-2 text-sm leading-5 text-slate-900 outline-none placeholder:text-slate-400 disabled:cursor-default disabled:text-slate-700"
              placeholder={sent ? "" : "Describe your event or ask for help…"}
            />

            <div className="flex items-center gap-1 border-t border-slate-100 pt-2">
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-400"
                title="Attach an optional file in the next step"
                aria-hidden
              >
                <Paperclip size={17} />
              </span>
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-400"
                title="Voice input"
                aria-hidden
              >
                <Mic size={17} />
              </span>
              <span className="min-w-0 flex-1 px-1 text-left text-[11px] text-slate-500 sm:text-xs">
                Enter to send · Shift+Enter for a new line
              </span>
              <button
                type="submit"
                data-demo-anchor="assistant-send-brief"
                data-testid="assistant-send-brief"
                aria-label={sent ? "Northstar brief sent" : "Send Northstar brief"}
                disabled={!prompt.trim() || sent}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#087f69] text-white shadow-[0_5px_14px_-5px_rgba(8,127,105,0.85)] transition-[transform,background-color,opacity] hover:-translate-y-0.5 hover:bg-[#076b5a] active:translate-y-0 active:scale-95 disabled:cursor-not-allowed disabled:translate-y-0 disabled:bg-[#087f69] disabled:opacity-70"
              >
                {sent ? (
                  <Check size={18} strokeWidth={2.5} aria-hidden />
                ) : (
                  <ArrowUp size={18} strokeWidth={2.5} aria-hidden />
                )}
              </button>
            </div>
          </div>

          <p
            role="status"
            aria-live="polite"
            className="min-h-6 pt-2 text-center text-xs font-semibold text-[#087f69]"
          >
            {sent ? "Proposal workspace prepared." : ""}
          </p>
        </form>
      </section>
    </ProductShell>
  );
}
