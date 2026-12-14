/**
 * How we work — 4 numbered steps (the sequence is the content). Desktop: a sticky media frame on the left crossfades
 * to each step's real footage as you read; step 01 is the founder explaining the 30-minute audit (with sound on demand).
 * A gold line fills down the step list. Mobile: media sits inline with each step.
 */
import { useRef, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../../lib/motion";
import { useGsap } from "../../lib/useIsomorphicGsap";
import { AutoVideo, Reel } from "../../components/media/Video";
import { MaskLines } from "./shared";

const steps: { title: string; tag: string; body: string; media: (inline: boolean) => ReactNode }[] = [
  { title: "Auditoría de 30 minutos", tag: "Gratis",
    body: "Agendás una reunión. Hacemos una auditoría total de tu cuenta en 30 minutos máximo: qué está fallando, qué podés cambiar y qué tenés que dejar de hacer. Si todo te hace sentido y vemos que podemos ayudarte, empezamos.",
    media: () => <Reel src="/media/reels/auditoria-30min.mp4" poster="/media/reels/auditoria-30min.jpg" title="Así es la auditoría de 30 minutos" className="h-full" /> },
  { title: "Plan y creativos", tag: "Estrategia y producción",
    body: "Analizamos el negocio completo y armamos una estrategia personalizada: la oferta, la estructura de campañas, la medición y los primeros videos. Conectamos WhatsApp y Akira.",
    media: () => <AutoVideo src="/media/loops/oficina.mp4" poster="/media/stills/svc-loop-oficina.jpg" label="Nuestro fundador en la oficina" className="h-full w-full object-cover" /> },
  { title: "Lanzamiento y validación", tag: "Hasta llegar a 1:3",
    body: "Lanzamos, medimos y cortamos lo que no vende hasta que la cuenta recupere 3 por cada 1. Ese es el piso. Antes de eso no se escala.",
    media: () => <AutoVideo src="/media/loops/ads-manager.mp4" poster="/media/stills/svc-loop-ads-manager.jpg" label="Resultados en el Administrador de Anuncios" className="h-full w-full object-cover" /> },
  { title: "Escalado con datos", tag: "Recién ahí",
    body: "Con el 1:3 validado, subimos el presupuesto por etapas. Cada aumento se justifica con ventas, no con intuición. Los datos guían. Nosotros optimizamos.",
    media: () => <img src="/media/stills/svc-lions-tablero.jpg" alt="Tablero de ventas de LIONS: Bs 7.316 en ventas en un día" loading="lazy" className="h-full w-full object-cover object-top" /> },
];

export default function ProcessTimeline() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGsap(root, () => {
    gsap.utils.toArray<HTMLElement>(".pt-step").forEach((step, i) => {
      ScrollTrigger.create({ trigger: step, start: "top 55%", end: "bottom 55%", onToggle: (self) => { if (self.isActive) setActive(i); } });
    });
    if (prefersReducedMotion()) return;
    gsap.from(".pt-head .ml-line", { yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: ".pt-head", start: "top 80%", once: true } });
    gsap.fromTo(".pt-fill", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".pt-list", start: "top 55%", end: "bottom 55%", scrub: 0.4 } });
    gsap.utils.toArray<HTMLElement>(".pt-step").forEach((step) => {
      gsap.timeline({ scrollTrigger: { trigger: step, start: "top 75%", once: true } })
        .fromTo(step.querySelector(".pt-num"), { yPercent: 105 }, { yPercent: 0, duration: 1.1, ease: "expo.out" })
        .fromTo(step.querySelector(".pt-rule"), { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "expo.out" }, 0.2)
        .fromTo(step.querySelectorAll(".pt-in"), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.07 }, 0.15);
    });
  });

  return (
    <section ref={root} aria-labelledby="proceso-title" className="section bg-ink">
      <div className="container-x">
        <h2 id="proceso-title" className="pt-head h1 max-w-[14ch]"><MaskLines lines={["Primero validamos.", "*Después* escalamos."]} /></h2>

        <div className="mt-16 grid gap-12 md:mt-24 lg:grid-cols-12 lg:gap-10">
          {/* sticky media (desktop) */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-24">
              <div className="relative mx-auto aspect-[9/16] max-h-[calc(100svh-8rem)] overflow-hidden rounded-[1.75rem] bg-ink-3">
                {steps.map((s, i) => (
                  <div key={s.title} className={`absolute inset-0 transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)] ${active === i ? "z-[1] scale-100 opacity-100" : "pointer-events-none scale-[1.04] opacity-0"}`}
                    aria-hidden={active === i ? undefined : true}>
                    {s.media(false)}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <ol className="pt-list relative lg:col-span-6 lg:col-start-7">
            <span className="absolute bottom-0 left-0 top-0 w-px bg-line" aria-hidden="true" />
            <span className="pt-fill absolute bottom-0 left-0 top-0 w-[2px] origin-top bg-gold" aria-hidden="true" />
            {steps.map((s, i) => (
              <li key={s.title} className={`pt-step relative pb-20 pl-8 last:pb-0 md:pl-12 lg:min-h-[62svh] ${active === i ? "" : "lg:[&_.pt-body]:opacity-55"}`}>
                <p className="overflow-hidden" aria-hidden="true"><span className="pt-num stat block text-[clamp(5rem,9vw,8rem)] text-bone">{String(i + 1).padStart(2, "0")}</span></p>
                <span className="pt-rule rule mt-2 origin-left" aria-hidden="true" />
                <div className="pt-body transition-opacity duration-500">
                  <h3 className="pt-in h3 mt-6">{s.title}<span className="text-gold">.</span></h3>
                  <p className="pt-in mt-2 text-sm font-bold uppercase tracking-[0.08em] text-gold">{s.tag}</p>
                  <p className="pt-in mt-5 max-w-[48ch] text-[1.05rem] leading-relaxed text-mute">{s.body}</p>
                </div>
                <div className="pt-in mt-8 max-w-[18rem] overflow-hidden rounded-[1.4rem] bg-ink-3 lg:hidden">
                  <div className="aspect-[9/16]">{s.media(true)}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
