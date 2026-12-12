// OWNER: services agent. /servicios — "Un sistema. Crecimiento real."
import { useRef } from "react";
import { gsap, prefersReducedMotion, scrollToTarget } from "../lib/motion";
import { useGsap } from "../lib/useIsomorphicGsap";
import { agency } from "../content/cases";
import { AutoVideo, Reel } from "../components/media/Video";
import { CtaClose, MaskLines, useRefreshOnFonts } from "./services/shared";
import PillarsSequence from "./services/PillarsSequence";
import IncludedList from "./services/IncludedList";
import "./services/services.css";

function Hero() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    const tl = gsap.timeline({ delay: 0.25, defaults: { ease: "expo.out" } });
    tl.from(".sh-title .ml-line", { yPercent: 110, rotate: 3, duration: 1.3, stagger: 0.1 })
      .from(".sh-lead > *", { y: 24, opacity: 0, duration: 1, stagger: 0.08 }, 0.4)
      .fromTo(".sh-frame", { clipPath: "inset(30% 8% 0% 8% round 1.5rem)" }, { clipPath: "inset(0% 4% 0% 4% round 1.5rem)", duration: 1.6 }, 0.2)
      .from(".sh-index li", { y: 20, opacity: 0, duration: 0.9, stagger: 0.06 }, 0.9);
    // the frame opens to full bleed as you scroll
    gsap.to(".sh-frame", { clipPath: "inset(0% 0% 0% 0% round 0rem)", ease: "none", immediateRender: false,
      scrollTrigger: { trigger: root.current, start: "top top", end: "+=70%", scrub: true } });
    gsap.fromTo(".sh-frame video", { scale: 1.18, yPercent: -4 }, { scale: 1, yPercent: 4, ease: "none",
      scrollTrigger: { trigger: ".sh-frame", start: "top bottom", end: "bottom top", scrub: true } });
  });
  return (
    <section ref={root} aria-labelledby="servicios-title" className="relative overflow-hidden bg-ink pt-28 md:pt-36">
      <div className="container-x grid gap-10 px-5 md:px-10 lg:grid-cols-12 lg:items-end">
        <h1 id="servicios-title" className="sh-title display lg:col-span-8">
          <MaskLines lines={["Un sistema.", "Crecimiento *real*."]} />
        </h1>
        <div className="sh-lead pb-3 lg:col-span-4">
          <p className="text-xl font-bold leading-snug text-bone md:text-2xl">{agency.positioning}</p>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-mute">
            No te sirve de nada tener un perfil bonito si no te pagás tus cuentas. Te ayudamos a captar clientes para hacer crecer tu negocio mes tras mes.
          </p>
        </div>
      </div>
      <div className="sh-frame relative mt-12 aspect-[4/5] overflow-hidden bg-ink-3 sm:aspect-[16/10] md:mt-16 lg:aspect-[16/8]">
        <AutoVideo src="/media/wide/sofa.mp4" poster="/media/wide/sofa.jpg" label="Diego Avilés, asesor inmobiliario y cliente de Varric, en el sofá rojo"
          className="absolute inset-0 h-full w-full object-cover object-[50%_40%]" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/90 to-transparent" aria-hidden="true" />
        <nav aria-label="Los 4 pilares" className="absolute inset-x-0 bottom-0 px-5 pb-6 md:px-10 md:pb-10">
          <ol className="sh-index container-x grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
            {agency.pillars.map((p, i) => (
              <li key={p.name} className="border-t border-bone/30 pt-3">
                <a href="#pilares" onClick={(e) => { e.preventDefault(); scrollToTarget("#pilares", 0); }} className="group flex min-h-11 items-baseline gap-3 text-bone">
                  <span className="font-display text-3xl leading-none text-gold md:text-4xl">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-sm font-semibold transition-colors group-hover:text-gold-hi md:text-base">{p.name}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}

const manifesto = "Cuando estos 4 pilares trabajan juntos, los resultados dejan de ser suerte y se convierten en un sistema predecible y escalable.";
function Manifesto() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.fromTo(".mf-w", { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: "none",
      scrollTrigger: { trigger: ".mf-text", start: "top 80%", end: "bottom 45%", scrub: true } });
  });
  return (
    <section ref={root} aria-label="Un sistema predecible" className="section theme-light">
      <div className="container-x">
        <p className="mf-text h2 max-w-[22ch] text-balance md:text-[clamp(3rem,6.4vw,6rem)]">
          {manifesto.split(" ").map((w, i) => {
            const gold = /^(predecible|escalable\.)$/.test(w);
            return <span key={i} className={`mf-w ${gold ? "text-gold-ink" : ""}`}>{w}{" "}</span>;
          })}
        </p>
        <p className="mt-10 max-w-md text-[1.05rem] leading-relaxed text-[#4a453c]" data-reveal>
          Framework Varric. Un sistema sólido. Resultados predecibles.
        </p>
      </div>
    </section>
  );
}

function Bailando() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.from(".bl-title .ml-line", { yPercent: 110, duration: 1.3, ease: "expo.out", stagger: 0.09, scrollTrigger: { trigger: ".bl-title", start: "top 80%", once: true } });
    gsap.fromTo(".bl-reel", { clipPath: "inset(100% 0% 0% 0% round 1.75rem)" }, { clipPath: "inset(0% 0% 0% 0% round 1.75rem)", duration: 1.5, ease: "expo.out", scrollTrigger: { trigger: ".bl-reel", start: "top 80%", once: true } });
    gsap.fromTo(".bl-reel-wrap", { y: 80, rotate: 6 }, { y: -80, rotate: -2, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    gsap.fromTo(".svc-strike", { "--strike": 0 }, { "--strike": 1, duration: 0.9, ease: "expo.inOut", scrollTrigger: { trigger: ".svc-strike", start: "top 75%", once: true } });
  });
  return (
    <section ref={root} aria-labelledby="bailar-title" className="section theme-light overflow-hidden">
      <div className="container-x grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <h2 id="bailar-title" className="bl-title h1 text-balance">
            <MaskLines lines={["¿Te pusieron", "a *bailar* para", "que tu negocio", "venda?"]} />
          </h2>
          <div className="mt-10 max-w-xl space-y-5 text-[1.1rem] leading-relaxed text-[#4a453c]" data-reveal>
            <p>Hay negocios que siguen trends y gastan todo su dinero en anuncios que no venden.</p>
            <p className="text-2xl font-bold leading-snug text-ink md:text-3xl">
              El marketing de verdad no se ve <span className="svc-strike">bonito</span>, se mide en <span className="text-gold-ink">ventas</span>.
            </p>
            <p>Marketing serio y resultados reales, eso es Varric.</p>
          </div>
        </div>
        <div className="lg:col-span-4 lg:col-start-9">
          <div className="bl-reel-wrap mx-auto max-w-[20rem]">
            <Reel src="/media/reels/bailando.mp4" poster="/media/reels/bailando.jpg" title="¿Te pusieron a bailar?" className="bl-reel shadow-[0_40px_80px_-40px_#0008]" />
          </div>
        </div>
      </div>
    </section>
  );
}

