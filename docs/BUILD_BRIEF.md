# Varric Ads — Build Brief (read fully before writing code)

## The business (researched from @varric.ads)
- **Varric Ads**: paid-ads agency (Meta: Facebook + Instagram; now also TikTok Ads). Serves **Bolivia 🇧🇴 and Paraguay 🇵🇾** since **2021**.
- Proof: **"Más de US$600K generados para clientes"** (IG bio). Real Ads Manager screenshots show cost per WhatsApp conversation in Bs.
- Niches seen in their content: real estate / lots ("+20 lotes vendidos con Meta Ads"), architects, local service businesses.
- Signature mechanism: **Regla 1‑3** — "por cada dólar que invertís, tenés que recuperar 3". It's the *minimum* before scaling; good campaigns do 1:5–1:10. Most campaigns fail not for lack of budget but because they **scale too early**. Varric analyses the whole acquisition system (ads + strategy + how the business answers leads), not only the ads.
- Their existing hook: "Comentá X para una auditoría gratuita" → we productise that as the calculator + Auditoría 1‑3.
- Language: **Spanish with voseo** ("invertís", "tenés", "descubrí", "calculá"). 5th‑grade readability. Short sentences.
  BANNED: "potenciá", "llevá tu negocio al siguiente nivel", "soluciones integrales", "sinergia", "elevate/unlock", lorem ipsum, emoji spam.
- Never invent client names, logos, testimonials or numbers. Use only: US$600K+, since 2021, BO+PY, Regla 1‑3, "+20 lotes vendidos con Meta Ads", ROAS 1:5–1:10 possible. If a slot needs a testimonial, design it so it is clearly a placeholder driven by an array in the component, with a `// TODO(owner)` comment, and render nothing when the array is empty.

## Stack (already installed — DO NOT `npm install` anything; if you truly need a package, stop and report it)
Vite 8 + React 19 + TypeScript (strict) + Tailwind v4 (tokens in `src/styles/global.css`), GSAP 3 + ScrollTrigger, Lenis, Three.js. Deployed as a Cloudflare Worker with static assets (`wrangler.jsonc`), D1 (`env.DB`), Workers AI (`env.AI`).

## Design system (non‑negotiable)
- Direction: **cinematic dark luxury** — Rox (black + gold, editorial serif accent, pill CTAs) × Lusion/Oryzo (3D, particles, bold uppercase display).
- Use the token classes: `bg-ink`, `bg-ink-2`, `bg-ink-3`, `border-line`, `text-bone`, `text-mute`, `text-dim`, `text-gold`, `text-gold-hi`, `text-loss`, `text-win`, `font-display`, `font-serif`, `font-mono`. **No raw hex values in components** (Three.js shader colors may use the same hex values as the tokens).
- Component classes: `.section`, `.container-x`, `.eyebrow`, `.display`, `.h2` (wrap accent word in `<em>` → gold serif italic), `.lead`, `.btn .btn-gold`, `.btn .btn-ghost`, `.card`, `.hairline`, `.grain`, `.field`.
- Headlines in config use `*word*` for the accent → render as `<em>`.
- Eyebrows look like `— 02 / LA REGLA 1‑3`.
- Generous whitespace. Asymmetric editorial layouts. Big numbers in `font-mono`. Gold is an accent, not a fill — max ~10% of any screen.
- Mobile first. Test at 375px and 1440px. Touch targets ≥ 44px. No horizontal overflow.

## Motion rules
- Import from `src/lib/motion.ts` only (`gsap`, `ScrollTrigger`, `prefersReducedMotion`, `scrollToTarget`). Never create another Lenis instance.
- Use `useGsap(ref, fn, deps)` from `src/lib/useIsomorphicGsap.ts` so animations are scoped and reverted on unmount.
- Simple fade‑ups: add `data-reveal` (optional `data-reveal-delay="0.1"`). Use bespoke GSAP for signature moments (split‑line headline reveals, pinned scrubs, counters, magnetic buttons, clip‑path wipes).
- Respect `prefersReducedMotion()` — content must be fully visible and usable without animation.
- Three.js: lazy‑load (`await import("three")`) inside an effect, cap DPR at 1.75, pause rendering when off‑screen (IntersectionObserver) or tab hidden, dispose geometry/material/renderer on unmount, provide a static CSS fallback if WebGL is unavailable.
- Performance budget: 60fps on a mid laptop, no layout thrash, animate only transform/opacity/clip‑path.

