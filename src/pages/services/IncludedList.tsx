/**
 * What's included — an editorial index, not icon cards. Each service is a row: big Bebas name, what it is, and the
 * real case that proves it. On pointer devices a framed still of that case follows the cursor while hovering a row.
 */
import { useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "../../lib/motion";
import { useGsap } from "../../lib/useIsomorphicGsap";
import { getCase } from "../../content/cases";
import { caseRoute } from "../../router/routes";
import { TextLink, MaskLines } from "./shared";

const lions = getCase("lions")!, diego = getCase("diego-aviles")!, groove = getCase("the-groove-temple")!, dinat = getCase("dinat")!;
const metric = (c: typeof lions, i: number) => `${c.metrics[i].value} ${c.metrics[i].label}`;

const items: { name: string; sub?: string; what: string; data?: string; link?: { to: string; label: string }; preview: string }[] = [
  { name: "Meta Ads", sub: "Facebook + Instagram",
    what: "Estructura y programación de campañas pensadas para mensajes, visitas y ventas. Con Meta Andromeda buscamos compradores con mayor intención.",
    data: `${metric(diego, 0)} · ${metric(diego, 1)}`, link: { to: caseRoute(diego.slug), label: `Caso ${diego.client}` }, preview: "/media/wide/sofa.jpg" },
  { name: "TikTok Ads",
    what: "El mismo sistema en TikTok: video vertical corto, la oferta correcta y cada campaña medida por mensajes y ventas.",
    preview: "/media/reels/bailando.jpg" },
  { name: "Creativos", sub: "Video vertical corto",
    what: "Contenido que captura la atención, comunica el valor y genera deseo. Con LIONS pasamos de fotos estáticas a video que transmite identidad.",
    data: `${metric(lions, 0)} · ${lions.metrics[0].note}`, link: { to: caseRoute(lions.slug), label: `Caso ${lions.client}` }, preview: "/media/stills/svc-lions-tryon.jpg" },
  { name: "WhatsApp + Akira", sub: "Embudos de conversación",
    what: "Cada anuncio termina en una conversación. Akira, nuestra recepcionista con IA, responde cada mensaje en segundos, califica y agenda. 24/7.",
    data: `${metric(lions, 3)} · ${lions.metrics[3].note}`, link: { to: "/akira", label: "Conocé a Akira" }, preview: "/media/cases/lions-5.jpg" },
  { name: "Píxel + API de Conversiones",
    what: "Instalamos y verificamos la medición de punta a punta, para que Meta aprenda quién te compra y salga a buscar más gente como esa.",
    data: `${groove.metrics[1].value} entradas ${groove.metrics[1].label}`, link: { to: caseRoute(groove.slug), label: `Caso ${groove.client}` }, preview: "/media/reels/groove.jpg" },
  { name: "Reportes por ventas", sub: "No por likes",
    what: "Te mostramos lo que paga tus cuentas: mensajes, ventas y costo por resultado. Sin métricas de vanidad.",
    data: `${metric(dinat, 0)} · ${dinat.metrics[1].value} ${dinat.metrics[1].label}`, link: { to: caseRoute(dinat.slug), label: `Caso ${dinat.client}` }, preview: "/media/reels/dinat.jpg" },
  { name: "Escalar después del 1:3",
    what: "Subimos el presupuesto solo cuando la cuenta recupera 3 por cada 1. Antes de eso, escalar solo agranda el problema.",
    link: { to: "/metodo", label: "La Regla 1‑3" }, preview: "/media/reels/regla-1-3.jpg" },
];

export default function IncludedList() {
  const root = useRef<HTMLElement>(null);
  const [preview, setPreview] = useState(items[0].preview);
  const mover = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null);

  useGsap(root, () => {
    if (prefersReducedMotion()) return;
    gsap.from(".inc-head .ml-line", { yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: ".inc-head", start: "top 80%", once: true } });
    gsap.utils.toArray<HTMLElement>(".inc-row").forEach((row) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 88%", once: true } });
      tl.fromTo(row.querySelector(".inc-line"), { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "expo.out" })
        .fromTo(row.querySelectorAll(".inc-in"), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "expo.out", stagger: 0.07 }, 0.1);
    });
    const pv = root.current?.querySelector(".inc-preview");
    if (pv && window.matchMedia("(hover: hover)").matches) {
      mover.current = { x: gsap.quickTo(pv, "x", { duration: 0.6, ease: "power3" }), y: gsap.quickTo(pv, "y", { duration: 0.6, ease: "power3" }) };
    }
  });

  const show = (src: string, on: boolean) => {
    if (!mover.current) return;
    if (on) setPreview(src);
    gsap.to(".inc-preview", { opacity: on ? 1 : 0, scale: on ? 1 : 0.85, rotate: on ? -4 : 0, duration: 0.5, ease: "expo.out", overwrite: "auto" });
  };
  const move = (e: React.PointerEvent) => { mover.current?.x(e.clientX + 28); mover.current?.y(e.clientY - 120); };

  return (
    <section ref={root} aria-labelledby="incluye-title" className="section bg-ink" onPointerMove={move}>
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <h2 id="incluye-title" className="inc-head h1 lg:col-span-8"><MaskLines lines={["Todo el sistema.", "*Medido en ventas.*"]} /></h2>
          <p className="lead lg:col-span-4" data-reveal>
            En Varric no lanzamos anuncios genéricos: analizamos tu negocio y construimos una estrategia personalizada. Armamos campañas para empresas que juegan en serio.
          </p>
        </div>

        <ul className="mt-16 md:mt-24">
          {items.map((it) => (
            <li key={it.name} className="inc-row group relative py-8 md:py-10"
              onPointerEnter={() => show(it.preview, true)} onPointerLeave={() => show(it.preview, false)}>
              <span className="inc-line absolute inset-x-0 top-0 h-px origin-left bg-line" aria-hidden="true" />
              <div className="grid gap-4 md:grid-cols-12 md:gap-8">
                <h3 className="inc-in md:col-span-5">
                  <span className="block font-display text-[clamp(2.4rem,5vw,4.5rem)] uppercase leading-[0.9] transition-colors duration-500 group-hover:text-gold">{it.name}</span>
                  {it.sub && <span className="mt-2 block text-sm font-semibold text-mute">{it.sub}</span>}
                </h3>
                <p className="inc-in text-[1.05rem] leading-relaxed text-mute md:col-span-4">{it.what}</p>
                <div className="inc-in md:col-span-3 md:text-right">
                  {it.data && <p className="text-sm font-semibold text-bone">{it.data}</p>}
                  {it.link && <TextLink to={it.link.to} className="text-sm text-gold-hi decoration-gold">{it.link.label}</TextLink>}
                </div>
              </div>
            </li>
          ))}
        </ul>
        <span className="block h-px bg-line" aria-hidden="true" />
      </div>
      <div className="inc-preview w-44 overflow-hidden rounded-xl bg-ink-3 shadow-[0_30px_60px_-20px_#000]" aria-hidden="true">
        <img src={preview} alt="" className="aspect-[9/14] w-full object-cover" />
      </div>
    </section>
  );
}
