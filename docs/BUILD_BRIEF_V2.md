# Varric Ads — Website v2 brief (supersedes BUILD_BRIEF.md where they conflict)

The client's verdict on v1: "nice, but a bit slopish; I want a proper website, more visuals, more animation; the home animation is nice — take it to the next level."
v1 read as AI-generated because it was **text on black** with a **formula on every section**: eyebrow label → ALL-CAPS heading with one serif-italic gold word → grey paragraph → gold pill; mono "— 01 /" labels; gold glow halos; glass cards; emoji flags; big-number-with-small-label tiles everywhere.
v2 is a **redesign of the visual world** (keep: brand truth, black + gold, wordmark, Regla 1‑3, funnel logic, Akira). Commit to it; do not split the difference.

## Read first
1. `docs/RESEARCH.md` — the ONLY source for facts, numbers, quotes, clients. Real case studies with real numbers are now the backbone of the site.
2. `src/content/cases.ts` — typed case data + `agency` facts + the 4 pillars. Import from here; never retype numbers.
3. `src/router/*` — routes, `<Link to>`, `useRouter().navigate`. Every internal href uses `<Link>`. Anchors on other pages: `<Link to="/#auditoria">`.
4. `src/styles/global.css` — v2 tokens and type classes. `src/lib/motion.ts` — gsap/ScrollTrigger/Lenis (one instance), `useGsap` from `src/lib/useIsomorphicGsap.ts`.
5. Brand components: `components/brand/VMark.tsx` (gold V monogram — `draw` prop for stroke-draw), `components/brand/Wordmark.tsx`. Media: `components/media/Video.tsx` (`AutoVideo` ambient loop, `Reel` vertical reel with "ver con sonido").
6. The skill `impeccable-design:impeccable-design` (load it with the Skill tool) — apply its craft floor and Refuse list. Where it conflicts with this brief, this brief wins.

## The visual world: "Agencia de ventas, no decoradora"
Their own line is the art direction: **serious, sales-driven, real.** Think a sports-brand campaign meets a financial results report — real people on camera, real dashboards, big confident condensed type.
- **Type (from their carousels):** headlines in **Bebas Neue** (`.display` `.h1` `.h2` `.h3`), uppercase, 1–2 key words in **gold** via `<em>`, ending with a **period** ("LOS *RESULTADOS*."). Body in Montserrat. Big numerals use `.stat` (Bebas) with a short gold `.rule` under/over them, as on their slides. `font-mono`/`.data` ONLY inside data tables and dashboard UIs.
- **Real imagery everywhere.** Every page leads with footage or photography of the team/clients/results. Prefer full-bleed video, edge-to-edge crops, overlapping frames, film-strip rows of reels, dashboard screenshots — not icon cards. A section that is only text must earn it (a pull-quote, a manifesto line).
- **Rhythm:** alternate **ink** sections with **cream** `.theme-light` editorial sections (their architecture carousel is cream). At least one cream section per page.
- **Gold is a signal, not a glow:** gold words, gold rules, the V mark, gold CTA. No colored halos, no gold gradients, no glass blur cards as decoration.
- **Layouts:** asymmetric, editorial, image-led. Vary structure section to section. Bento/feature grids of same-size icon cards are banned.

## Hard bans (v1 habits — remove on sight in files you own)
- Eyebrow/kicker labels above headings ("— 02 / LA REGLA 1‑3", "CONOCÉ A AKIRA"). Delete them; the heading carries the weight.
- Section numbers unless the sequence is the content (the 4 pillars and process steps may be numbered — that IS information; style as big Bebas numerals with a gold rule like their slides).
- Serif italic accents (Instrument Serif is gone; `<em>` in headings is now gold Bebas).
- Mono as costume for labels; emoji (incl. flags) as icons; zero-offset colored glows; glass panels as decoration; gradient text.
- The "hero metric" tile template repeated across pages. Metrics appear inside real context (a dashboard, a case, a table).
- Placeholder/invented testimonials, logos, prices, guarantees, founding years (see RESEARCH.md ⚠️).

## Motion — "next level", but authored
- Each page has **one signature moment** (named in your assignment) plus a consistent vocabulary: masked line-rise for headlines (`SplitHeadline`), clip-path wipes for media (inset reveal), scroll-scrubbed parallax on images/video, number counters only where a number is the point.
- Rich interactions are welcome: pinned horizontal galleries, scroll-scrubbed video (`currentTime` mapped to scroll on a short all-keyframe clip), image trails following the cursor, magnetic CTAs, marquee strips of reels reacting to scroll velocity, hover-to-play reels, 3D tilt on phones.
- Page transitions exist already (V-mark curtain). After a swap, `refreshReveals()` rebinds `[data-reveal]`. Your GSAP must be inside `useGsap` so it reverts on unmount.
- Respect `prefersReducedMotion()`; content fully visible without JS motion. Lazy-load Three.js, pause off-screen, dispose on unmount. 60fps; animate transform/opacity/clip-path only.
- Video: everything muted+inline+`preload="none"`, plays only on screen (use `AutoVideo`/`Reel`). Never autoplay sound.

