# RFPilot interactive demo

A self-contained, click-through product demo for RFPilot. A prospect can follow
an eighteen-step tour of a realistic RFPilot workspace — turning an event brief
into cited requirements, resolving a gap, publishing under human control,
reviewing and sending a simulated vendor invitation campaign, and comparing
responses against the evidence behind each verdict.

It runs with **no authentication, no required environment variables, no database, no API
calls, and no AI calls**. Every scene is rendered from local typed fixtures, so
the same click always produces the same result.

> All organizations, people, venues, contact details, prices, and documents in
> this demo are fictional and exist only to demonstrate the product. No
> production API, customer data, or live AI service is used.

---

## Install and run

```bash
npm install
npm run dev
```

The dev server listens on <http://localhost:3210>.

| Script | What it does |
|---|---|
| `npm run dev` | Next.js dev server on port 3210 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build on port 3210 |
| `npm run lint` | ESLint |
| `npm run type-check` | `tsc --noEmit` |
| `npm test` | Jest unit and component tests |
| `npm run test:e2e` | Playwright (builds, starts the server, runs desktop + mobile projects) |
| `npm run ci` | lint → type-check → test → build → e2e |

Playwright needs its browser once: `npx playwright install chromium`.

## Routes

| Route | Purpose |
|---|---|
| `/` | Demo centre: a short landing page whose job is to get a prospect into the tour |
| `/demo/northstar` | The full guided demo, with a browser-style frame and player controls |
| `/embed/northstar` | The same demo with minimal outer chrome, for embedding |

Both demo routes accept a `?step=` query parameter:

- `?step=1` … `?step=18` — open at that step
- `?step=welcome` — the welcome card (the default)
- `?step=finish` — the finish screen

Anything else — `?step=0`, `?step=99`, `?step=abc` — falls back safely to the
welcome card. Unrelated parameters such as `utm_source` are preserved as the
step changes, so shared links keep their campaign tags.

## Deploying to Vercel

Import the directory as a Next.js project and deploy. The demo itself needs no
environment variables or external services. To collect real waitlist signups,
configure the webhook described below. The default `npm run build` output works
as-is.

Note that `app/layout.tsx` sets `robots: { index: false, follow: false }`. Remove
that if the demo should be indexed.

---

## What to edit

| To change… | Edit |
|---|---|
| Story copy — step titles, callout text, action hints, welcome and finish screens | [`data/tours.ts`](data/tours.ts) |
| Fixture data — the event, sources, requirements, citations, questions, readiness counts, vendors, comparison verdicts, recommendation | [`data/northstar.ts`](data/northstar.ts) |
| The waitlist form and submission behavior | [`components/ui/WaitlistForm.tsx`](components/ui/WaitlistForm.tsx) and [`app/api/waitlist/route.ts`](app/api/waitlist/route.ts) |
| Landing page copy | [`app/page.tsx`](app/page.tsx) |
| Brand tokens, fonts, spotlight styling | [`app/globals.css`](app/globals.css) |
| How a screen looks | the matching file in [`components/scenes/`](components/scenes/) |
| Player mechanics — spotlight, callout placement, controls | [`components/demo-player/`](components/demo-player/) |

### Connecting the waitlist

The landing page and tour finish card both submit an email address to
`/api/waitlist`. Set the server-side webhook URL to forward real signups to your
CRM, email platform, automation, or database endpoint:

```bash
WAITLIST_WEBHOOK_URL="https://your-service.example/waitlist"
WAITLIST_WEBHOOK_SECRET="optional-bearer-token"
```

The webhook receives JSON containing `email`, `source`, and `submittedAt`. The
secret, when supplied, is sent as a Bearer authorization header. Local
development returns a deterministic demo success when no webhook is configured;
a production deployment returns an error instead of pretending the signup was
stored, so configure `WAITLIST_WEBHOOK_URL` before launch.

### Changing story copy

Each step in `data/tours.ts` owns its own copy:

```ts
{
  id: "requirements",
  number: 10,
  scene: "requirements",
  eyebrow: "Step 10 · Provide Information",
  title: "Continue from chat or add optional evidence",
  body: (state) =>
    state.sourcesAdded
      ? "The optional sources are ready for cited extraction."
      : "Continue from the conversation or add sample files.",
  actionHint: (state) =>
    state.sourcesAdded
      ? "Click Extract requirements"
      : "Choose a conversation-only or evidence-backed path",
  requiredInteraction: "requirements.continue",
  anchor: (state) =>
    state.sourcesAdded
      ? "assistant-extract-requirements"
      : "assistant-continue-from-chat",
  advance: "auto",
}
```

`body` and `actionHint` may be a plain string or a function of the scene state,
which is how a step re-words itself mid-way (for example step 10 switches from
the path choice to "Click Extract requirements" once files are ready).

`advance: "auto"` moves to the next step shortly after the required interaction.
`advance: "manual"` unlocks Next instead, so the viewer can read whatever the
interaction opened before continuing. **The generic Next button is disabled
until the step's `requiredInteraction` has been performed** — it can never be
used to skip past the point of an interactive step. Set `requiredInteraction`
to `null` for a deliberate informational pause whose Next control starts enabled.

---

## Embedding

```html
<iframe
  src="https://your-demo-domain.example/embed/northstar"
  title="RFPilot interactive demo"
  width="100%"
  height="760"
  style="border: 0; border-radius: 16px"
  allowfullscreen
></iframe>
```

