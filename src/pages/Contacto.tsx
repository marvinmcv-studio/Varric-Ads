/**
 * /contacto (OWNER: shell agent) — "Hablemos de ventas."
 * Only existing channels: booking (BOOKING_URL, else Instagram DM), WhatsApp when set, the calculator,
 * Akira, Instagram, Facebook. No form, no new lead source.
 * Moment: the channel index — on desktop, hovering a row floats real footage beside the cursor.
 */
import { useRef, useState, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";
import { emit, EVT } from "../lib/events";
import { track } from "../lib/analytics";
import { Link } from "../router/Router";
import { BOOKING_URL, brand, cta } from "../features/lead-funnel/funnel.config";
import RiseHeadline from "../components/layout/RiseHeadline";
import { Reel } from "../components/media/Video";
import { ArrowIcon, bookingHref, whatsappHref, wipeIn } from "../components/layout/ui";

type Channel = {
  id: string; title: string; body: string; meta: string; preview: string;
  kind: "external" | "internal" | "akira"; href?: string; primary?: boolean;
};

const CHANNELS: Channel[] = [
  { id: "agenda", kind: "external", href: bookingHref, primary: true, preview: "/media/loops/cecilia.mp4",
    title: "Agendá tu auditoría gratis", body: "Totalmente gratis. Revisamos toda tu cuenta en 30 minutos máximo.",
    meta: BOOKING_URL ? "Elegí horario" : "Por mensaje directo en Instagram" },
  ...(whatsappHref ? [{ id: "whatsapp", kind: "external" as const, href: whatsappHref, preview: "/media/loops/fundador-terraza.mp4",
    title: "Escribinos por WhatsApp", body: "Contanos de tu negocio y coordinamos la auditoría.", meta: "WhatsApp" }] : []),
  { id: "calculadora", kind: "internal", href: "/auditoria", preview: "/media/loops/ads-manager.mp4",
    title: "Calculá tu fuga", body: cta.before.next, meta: "Calculadora de la Regla 1‑3" },
  { id: "akira", kind: "akira", preview: "/media/loops/oficina.mp4",
    title: "Hablá con Akira", body: "Nuestra recepcionista con IA responde cada mensaje en segundos, 24/7.", meta: "Acá mismo, en el chat" },
  { id: "instagram", kind: "external", href: brand.instagram, preview: "/media/loops/estudio.mp4",
    title: "Instagram", body: "Casos, resultados y cómo pensamos el marketing. Todo en video.", meta: "@varric.ads" },
  { id: "facebook", kind: "external", href: brand.facebook, preview: "/media/loops/diego.mp4",
    title: "Facebook", body: "Seguinos y escribinos también por Facebook.", meta: "Varric Ads" },
];

const STEPS = ["Vemos qué está *fallando*.", "Qué podés *cambiar*.", "Qué tenés que *dejar de hacer*."];

function Hero() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.fromTo("[data-c-reel]", { clipPath: "inset(100% 0% 0% 0% round 20px)", yPercent: 8 }, { clipPath: "inset(0% 0% 0% 0% round 20px)", yPercent: 0, duration: 1.6, ease: "expo.inOut", delay: 0.2 });
    gsap.fromTo("[data-c-fade]", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, delay: 0.8 });
    gsap.to("[data-c-reel]", { yPercent: -10, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
  });
  return (
    <section ref={root} className="relative overflow-hidden bg-ink px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(4rem,9vw,8rem)] pt-32 md:pt-40">
      <div className="container-x grid gap-14 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <RiseHeadline as="h1" text="Hablemos de *ventas*." className="display max-w-[10.5ch]" delay={0.35} lineStagger={0.12} />
          <p data-c-fade className="mt-10 max-w-[44ch] text-[1.15rem] leading-relaxed text-bone/85 md:text-[1.25rem]">
            Agendá una reunión, es totalmente gratis. Hacemos una auditoría total de toda tu cuenta en 30 minutos máximo.
          </p>
          <div data-c-fade className="mt-8 flex flex-wrap gap-3">
            <a href={bookingHref} target="_blank" rel="noopener noreferrer" className="btn btn-gold"
              onClick={() => track("contact_clicked", { channel: "agenda", where: "hero" })}>
              Agendar mi auditoría gratis <ArrowIcon diagonal />
              <span className="sr-only"> (se abre en una pestaña nueva)</span>
            </a>
            <Link to="/auditoria" className="btn btn-ghost" onClick={() => track("contact_clicked", { channel: "calculadora", where: "hero" })}>
              Calcular mi fuga primero
            </Link>
          </div>
        </div>
        <div className="md:col-span-4 md:col-start-9">
          <div data-c-reel className="mx-auto w-[min(76vw,340px)] md:w-full" data-cursor-label="Ver">
            <Reel src="/media/reels/auditoria-30min.mp4" poster="/media/reels/auditoria-30min.jpg" title="Cómo es la auditoría de 30 minutos" rounded="rounded-[1.25rem]" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Row({ c, onEnter, children }: { c: Channel; onEnter: () => void; children: ReactNode }) {
  const cls = "group grid w-full gap-2 py-7 text-left md:grid-cols-12 md:items-center md:gap-6 md:py-9";
  const click = () => track("contact_clicked", { channel: c.id, where: "index" });
  if (c.kind === "internal") return <Link to={c.href!} className={cls} onMouseEnter={onEnter} onFocus={onEnter} onClick={click}>{children}</Link>;
  if (c.kind === "akira") return (
    <button type="button" className={cls} onMouseEnter={onEnter} onFocus={onEnter}
      onClick={() => { click(); emit(EVT.openAkira, { prompt: "Quiero agendar mi auditoría gratis" }); }}>{children}</button>
  );
  return (
    <a href={c.href} target="_blank" rel="noopener noreferrer" className={cls} onMouseEnter={onEnter} onFocus={onEnter} onClick={click}>
      {children}<span className="sr-only"> (se abre en una pestaña nueva)</span>
    </a>
  );
}

function Channels() {
  const root = useRef<HTMLElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const fine = typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches && !prefersReducedMotion();
  const pos = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null);

  useGsap(root, () => {
    if (!fine || !float.current) return;
    gsap.set(float.current, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 0 });
    pos.current = {
      x: gsap.quickTo(float.current, "x", { duration: 0.7, ease: "power3.out" }),
      y: gsap.quickTo(float.current, "y", { duration: 0.7, ease: "power3.out" }),
    };
  });

  const show = (id: string | null) => {
    setActive(id);
    if (!fine || !float.current) return;
    const el = float.current;
    gsap.to(el, { scale: id ? 1 : 0.6, autoAlpha: id ? 1 : 0, duration: 0.6, ease: "expo.out", overwrite: "auto" });
    el.querySelectorAll<HTMLVideoElement>("video").forEach((v) => {
      if (v.dataset.id === id) { v.style.opacity = "1"; v.play().catch(() => {}); } else { v.style.opacity = "0"; v.pause(); }
    });
  };

  return (
    <section ref={root} aria-labelledby="canales-h" className="section bg-ink !pt-8"
      onPointerMove={(e) => { if (pos.current) { pos.current.x(e.clientX + 170); pos.current.y(e.clientY); } }}>
      <div className="container-x">
        <h2 id="canales-h" className="h3 text-bone/90">Elegí cómo <em>empezar</em>.</h2>
        <ul className="mt-8 border-t border-line" onMouseLeave={() => show(null)}>
          {CHANNELS.map((c) => (
            <li key={c.id} className="border-b border-line">
              <Row c={c} onEnter={() => show(c.id)}>
                <span className={`font-display text-[clamp(2.4rem,5.4vw,4.75rem)] uppercase leading-[0.92] transition-colors duration-300 md:col-span-6 ${
                  c.primary ? "text-gold" : "text-bone group-hover:text-gold"} ${active && active !== c.id ? "md:opacity-40" : ""} md:transition-[color,opacity]`}>
                  {c.title}
                </span>
                <span className="max-w-[44ch] leading-relaxed text-bone/75 md:col-span-4">{c.body}</span>
                <span className="flex items-center justify-between gap-3 text-[0.9rem] font-semibold text-mute md:col-span-2 md:justify-end md:text-right">
                  <span className="md:hidden lg:inline">{c.meta}</span>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-bone transition-all duration-500 ease-[var(--ease-out-expo)] group-hover:border-gold group-hover:bg-gold group-hover:text-ink">
                    <ArrowIcon diagonal={c.kind === "external"} />
                  </span>
                </span>
              </Row>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-[0.95rem] text-mute">
          Desde Santa Cruz de la Sierra, para negocios de <span className="text-bone">Bolivia</span> y <span className="text-bone">Paraguay</span>.
        </p>
      </div>
      {fine && (
        <div ref={float} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-30 h-[300px] w-[220px] overflow-hidden rounded-[1rem] bg-ink-3 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)]">
          {CHANNELS.map((c) => (
            <video key={c.id} data-id={c.id} src={c.preview} muted loop playsInline preload="none"
              className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300" style={{ opacity: 0 }} />
          ))}
        </div>
      )}
    </section>
  );
}

