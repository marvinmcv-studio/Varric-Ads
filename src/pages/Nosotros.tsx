/**
 * /nosotros (OWNER: shell agent) — "Estrategia. Sistemas. Resultados."
 * Signature moment: the founder story told over scroll-scrubbed footage. A 5 s all-keyframe clip
 * (public/media/scrub/fundador.mp4, ffmpeg -g 1) maps its currentTime to scroll while five statements
 * from his own reel rise and fall beside it.
 * Facts: docs/RESEARCH.md only. No names, no founding year, no course/teacher.
 */
import { useRef, useState } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";
import { Link } from "../router/Router";
import { caseRoute } from "../router/routes";
import { cases, agency } from "../content/cases";
import { brand } from "../features/lead-funnel/funnel.config";
import RiseHeadline from "../components/layout/RiseHeadline";
import { AutoVideo, Reel } from "../components/media/Video";
import { ArrowIcon, ExternalLink, wipeIn } from "../components/layout/ui";

const STORY = [
  { text: "La crisis del año pasado *me cambió la vida*.", sub: "Nuestro fundador, con sus palabras." },
  { text: "Quise *profesionalizarme*.", sub: "Dejar de gastar en improvisación y empezar a invertir en resultados." },
  { text: "Lo que aprendí servía *en muchos rubros*.", sub: "Por eso hoy trabajamos con ropa, bienes raíces, arquitectura, salud y eventos." },
  { text: "Más de *20 lotes* y un departamento vendidos.", sub: "" },
  { text: "Hoy manejamos más de *15 clientes*.", sub: "“Encontré mi propósito en una época donde no estaba pasando mis mejores días.”" },
];

const BELIEFS = [
  {
    quote: "No somos una agencia *decoradora*. Somos una agencia *de ventas*.",
    body: "No te sirve de nada tener un perfil bonito si no te pagás tus cuentas. Te ayudamos a captar clientes para hacer crecer tu negocio mes tras mes.",
    media: { kind: "reel" as const, src: "/media/reels/no-decoradora.mp4", poster: "/media/reels/no-decoradora.jpg", title: "No somos una agencia decoradora" },
  },
  {
    quote: "El marketing de verdad no se ve bonito. *Se mide en ventas*.",
    body: "Bailar la tendencia del momento no paga cuentas. Marketing serio y resultados reales, eso es Varric.",
    media: { kind: "reel" as const, src: "/media/reels/bailando.mp4", poster: "/media/reels/bailando.jpg", title: "¿Te pusieron a bailar?" },
  },
  {
    quote: "No lanzamos *anuncios genéricos*.",
    body: "Analizamos tu negocio y construimos una estrategia personalizada. Armamos campañas para empresas que juegan en serio.",
    media: { kind: "wide" as const, src: "/media/wide/ads-manager.mp4", poster: "/media/wide/ads-manager.jpg", title: "Resultados en el Administrador de Anuncios" },
  },
];

const STRIP = [
  { src: "/media/reels/regla-1-3", title: "La Regla 1‑3" },
  { src: "/media/reels/temporada", title: "Los últimos 4 meses del año" },
  { src: "/media/reels/auditoria-30min", title: "La auditoría de 30 minutos" },
  { src: "/media/reels/lions-resultados", title: "LIONS: de 5 a 56 ventas por día" },
  { src: "/media/reels/diego", title: "Diego Avilés cuenta sus resultados" },
  { src: "/media/reels/cecilia", title: "Cecilia Ortiz cuenta sus resultados" },
  { src: "/media/reels/dinat", title: "DINAT: 40 pacientes potenciales" },
  { src: "/media/reels/groove", title: "The Groove Temple: 743 entradas" },
  { src: "/media/reels/bailando", title: "¿Te pusieron a bailar?" },
  { src: "/media/reels/no-decoradora", title: "No somos una agencia decoradora" },
];