## Media library (`public/media/`)
- `reels/<name>.mp4|.jpg` (540w vertical, with audio): `diego` (testimonial 66s), `cecilia` (testimonial 72s), `lions-resultados` (Ads Manager walkthrough), `dinat`, `groove`, `auditoria-30min` (founder explains the 30-min audit), `regla-1-3`, `fundador` (founder story), `no-decoradora` ("no somos una agencia decoradora" 19s), `bailando` ("¿te pusieron a bailar?" 22s), `56-dias` (12 new clients in 56 days), `temporada` (last 4 months of the year).
- `loops/<name>.mp4` (silent, 720w vertical, 7–8s): `cecilia`, `diego`, `oficina`, `estudio`, `ads-manager`, `fundador-terraza`.
- `wide/<name>.mp4|.jpg` (silent 1280×720 crops for full-bleed): `reunion` (Cecilia meeting at the table), `sofa` (Diego on the red sofa, city backdrop), `oficina` (founder in office), `ads-manager` (results screen).
- `cases/lions-1..5.jpg` (1080 slides incl. results table & POS dashboard), `cases/ortiz-1..5.jpg` (small, 360w — use small/framed only), `carousels/pilares-0..5.jpg` (their 4-pillars carousel, 1080²).
- Candidate stills (540w, 6 per source video) in `/tmp/claude-0/s/616245118998/scratchpad/stills/` — look at them; copy the ones you use into `public/media/stills/` (re-extract at 1080w from `/tmp/claude-0/s/616245118998/scratchpad/ig/*.mp4` or `.../ig2/*.mp4` with ffmpeg if you need higher res; source map is in RESEARCH via filenames: Daf2RNAO0wi=Cecilia, DaxpllCu9z0=Diego, DaizBCUtAim=no-decoradora/office, DcxUHahOEHj=56 días, DdITMcruy7A=bailando, DdIVUbhuxeS=temporada, DaLUm91uit8=regla 1‑3 (terrace), DadpV0RBjnJ=equipo/fundador, DdIba6euBUu=3 rubros results).
- Brand: `public/brand/v-mark.svg`, `favicon.svg`.
Burned-in captions exist in many reels — when using stills as photography, pick frames without caption text or crop it out.

## Site map & ownership (edit ONLY your files; read anything)
| Agent | Owns | Signature moment |
|---|---|---|
| **home** | `src/pages/Home.tsx`, `src/sections/**` (except `Footer.tsx`), `src/three/**`, `src/components/{Preloader,Marquee,MagneticButton,SplitHeadline}.tsx` | Hero v2: keep the $1→×3 particle morph, add bloom, then the particles converge into the **V monogram**, and the V opens as a **mask revealing full-bleed real footage** of the team, handing off into the page. |
| **cases** | `src/pages/{Casos,CasoDetalle}.tsx`, `src/pages/cases/**`, `src/components/cases/**` | /casos: pinned horizontal case reel with hover-to-play; detail pages: LIONS before/after Ads Manager table that animates row by row and the 5→56 counter. |
| **services** | `src/pages/{Servicios,Metodo}.tsx`, `src/pages/services/**` | /servicios: the 4 Pilares as a pinned sequence (oferta → creatividad → distribución → optimización); /metodo: the Regla 1‑3 as a scroll-driven ROAS meter. |
| **shell** | `src/components/Nav.tsx`, `src/components/layout/**`, `src/sections/Footer.tsx`, `src/components/Cursor.tsx`, `src/pages/{Nosotros,Contacto,NotFound}.tsx` | Nav: full-screen menu with hover-to-preview footage per link; /nosotros: founder story with scroll-scrubbed footage. |
| **systems** | `src/features/lead-funnel/**`, `src/features/akira/**`, `src/pages/AkiraPage.tsx`, `worker/routes/akira.ts` | Restyle calculator + Akira widget/showcase to v2; /akira product page; teach Akira the 5 cases and 4 pillars. |
Lead (me) owns: `App.tsx`, `main.tsx`, `global.css`, `src/lib/**`, `src/router/**`, `src/content/**`, `src/components/brand/**`, `src/components/media/**`, configs, `worker/index.ts`, `worker/env.ts`, `funnel.config.ts`/`types.ts` (report needed changes).
Need a shared primitive or a token? Build it locally in your folder, and list it in your report so I can promote it. Need a change in a file you don't own? List it.

## Copy
Spanish with voseo, short sentences, their own phrases first (RESEARCH.md quotes). Sell outcomes. Every page ends with the 3‑part CTA (command · next step · reason) → `/auditoria` or `emit(EVT.openAudit)` on pages that contain the calculator. Strings for the CTA live in `funnel.config.ts` `cta`. The free audit is "auditoría total de tu cuenta en 30 minutos" (their words).

## Definition of done
1. `npx tsc --noEmit -p tsconfig.json` and `-p worker/tsconfig.json`: zero errors in your files. `npx vite build` passes (if another agent's file breaks it, say which).
2. Playwright screenshots at 390×844 and 1440×900 of every page/section you own, including mid-animation states, against `npx vite preview --port <yours>` (home 4401, cases 4402, services 4403, shell 4404, systems 4405). Use your own scratch folder `/tmp/claude-0/s/616245118998/scratchpad/<agent>/` (never shared files) and save final shots to `/tmp/claude-0/s/616245118998/scratchpad/shots-v2/<agent>-*.png`. Navigate between pages in the test to confirm transitions + cleanup (no stuck pins, no console errors).
3. Look at your screenshots and iterate until it looks like an award-level agency site, not a template. Run an impeccable `critique` on your own pages before finishing.
4. A11y: landmarks, one h1 per page, alt text, labels, keyboard, visible focus, contrast AA (cream sections too), reduced motion.
5. Do not commit, push or deploy. Final report: files, decisions, signature moment description, anything you need from others.
