/**
 * /akira — Akira as part of Varric's system (OWNER: systems agent).
 * Signature moment: AkiraPhoneScene — pinned phone where a scripted chat plays as you scroll, beside the
 * speed-to-lead argument. Then: what Akira does (cream), try it now (opens the real widget), how it fits with
 * Meta/TikTok ads, honest notes, and the 3-part CTA → /auditoria.
 */
import { useCallback, useRef } from "react";
import { Link } from "../router/Router";
import { emit, EVT } from "../lib/events";
import { track } from "../lib/analytics";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";
import { AutoVideo } from "../components/media/Video";
import SplitHeadline from "../components/SplitHeadline";
import { cta, leakQuestions, qualificationOptions, qualifiedAuthority, qualifiedBudgets, qualifiedUrgency } from "../features/lead-funnel/funnel.config";
import AkiraPhoneScene from "../features/akira/AkiraPhoneScene";
import { ShowcaseOrb } from "../features/akira/AkiraShowcase";
import AkiraOrb from "../features/akira/AkiraOrb";
import { IconArrow } from "../features/akira/icons";
import type { OrbHandle } from "../features/akira/orbScene";
import "../features/akira/akira.css";

const label = <T extends string>(opts: { value: T; label: string }[], keep: T[]) =>
  opts.filter((o) => keep.includes(o.value)).map((o) => o.label);

/** The qualification rules, read from the same config the calculator and the Worker use. */
const RULES = [
  { k: "Inversión", v: label(qualificationOptions.budget, qualifiedBudgets).join(" · ") },
  { k: "Quién decide", v: label(qualificationOptions.authority, qualifiedAuthority).join(" · ") },
  { k: "Cuándo", v: label(qualificationOptions.urgency, qualifiedUrgency).join(" · ") },
];

const slowReply = leakQuestions.find((q) => q.id === "slow_reply");

const PROMPTS = [
  "Invierto US$800 por mes y no sé si funciona",
  "¿Cómo le fue a LIONS?",
  "¿Qué es la Regla 1‑3?",
  "Quiero la auditoría gratis",
];

const openAkira = (prompt?: string, via = "akira_page") => {
  track("akira_page_cta", { via, prompt: prompt ? "yes" : "no" });
  emit(EVT.openAkira, prompt ? { prompt } : undefined);
};