function ThirtyMinutes() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    wipeIn(root.current);
    if (prefersReducedMotion()) return;
    gsap.fromTo("[data-step-rule]", { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "expo.out", stagger: 0.15, scrollTrigger: { trigger: "[data-steps]", start: "top 80%", once: true } });
  });
  return (
    <section ref={root} aria-labelledby="treinta-h" className="theme-light section">
      <div className="container-x grid gap-16 md:grid-cols-12">
        <div className="md:col-span-6">
          <RiseHeadline as="h2" id="treinta-h" text="Qué pasa en *30 minutos*." className="h2 max-w-[10ch]" />
          <ol data-steps className="mt-14 space-y-10">
            {STEPS.map((s, i) => (
              <li key={s} className="grid grid-cols-[4.5rem_1fr] items-start gap-5 md:grid-cols-[6rem_1fr]">
                <span aria-hidden="true">
                  <span className="stat block text-[4.5rem] text-ink md:text-[6rem]">{i + 1}</span>
                  <span data-step-rule className="rule mt-1 origin-left !bg-gold-ink" />
                </span>
                <p className="h3 pt-2 md:pt-4" dangerouslySetInnerHTML={{ __html: s.replace(/\*([^*]+)\*/g, "<em>$1</em>") }} />
              </li>
            ))}
          </ol>
          <p className="lead mt-14">
            Si todo te hace sentido y vemos que podemos ayudarte, empezamos a escalar tu negocio.
          </p>
        </div>
        <figure className="md:col-span-5 md:col-start-8 md:pt-24">
          <div data-wipe className="overflow-hidden rounded-[1.25rem] shadow-[0_40px_70px_-35px_rgba(10,9,8,0.55)]">
            <img src="/media/cases/lions-4.jpg" alt="Tabla de resultados de LIONS: de 5 a 56 compras" loading="lazy" className="w-full" />
          </div>
          <figcaption className="mt-4 text-[0.95rem] text-[#4a453c]">
            Lo que miramos: la cuenta completa, en números. Así se ve cuando el sistema funciona —{" "}
            <Link to="/casos/lions" className="font-semibold text-ink underline decoration-gold-ink decoration-2 underline-offset-4 hover:text-gold-ink">LIONS, de 5 a 56 ventas por día</Link>.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export default function Contacto() {
  return (
    <>
      <Hero />
      <Channels />
      <ThirtyMinutes />
    </>
  );
}