## Shared contracts (do not change shapes)
- `src/features/lead-funnel/funnel.config.ts` — ALL funnel copy, headline variants, CTA strings (3‑part formula), thresholds, `computeResult`, `isQualified`, `fmtUSD`, `brand`, `BOOKING_URL`, `WHATSAPP_NUMBER`, `capacity`. Read it. Reuse its strings; don't duplicate copy.
- `src/features/lead-funnel/types.ts` — LeadPayload, CaptureResponse, Akira request/stream/actions.
- `src/lib/events.ts` — `emit(EVT.openAudit)` scrolls to/opens the calculator; `emit(EVT.openAkira, { prompt? })` opens Akira; `emit(EVT.bookCall)`.
- `src/lib/analytics.ts` — `track("calculator_started" | "calculator_completed" | "lead_captured" | "booking_clicked" | "akira_opened" | "akira_message" | "exit_intent_shown" | ...)`.
- DOM anchors: calculator section `id="auditoria"`, Akira showcase `id="akira"`, offer `id="oferta"`, proof `id="resultados"`, process `id="proceso"`, faq `id="faq"`.
- Media in `public/media/`: `logo-avatar.jpg` (wordmark), `regla-1-3.mp4/.jpg` (founder explaining the 1‑3 rule, vertical), `resultados.mp4/.jpg` (Ads Manager results scroll, vertical), `equipo.mp4/.jpg` (team, vertical), `dashboard-loop.mp4` (silent 8s results loop for ambient backgrounds). Videos: `muted playsInline loop` + `preload="none"` + poster, play on intersect.

## File ownership (edit ONLY your files; read anything)
| Agent | Owns |
|---|---|
| hero | `src/components/Nav.tsx`, `src/sections/Hero.tsx`, `src/three/**`, `src/components/Preloader.tsx`, `src/components/Cursor.tsx`, `src/components/Marquee.tsx`, `src/components/MagneticButton.tsx`, `src/components/SplitHeadline.tsx` |
| story | `src/sections/{Problem,Rule13,Proof,Offer,Process,Faq,FinalCta,Footer}.tsx`, `src/sections/parts/**` |
| funnel | `src/features/lead-funnel/**` (except `funnel.config.ts`/`types.ts`: read‑only unless a bug — then report it), `worker/routes/capture.ts`, `worker/schema.sql` |
| akira | `src/features/akira/**`, `worker/routes/akira.ts` |
The lead (me) owns: `App.tsx`, `main.tsx`, `global.css`, `src/lib/**`, configs, `worker/index.ts`, `worker/env.ts`.
If you need a change in a file you don't own, finish your work and list the exact change in your final report.
`hero` owns `MagneticButton` + `SplitHeadline`; other agents may import them once they exist, but must not block on them (fallback to `.btn` / plain markup).

## Quality bar / Definition of done
1. `npx tsc --noEmit -p tsconfig.json` and `npx tsc --noEmit -p worker/tsconfig.json` have **zero errors in your files** (errors in other agents' in‑progress files can be ignored, mention them).
2. `npx vite build` succeeds (if it fails only due to another agent's file, say so).
3. Screenshot your work with Playwright (Chromium is preinstalled: `require('playwright')`, `chromium.launch()`), at 375×812 and 1440×900, against `npx vite preview --port <unique port>` after a build (hero 4301, story 4302, funnel 4303, akira 4304). Look at the screenshots yourself and fix what looks off. Save final screenshots to `/tmp/claude-0/s/616245118998/scratchpad/shots/<agent>-*.png`.
4. Accessibility: semantic landmarks/headings, labels on every input, aria‑live for dynamic results, keyboard operable, visible focus, color contrast AA.
5. Do NOT run `git commit`/`git push` — the lead commits. Do NOT deploy.
6. Final report: files created, what each does, decisions, anything stubbed/TODO, requested changes to files you don't own.