function Hero() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    const tl = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.15 });
    tl.fromTo("[data-hero-frame]", { clipPath: "inset(18% 12% 18% 12% round 1.5rem)" }, { clipPath: "inset(0% 0% 0% 0% round 1.5rem)", duration: 1.6 })
      .fromTo("[data-hero-note]", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1 }, "-=0.9")
      .fromTo("[data-hero-in]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 0.5);
    gsap.to("[data-hero-video]", {
      scale: 1.06, ease: "none",
      scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
    });
  }, []);

  return (
    <section ref={root} aria-labelledby="akira-h1" className="relative overflow-hidden px-[clamp(1.25rem,5vw,4rem)] pb-16 pt-28 sm:pt-36 lg:pb-24">
      <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <SplitHeadline as="h1" id="akira-h1" className="h1 text-[clamp(3.1rem,6.6vw,6.9rem)] text-bone"
            text="Tus anuncios traen mensajes a las *11 de la noche.* ¿Quién los responde?" />
          <p data-hero-in className="lead mt-8">
            Akira es la recepcionista con IA de Varric. Responde cada mensaje en segundos, 24/7, califica con las mismas reglas
            que nuestra calculadora y le deja al equipo los leads listos para la auditoría.
          </p>
          <div data-hero-in className="mt-9 flex flex-col gap-3 sm:flex-row">
            <button type="button" className="btn btn-gold justify-center" onClick={() => openAkira(undefined, "hero")}>
              Probá Akira ahora <IconArrow />
            </button>
            <Link to="/akira#akira-demo" className="btn btn-ghost justify-center">Mirá cómo responde</Link>
          </div>
        </div>

        <div className="relative lg:col-span-5">
          <figure data-hero-frame className="relative mx-auto aspect-[4/5] w-full max-w-[460px] overflow-hidden rounded-[1.5rem] bg-ink-3">
            {/* Vertical office loop, cropped to its lower 70% so the burned-in captions stay out of frame */}
            <div data-hero-video className="absolute inset-0 origin-bottom">
              <AutoVideo src="/media/loops/oficina.mp4" poster="/media/stills/akira-oficina.jpg"
                className="h-full w-full object-cover object-[50%_100%]" label="Nuestro fundador en la oficina de Varric" />
            </div>
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/70 to-transparent px-5 pb-5 pt-16 text-sm text-mute">
              Nuestro fundador, en la oficina. A las 23:47 no está mirando el celular.
            </figcaption>
          </figure>
          {/* The notification that lands while nobody is watching */}
          <div data-hero-note aria-hidden="true"
            className="absolute -left-2 top-8 flex w-[min(300px,82%)] items-start gap-3 rounded-2xl border border-line bg-ink-2 p-3.5 shadow-[0_24px_50px_-20px_black] sm:-left-10 lg:-left-16">
            <AkiraOrb size={36} />
            <div className="min-w-0">
              <p className="flex items-baseline justify-between gap-3 text-[0.8rem] font-bold text-bone">Mensaje nuevo <span className="text-[0.7rem] font-semibold text-mute tabular-nums">23:47</span></p>
              <p className="mt-0.5 line-clamp-2 text-[0.8rem] leading-snug text-mute">“Hola! Vi su anuncio. ¿Cuánto cuesta que manejen mi publicidad?”</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const DOES = [
  { t: "Responde *24/7*.", d: "Cada mensaje que traen tus anuncios, en segundos. De día, de noche, el domingo. En español con voseo, o en el idioma del cliente." },
  { t: "Califica con *reglas reales*.", d: "Las mismas de la calculadora de la Regla 1‑3. No adivina: pregunta una cosa por vez.", rules: true },
  { t: "Pide la *auditoría*.", d: "A los que están listos les ofrece la auditoría total de su cuenta en 30 minutos, gratis, y les deja el paso siguiente claro." },
  { t: "Guarda el *lead*.", d: "Nombre, WhatsApp, negocio y la conversación completa, directo al equipo. Si alguien deja su número y el modelo se olvida de guardarlo, un segundo control lo guarda igual." },
];

function WhatItDoes() {
  return (
    <section aria-labelledby="akira-does-h" className="theme-light section">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SplitHeadline as="h2" id="akira-does-h" className="h2" text="Lo que hace *Akira.*" />
            <p className="lead mt-6">Los anuncios traen la conversación. Akira no la deja enfriar y la entrega lista para cerrar.</p>
            <figure className="mt-10 overflow-hidden rounded-[1.25rem] bg-cream-2" data-reveal>
              <img src="/media/wide/reunion.jpg" alt="Cecilia Ortiz en una reunión con el equipo de Varric" loading="lazy" width={1280} height={720}
                className="aspect-[16/10] w-full object-cover object-[50%_70%]" />
              <figcaption className="px-1 pt-3 text-sm text-ink/75">Lo que importa pasa después: una reunión real con el equipo.</figcaption>
            </figure>
          </div>
        </div>

        <ol className="lg:col-span-7 lg:col-start-6">
          {DOES.map((it, i) => (
            <li key={it.t} className="grid grid-cols-[3.5rem_1fr] gap-x-5 border-t border-cream-2 py-9 first:border-t-0 first:pt-0 sm:grid-cols-[5rem_1fr]" data-reveal>
              <div>
                <p className="stat text-[3.5rem] text-gold-ink sm:text-[4.5rem]" aria-hidden="true">{i + 1}</p>
                <span className="rule mt-2 !w-8 !bg-gold-ink" aria-hidden="true" />
              </div>
              <div>
                <h3 className="h3"><Em text={it.t} /></h3>
                <p className="mt-3 max-w-[56ch] leading-relaxed text-ink/75">{it.d}</p>
                {it.rules && (
                  <dl className="mt-5 grid max-w-[40rem] gap-px overflow-hidden rounded-xl border border-cream-2 bg-cream-2 text-sm">
                    {RULES.map((r) => (
                      <div key={r.k} className="grid gap-1 bg-cream px-4 py-3 sm:grid-cols-[8rem_1fr] sm:gap-4">
                        <dt className="font-bold text-ink">{r.k}</dt>
                        <dd className="text-ink/75">{r.v}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Em({ text }: { text: string }) {
  return <>{text.split(/\*(.+?)\*/g).map((p, i) => (i % 2 ? <em key={i}>{p}</em> : p))}</>;
}

function TryIt() {
  const orb = useRef<OrbHandle | null>(null);
  const onReady = useCallback((h: OrbHandle | null) => { orb.current = h; }, []);
  return (
    <section aria-labelledby="akira-try-h" className="section overflow-hidden">
      <div className="container-x grid items-center gap-10 lg:grid-cols-12">
        <div className="relative order-2 lg:order-1 lg:col-span-6">
          <div className="mx-auto max-w-[520px]"
            onPointerEnter={() => orb.current?.setAmp(0.6)} onPointerLeave={() => orb.current?.setAmp(0)}>
            <ShowcaseOrb onReady={onReady} />
          </div>
        </div>
        <div className="order-1 lg:order-2 lg:col-span-6">
          <SplitHeadline as="h2" id="akira-try-h" className="h2" text="Probala *ahora.*" />
          <p className="lead mt-6">
            Es la misma Akira que atiende a quienes escriben a Varric. Preguntale lo que quieras: conoce nuestros casos,
            la Regla 1‑3 y los 4 pilares.
          </p>
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Preguntas para empezar">
            {PROMPTS.map((p) => (
              <li key={p}>
                <button type="button" className="akira-chip min-h-11" onClick={() => openAkira(p, "prompt")}>{p}</button>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn-gold mt-8 justify-center" onClick={() => openAkira(undefined, "try")}>
            Abrir el chat con Akira <IconArrow />
          </button>
          <p className="mt-4 text-sm text-mute">Akira es una IA y puede equivocarse. Tus datos solo los ve el equipo de Varric.</p>
        </div>
      </div>
    </section>
  );
}

function HowItFits() {
  const steps = [
    { t: "El *anuncio*.", d: "Meta Ads y TikTok Ads llevan tu oferta a las personas correctas. El objetivo: que te escriban.",
      media: <img src="/media/cases/lions-3.jpg" alt="Anuncio de LIONS: contenido dinámico, prueba de prendas en video" loading="lazy" width={1080} height={1080} className="h-full w-full object-cover object-[50%_30%]" /> },
    { t: "*Akira*.", d: "Responde en segundos, califica y guarda el lead. Nadie queda esperando.",
      media: <div className="grid h-full place-items-center bg-ink-3"><AkiraOrb size={120} /></div> },
    { t: "El *equipo*.", d: "Auditoría de 30 minutos con tu cuenta en vivo, y un plan para escalar con la Regla 1‑3.",
      media: <img src="/media/wide/sofa.jpg" alt="Diego Avilés, asesor inmobiliario y cliente de Varric" loading="lazy" width={1280} height={720} className="h-full w-full object-cover" /> },
  ];
  return (
    <section aria-labelledby="akira-fit-h" className="section border-t border-line bg-ink-2">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <SplitHeadline as="h2" id="akira-fit-h" className="h2 lg:col-span-8" text="Los anuncios traen la conversación. *Akira no la deja enfriar.*" />
          {slowReply && (
            <blockquote className="lg:col-span-4 lg:pb-2">
              <p className="text-bone">“{slowReply.q}”</p>
              <p className="mt-2 text-sm leading-relaxed text-mute">Es la fuga número uno de nuestra calculadora. {slowReply.why}</p>
            </blockquote>
          )}
        </div>
        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
          {steps.map((s, i) => (
            <li key={s.t} data-reveal data-reveal-delay={String(i * 0.08)}>
              <div className="aspect-[4/3] overflow-hidden rounded-[1rem] border border-line">{s.media}</div>
              <div className="mt-5 flex items-baseline gap-3">
                <span className="stat text-4xl text-gold" aria-hidden="true">{i + 1}</span>
                <h3 className="h3 text-bone"><Em text={s.t} /></h3>
              </div>
              <p className="mt-3 max-w-[38ch] leading-relaxed text-mute">{s.d}</p>
            </li>
          ))}
        </ol>
        <Link to="/servicios" className="mt-12 inline-flex min-h-11 items-center gap-2 font-bold text-gold-hi underline decoration-gold-lo underline-offset-[6px] hover:text-bone">
          Ver cómo trabajamos los anuncios <IconArrow />
        </Link>
      </div>
    </section>
  );
}

function HonestNotes() {
  const notes = [
    { t: "No inventa precios ni promete resultados.", d: "Cada cuenta es distinta. Si preguntás el precio, te ofrece la auditoría gratis para verlo con tus números." },
    { t: "No reemplaza al equipo.", d: "Responde, ordena y guarda. Las decisiones sobre tu cuenta las toma una persona del equipo de Varric." },
    { t: "Es una IA y puede equivocarse.", d: "Por eso responde solo con la información de Varric y, si no sabe algo, te deriva al equipo." },
  ];
  return (
    <section aria-labelledby="akira-honest-h" className="theme-light section">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <SplitHeadline as="h2" id="akira-honest-h" className="h2 lg:col-span-5" text="Lo que Akira *no* hace." />
        <ul className="grid gap-8 lg:col-span-7">
          {notes.map((n) => (
            <li key={n.t} className="border-t border-ink/15 pt-6" data-reveal>
              <h3 className="text-lg font-bold text-ink">{n.t}</h3>
              <p className="mt-2 max-w-[58ch] leading-relaxed text-ink/75">{n.d}</p>
            </li>
          ))}
          <li className="border-t border-ink/15 pt-6" data-reveal>
            <p className="max-w-[58ch] leading-relaxed text-ink/75">
              <span className="font-bold text-ink">¿Querés algo así para tu negocio?</span> Lo vemos en la auditoría, junto con tus anuncios.
            </p>
          </li>
        </ul>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section aria-labelledby="akira-cta-h" className="section">
      <div className="container-x">
        <SplitHeadline as="h2" id="akira-cta-h" className="display max-w-[14ch] text-[clamp(3.4rem,9vw,8.5rem)]" text="Primero, *tu número.*" />
        <div className="mt-10 grid gap-8 border-t border-line pt-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="text-xl font-bold text-bone">{cta.before.command}.</p>
            <p className="mt-2 text-mute">{cta.before.next}</p>
            <p className="mt-1 text-mute">{cta.before.reason}</p>
          </div>
          <div className="flex flex-col gap-3 md:col-span-5 md:items-end">
            <Link to="/auditoria" className="btn btn-gold justify-center" onClick={() => track("akira_page_cta", { via: "final_calculator" })}>
              {cta.before.button} <IconArrow />
            </Link>
            <button type="button" className="min-h-11 text-sm font-semibold text-mute underline decoration-line underline-offset-4 hover:text-bone"
              onClick={() => openAkira(undefined, "final")}>
              O preguntale a Akira
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function AkiraPage() {
  return (
    <>
      <Hero />
      <AkiraPhoneScene />
      <WhatItDoes />
      <TryIt />
      <HowItFits />
      <HonestNotes />
      <FinalCta />
    </>
  );
}