Deep-link the frame with the same query parameter, e.g.
`/embed/northstar?step=17` to open on the vendor comparison.

The embed route sends `Content-Security-Policy: frame-ancestors *` (see
`next.config.ts`). Narrow that to your marketing domains once they are known.

### `postMessage` event schema

The embedded demo posts a message to the host page on every meaningful moment.
Nothing is sent over the network — this is a `window.parent.postMessage` call
with a `"*"` target origin.

```ts
{
  source: "rfpilot-interactive-demo",  // always this literal; filter on it
  version: 1,
  timestamp: 1755672000000,            // Date.now() at emit time
  event: { /* see below */ }
}
```

Every `event` carries `name`, `tourId` (`"northstar"`), and `totalSteps` (`18`).

| `event.name` | Additional fields | Fired when |
|---|---|---|
| `demo_started` | — | The viewer clicks **Start tour** |
| `demo_step_viewed` | `stepNumber`, `stepId`, `stepTitle` | A step becomes current |
| `demo_step_interaction` | `stepNumber`, `stepId`, `interactionId` | The step's required interaction is completed |
| `demo_explore_mode_entered` | `stepNumber`, `stepId` | The viewer leaves the guided overlay |
| `demo_tour_resumed` | `stepNumber`, `stepId` | The viewer returns to the guided tour |
| `demo_restarted` | — | **Restart** is clicked (followed by `demo_started`) |
| `demo_completed` | — | The finish screen is reached |
| `demo_cta_clicked` | `ctaId`, `href` | A finish-screen CTA completes (`ctaId`: `join_waitlist`, `explore_product_demo`) |

Host-page listener:

```js
window.addEventListener("message", (event) => {
  const message = event.data;
  if (!message || message.source !== "rfpilot-interactive-demo") return;
  // Optionally verify event.origin against your demo domain.
  console.log(message.event.name, message.event);
});
```

### Local analytics adapter

`lib/demo-events.ts` also exposes an adapter registry for first-party
analytics. A development console adapter is registered by default; wiring a real
provider is one call and touches no component:

```ts
import { registerDemoAnalyticsAdapter } from "@/lib/demo-events";

registerDemoAnalyticsAdapter(({ event }) => {
  analytics.track(event.name, event);
});
```

Adapters are isolated: one that throws cannot break the demo.

---

## Adding another tour

1. Add fixtures for the new story in `data/<tour>.ts`.
2. Add any new scene components to `components/scenes/` and register them in
   `components/scenes/SceneRouter.tsx`, adding the scene's id to `SceneId` in
   `data/tours.ts`.
3. Give each interactive control a `data-demo-anchor="<anchor-id>"` attribute
   and call `completeInteraction("<interaction-id>")` from its handler.
4. Define the tour in `data/tours.ts` and push it into the `tours` array.
5. Add `app/demo/<tour>/page.tsx` and `app/embed/<tour>/page.tsx`, each
   rendering `<DemoExperience tourId="<tour>" />` inside a `<Suspense>`
   boundary (the embed variant also passes `embedded`).
6. Extend `lib/scene-state.ts` with any new scene flags, and teach
   `sceneStateForStep` what state each step assumes so deep links stay coherent.

The player, spotlight, callout placement, URL handling, controls, and event
emission are all tour-agnostic — nothing there needs to change.

---

## Project structure

```text
app/
  page.tsx                 landing / demo centre
  demo/northstar/page.tsx  guided demo
  embed/northstar/page.tsx embeddable demo
  globals.css              brand tokens, fonts, spotlight styling
components/
  demo-player/             provider, player, spotlight + callout, controls, cards
  product-shell/           simulated RFPilot chrome (left rail + workspace header)
  scenes/                  one component per demo screen
  ui/                      buttons, status chips, drawer, modal, logo
data/
  northstar.ts             all fixture content for the Northstar story
  tours.ts                 tour and step definitions
lib/
  config.ts                shared labels and default tour route
  demo-events.ts           typed events, adapters, postMessage envelope
  scene-state.ts           deterministic scene reducer and deep-link state
  step-url.ts              ?step= parsing and serialisation
tests/                     Jest unit and component tests
e2e/                       Playwright specs (desktop + mobile projects)
```

## Accessibility

- Every interaction works from the keyboard; `ArrowLeft`/`ArrowRight` move
  between steps (inert while typing or while a dialog is open), and `Escape`
  closes drawers and modals.
- Drawers and modals trap focus, carry accessible names, and return focus to the
  control that opened them.
- Status is never conveyed by colour alone — each state pairs a colour with an
  icon and a word.
- `prefers-reduced-motion` is honoured in both CSS and the motion components.
- `@axe-core/playwright` scans the landing page, the welcome screen, a mid-tour
  step, and an open evidence drawer as part of `npm run test:e2e`.

## Assets

`public/brand/` and `public/fonts/` hold copies of the RFPilot logomark and the
Proxima Nova files taken from the dashboard repository, so this project never
reaches outside itself at runtime. Proxima Nova is a commercial typeface: confirm
the licence covers this property before deploying publicly. To fall back, delete
the `@font-face` blocks in `app/globals.css` — the `--font-sans` stack already
degrades to Avenir Next and the system UI font.