const months = ["Sep", "Oct", "Nov", "Dic"];
function Temporada() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: ".tp-months", start: "top 80%", end: "bottom 35%", scrub: 0.6 } });
    tl.fromTo(".tp-m", { color: "#3a342a" }, { color: "#f4efe4", stagger: 0.5, duration: 0.5, ease: "none" })
      .fromTo(".tp-bar", { scaleX: 0 }, { scaleX: 1, duration: 2, ease: "none" }, 0)
      .fromTo(".tp-line", { opacity: 0.2 }, { opacity: 1, stagger: 0.6, duration: 0.4 }, 0.2);
    gsap.fromTo(".tp-reel", { clipPath: "inset(0% 0% 100% 0% round 1.75rem)" }, { clipPath: "inset(0% 0% 0% 0% round 1.75rem)", duration: 1.5, ease: "expo.out", scrollTrigger: { trigger: ".tp-reel", start: "top 80%", once: true } });
  });
  return (
    <section ref={root} aria-labelledby="temporada-title" className="section overflow-hidden bg-ink">
      <div className="container-x grid gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="order-2 lg:order-1 lg:col-span-4">
          <div className="mx-auto max-w-[20rem] lg:mx-0">
            <Reel src="/media/reels/temporada.mp4" poster="/media/reels/temporada.jpg" title="Los últimos 4 meses del año" className="tp-reel" />
          </div>
        </div>
        <div className="order-1 lg:order-2 lg:col-span-7 lg:col-start-6">
          <h2 id="temporada-title" className="h2 text-balance">El que no se prepara, <em>regala clientes</em>.</h2>
          <div className="tp-months mt-12" aria-hidden="true">
            <div className="flex justify-between gap-2">
              {months.map((m) => <span key={m} className="tp-m stat text-[clamp(3.5rem,9vw,8.5rem)] uppercase text-bone">{m}</span>)}
            </div>
            <span className="tp-bar mt-3 block h-[3px] origin-left bg-gold" />
          </div>
          <div className="mt-10 space-y-4 text-xl leading-snug md:text-2xl">
            <p className="tp-line font-bold text-bone">Septiembre inicia el ciclo comercial más alto en Bolivia.</p>
            <p className="tp-line font-bold text-bone">Octubre, noviembre y diciembre multiplican las ventas.</p>
            <p className="tp-line font-bold text-gold-hi">El que no se prepara les regala clientes a la competencia.</p>
          </div>
          <p className="mt-8 max-w-lg text-[1.05rem] leading-relaxed text-mute">
            Un sistema no se arma en una semana. Se arma antes de que llegue la temporada, para que cuando llegue, cada dólar ya esté trabajando.
          </p>
        </div>
      </div>
    </section>
  );
}

export default function Servicios() {
  useRefreshOnFonts();
  return (
    <>
      <Hero />
      <PillarsSequence />
      <Manifesto />
      <IncludedList />
      <Bailando />
      <Temporada />
      <CtaClose from="servicios" headline={<MaskLines lines={["Un sistema sólido.", "Resultados *predecibles*."]} />}
        video={{ src: "/media/wide/reunion.mp4", poster: "/media/wide/reunion.jpg" }} />
    </>
  );
}