/* ───────────────────────── Hero ───────────────────────── */
function Hero() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.fromTo("[data-hero-frame]", { clipPath: "inset(14% 10% 14% 10%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.8, ease: "expo.inOut", delay: 0.15 });
    gsap.fromTo("[data-hero-frame] video", { scale: 1.3 }, { scale: 1.06, duration: 2.4, ease: "expo.out", delay: 0.15 });
    gsap.fromTo("[data-hero-fade]", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: "expo.out", stagger: 0.1, delay: 1.1 });
    gsap.to("[data-hero-frame] video", { yPercent: 12, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    gsap.to("[data-hero-copy]", { yPercent: -18, autoAlpha: 0.2, ease: "none", scrollTrigger: { trigger: root.current, start: "center center", end: "bottom top", scrub: true } });
  });
  return (
    <section ref={root} className="relative flex min-h-[100svh] items-end overflow-hidden bg-ink">
      <div data-hero-frame className="absolute inset-0 overflow-hidden">
        <AutoVideo src="/media/wide/oficina.mp4" poster="/media/stills/oficina-wide.jpg" className="h-full w-full scale-[1.06] object-cover" style={{ objectPosition: "60% 30%" }} />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/20" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/20 to-transparent" />
      </div>
      <div data-hero-copy className="relative w-full px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(2.5rem,7vw,5.5rem)] pt-36">
        <div className="container-x">
          <RiseHeadline as="h1" text="Estrategia. Sistemas. *Resultados*." className="display max-w-[9ch]" lineStagger={0.12} delay={0.5} />
          <div className="mt-10 grid gap-6 md:grid-cols-12 md:items-end">
            <p data-hero-fade className="text-[1.1rem] leading-relaxed text-bone/85 md:col-span-6 md:text-[1.2rem]">
              No te sirve de nada tener un perfil bonito si no te pagás tus cuentas. Somos el equipo detrás de Varric: una agencia de ventas con Meta Ads y TikTok Ads.
            </p>
            <p data-hero-fade className="text-[0.95rem] font-semibold text-bone/70 md:col-span-4 md:col-start-9 md:text-right">
              Santa Cruz de la Sierra<br />Bolivia · Paraguay
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Signature: scroll-scrubbed founder story ───────────────────────── */
function Story() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [reduce] = useState(prefersReducedMotion);
  const [step, setStep] = useState(0);

  useGsap(root, () => {
    if (reduce) return;
    const v = video.current!;
    v.preload = "auto";
    v.load();
    let target = 0;
    const lines = gsap.utils.toArray<HTMLElement>("[data-story-line]");
    const tl = gsap.timeline({ defaults: { ease: "none" } });
    lines.forEach((el, i) => {
      const inner = el.querySelectorAll("[data-story-in]");
      if (i > 0) tl.fromTo(inner, { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.35, stagger: 0.06 }, i);
      if (i < lines.length - 1) tl.to(inner, { yPercent: -60, autoAlpha: 0, duration: 0.3, stagger: 0.04 }, i + 0.62);
    });
    tl.fromTo("[data-story-frame]", { scale: 0.86 }, { scale: 1, duration: 1 }, 0)
      .fromTo("[data-story-progress]", { scaleY: 0 }, { scaleY: 1, duration: lines.length - 0.4 }, 0)
      .to({}, { duration: 0.4 });
    ScrollTrigger.create({
      trigger: root.current, start: "top top", end: "bottom bottom", animation: tl, scrub: 0.4,
      onUpdate: (self) => {
        target = self.progress * ((v.duration || 5.2) - 0.05);
        setStep(Math.min(lines.length - 1, Math.floor(self.progress * lines.length * 0.999 + 0.12)));
      },
    });
    const tick = () => {
      if (v.readyState < 2 || v.seeking) return;
      const d = target - v.currentTime;
      if (Math.abs(d) > 0.015) v.currentTime = v.currentTime + d * 0.3;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  });

  if (reduce) {
    return (
      <section aria-labelledby="historia-h" className="section bg-ink">
        <div className="container-x grid gap-12 md:grid-cols-12">
          <img src="/media/scrub/fundador.jpg" alt="Nuestro fundador" className="w-full rounded-[1.25rem] md:col-span-5" />
          <div className="md:col-span-7">
            <h2 id="historia-h" className="sr-only">La historia de nuestro fundador</h2>
            <ol className="space-y-10">
              {STORY.map((s) => (
                <li key={s.text}><RiseHeadline as="p" text={s.text.replace("*.", "*.")} className="h2" /><p className="mt-3 text-mute">{s.sub}</p></li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={root} aria-labelledby="historia-h" className="relative bg-ink" style={{ height: `${STORY.length * 85 + 60}vh` }}>
      <h2 id="historia-h" className="sr-only">La historia de nuestro fundador</h2>
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden px-[clamp(1.25rem,5vw,4rem)]">
        <div className="container-x grid w-full grid-rows-[auto_1fr] gap-6 pt-16 md:grid-cols-12 md:grid-rows-1 md:items-center md:gap-10 md:pt-0">
          <div className="relative mx-auto w-[min(72vw,44svh)] md:col-span-5 md:w-full md:max-w-[30rem]">
            <div data-story-frame className="relative aspect-[720/760] overflow-hidden rounded-[1.25rem] bg-ink-3">
              <video ref={video} src="/media/scrub/fundador.mp4" poster="/media/scrub/fundador.jpg" muted playsInline preload="none"
                className="h-full w-full object-cover" aria-label="Nuestro fundador cuenta su historia" />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/80 to-transparent" />
              <p aria-hidden="true" className="absolute bottom-4 left-5 text-[0.85rem] font-semibold text-bone">Nuestro fundador</p>
            </div>
          </div>

          <div className="relative flex min-h-[16rem] gap-6 md:col-span-7 md:min-h-[26rem] md:pl-6">
            <div aria-hidden="true" className="relative w-[3px] shrink-0 self-stretch bg-line">
              <span data-story-progress className="absolute inset-0 origin-top bg-gold" />
            </div>
            <div className="relative flex-1">
              <p aria-hidden="true" className="text-[0.9rem] font-semibold tabular-nums text-mute">
                <span className="text-gold">{step + 1}</span>/{STORY.length}
              </p>
              <ol className="relative mt-4">
                {STORY.map((s, i) => (
                  <li key={s.text} data-story-line className={`${i === 0 ? "relative" : "absolute inset-x-0 top-0"}`}>
                    <div className="-mt-[0.22em] overflow-hidden pb-[0.08em] pt-[0.22em] text-[clamp(2.6rem,6.2vw,6rem)]">
                      <p data-story-in className="h1 text-[clamp(2.6rem,6.2vw,6rem)]" style={i ? { visibility: "hidden" } : undefined}
                        dangerouslySetInnerHTML={{ __html: s.text.replace(/\*([^*]+)\*/g, "<em>$1</em>") }} />
                    </div>
                    {s.sub && <p data-story-in className="mt-5 max-w-[40ch] text-[1.05rem] leading-relaxed text-bone/75 md:text-[1.15rem]" style={i ? { visibility: "hidden" } : undefined}>{s.sub}</p>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 12 clientes en 56 días (cream) ───────────────────────── */
function FiftySix() {
  const root = useRef<HTMLElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    const o = { n: 0 };
    gsap.to(o, { n: Number(agency.newClients56Days), duration: 1.8, ease: "expo.out",
      onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(o.n)); },
      scrollTrigger: { trigger: num.current, start: "top 80%", once: true } });
    gsap.fromTo("[data-rule]", { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: num.current, start: "top 80%", once: true } });
    gsap.fromTo("[data-reel-back]", { yPercent: 18, rotate: -9 }, { yPercent: -6, rotate: -5, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    gsap.fromTo("[data-reel-front]", { yPercent: -4, rotate: 5 }, { yPercent: 8, rotate: 2, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
  });
  return (
    <section ref={root} aria-labelledby="dias-h" className="theme-light section overflow-hidden">
      <div className="container-x grid gap-16 md:grid-cols-12 md:items-center">
        <div className="md:col-span-6">
          <p className="stat text-[clamp(10rem,26vw,22rem)] text-ink" aria-hidden="true">
            <span ref={num}>{agency.newClients56Days}</span>
          </p>
          <span data-rule className="rule mt-2 origin-left !w-24 !bg-gold-ink" aria-hidden="true" />
          <h2 id="dias-h" className="h2 mt-8 max-w-[12ch]">
            <span className="sr-only">{agency.newClients56Days} </span>Nuevos clientes en <em>56 días</em>.
          </h2>
          <p className="lead mt-6">
            En 56 días ingresaron 12 nuevos clientes. Hoy manejamos más de 15 en Bolivia y Paraguay, y llevamos más de US$600K generados para ellos.
          </p>
          <ExternalLink href={brand.instagram} className="mt-8 inline-flex min-h-11 items-center gap-2 font-semibold text-ink underline decoration-gold-ink decoration-2 underline-offset-[6px] hover:text-gold-ink">
            Lo contamos en Instagram <ArrowIcon diagonal className="size-4" />
          </ExternalLink>
        </div>
        <div className="relative mx-auto h-[min(150vw,40rem)] w-full max-w-[30rem] md:col-span-6 md:h-[44rem]">
          <div data-reel-back className="absolute left-0 top-6 w-[52%] shadow-[0_30px_60px_-30px_rgba(10,9,8,0.5)]" data-cursor-label="Ver">
            <Reel src="/media/reels/fundador.mp4" poster="/media/reels/fundador.jpg" title="La historia de nuestro fundador" rounded="rounded-[1.25rem]" />
          </div>
          <div data-reel-front className="absolute bottom-0 right-0 w-[60%] shadow-[0_40px_70px_-30px_rgba(10,9,8,0.6)]" data-cursor-label="Ver">
            <Reel src="/media/reels/56-dias.mp4" poster="/media/reels/56-dias.jpg" title="12 nuevos clientes en 56 días" rounded="rounded-[1.25rem]" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Lo que creemos ───────────────────────── */
function Beliefs() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    wipeIn(root.current);
    if (prefersReducedMotion()) return;
    gsap.utils.toArray<HTMLElement>("[data-belief-media]").forEach((el) => {
      gsap.fromTo(el, { yPercent: 12 }, { yPercent: -12, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });
  });
  return (
    <section ref={root} aria-labelledby="creemos-h" className="section bg-ink">
      <div className="container-x">
        <RiseHeadline as="h2" id="creemos-h" text="Lo que *creemos*." className="h2" />
        <div className="mt-16 space-y-24 md:mt-24 md:space-y-36">
          {BELIEFS.map((b, i) => {
            const flip = i % 2 === 1;
            return (
              <article key={b.quote} className="grid gap-10 md:grid-cols-12 md:items-center">
                <div className={`md:col-span-7 ${flip ? "md:order-2 md:col-start-6" : ""}`}>
                  <span className="rule" aria-hidden="true" />
                  <RiseHeadline as="p" text={b.quote} className="h2 mt-6 text-[clamp(2.4rem,5vw,4.75rem)]" />
                  <p className="lead mt-6">{b.body}</p>
                </div>
                <div data-belief-media className={`${b.media.kind === "reel" ? "md:col-span-4" : "md:col-span-5"} ${flip ? "md:order-1 md:col-start-1" : "md:col-start-9"}`}>
                  {b.media.kind === "reel" ? (
                    <div data-wipe className="mx-auto w-[min(68vw,300px)]" data-cursor-label="Ver">
                      <Reel src={b.media.src} poster={b.media.poster} title={b.media.title} rounded="rounded-[1.25rem]" />
                    </div>
                  ) : (
                    <div data-wipe className="overflow-hidden rounded-[1.25rem]">
                      <AutoVideo src={b.media.src} poster={b.media.poster} label={b.media.title} className="aspect-[4/5] w-full object-cover md:aspect-[3/4]" />
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Bolivia y Paraguay + client index (cream) ───────────────────────── */
function Markets() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => { wipeIn(root.current); });
  return (
    <section ref={root} aria-labelledby="mercados-h" className="theme-light section">
      <div className="container-x">
        <div className="grid gap-12 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <RiseHeadline as="h2" id="mercados-h" text="Bolivia y *Paraguay*." className="h2" />
            <p className="lead mt-6">
              Trabajamos desde Santa Cruz de la Sierra con negocios que juegan en serio: ropa, bienes raíces, arquitectura, salud y eventos.
            </p>
          </div>
          <div data-wipe className="overflow-hidden rounded-[1.25rem] md:col-span-6">
            <AutoVideo src="/media/wide/sofa.mp4" poster="/media/wide/sofa.jpg" label="Diego Avilés y el equipo de Varric en Santa Cruz de la Sierra" className="aspect-[16/10] w-full object-cover" />
          </div>
        </div>

        <ul className="mt-20 border-t border-ink/15 md:mt-28" aria-label="Casos">
          {cases.map((c) => (
            <li key={c.slug} className="border-b border-ink/15">
              <Link to={caseRoute(c.slug)} className="group grid gap-1 py-6 md:grid-cols-12 md:items-baseline md:gap-6 md:py-7">
                <span className="font-display text-[clamp(2.2rem,4.4vw,3.75rem)] uppercase leading-none transition-colors duration-300 group-hover:text-gold-ink md:col-span-5">{c.client}</span>
                <span className="text-[0.95rem] text-[#4a453c] md:col-span-3">{c.industry}</span>
                <span className="flex items-center justify-between gap-4 text-[1rem] font-semibold md:col-span-4">
                  {c.headline.replace(/\*/g, "")}
                  <ArrowIcon className="size-5 shrink-0 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-1.5 group-hover:text-gold-ink" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── Film strip of their reels ───────────────────────── */
function StripItem({ src, title }: { src: string; title: string }) {
  const v = useRef<HTMLVideoElement>(null);
  const on = () => { if (!prefersReducedMotion()) v.current?.play().catch(() => {}); };
  const off = () => v.current?.pause();
  return (
    <li className="shrink-0">
      <ExternalLink href={brand.instagram} data-cursor-label="Ver" onMouseEnter={on} onMouseLeave={off} onFocus={on} onBlur={off}
        className="group block w-[clamp(11rem,19vw,16rem)]">
        <span className="block overflow-hidden rounded-[1rem] bg-ink-3">
          <video ref={v} src={`${src}.mp4`} poster={`${src}.jpg`} muted loop playsInline preload="none" aria-hidden="true"
            className="aspect-[9/16] w-full object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]" />
        </span>
        <span className="mt-3 block text-[0.9rem] font-semibold leading-snug text-bone/85 transition-colors group-hover:text-gold">{title}</span>
      </ExternalLink>
    </li>
  );
}

function Strip() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.fromTo(track.current, { x: () => window.innerWidth * 0.15 }, {
      x: () => -Math.max(0, track.current!.scrollWidth - window.innerWidth * 0.85), ease: "none",
      scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.6, invalidateOnRefresh: true },
    });
  });
  return (
    <section ref={root} aria-labelledby="redes-h" className="overflow-hidden bg-ink py-[clamp(5rem,12vw,9rem)]">
      <div className="px-[clamp(1.25rem,5vw,4rem)]">
        <div className="container-x flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <RiseHeadline as="h2" id="redes-h" text="Así hablamos *en redes*." className="h2 max-w-[11ch]" />
          <ExternalLink href={brand.instagram} className="btn btn-ghost self-start md:self-auto">
            Seguinos en Instagram <ArrowIcon diagonal />
          </ExternalLink>
        </div>
      </div>
      <ul ref={track} className="mt-14 flex gap-4 pl-[clamp(1.25rem,5vw,4rem)] md:mt-20 md:gap-6">
        {STRIP.map((s) => <StripItem key={s.src} {...s} />)}
      </ul>
    </section>
  );
}

export default function Nosotros() {
  return (
    <>
      <Hero />
      <Story />
      <FiftySix />
      <Beliefs />
      <Markets />
      <Strip />
    </>
  );
}
