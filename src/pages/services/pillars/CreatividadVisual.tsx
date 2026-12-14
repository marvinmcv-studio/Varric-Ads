/**
 * Pillar 02 · Creatividad — a coverflow of real short vertical creatives (LIONS try-on content + Varric's own reels).
 * Enter: a rapid hard-cut montage in the front frame, then the fan opens. While active, the fan rotates every few seconds
 * and only the front card plays.
 */
import { useEffect, useState } from "react";
import { gsap, prefersReducedMotion } from "../../../lib/motion";
import { PlayWhen } from "./media";

const cards = [
  { img: "/media/stills/svc-lions-tryon.jpg", label: "LIONS", note: "De fotos estáticas a video que transmite identidad." },
  { src: "/media/reels/bailando.mp4", img: "/media/reels/bailando.jpg", label: "Varric", note: "¿Te pusieron a bailar para que tu negocio venda?" },
  { img: "/media/stills/svc-lions-gym.jpg", label: "LIONS", note: "La prenda en movimiento, con personalidad." },
  { src: "/media/reels/no-decoradora.mp4", img: "/media/reels/no-decoradora.jpg", label: "Varric", note: "No somos una agencia decoradora." },
  { src: "/media/reels/56-dias.mp4", img: "/media/reels/56-dias.jpg", label: "Varric", note: "12 clientes nuevos en 56 días." },
] as const;

// slot → transform (0 = front). Cards travel right → center → left.
const slots = [
  { x: 0, r: 0, s: 1, z: 5, o: 1 },
  { x: 46, r: 7, s: 0.84, z: 4, o: 0.92 },
  { x: 82, r: 12, s: 0.68, z: 2, o: 0.6 },
  { x: -82, r: -12, s: 0.68, z: 1, o: 0.6 },
  { x: -46, r: -7, s: 0.84, z: 3, o: 0.92 },
];

export default function CreatividadVisual({ active }: { active: boolean }) {
  const [front, setFront] = useState(0);
  useEffect(() => {
    if (!active || prefersReducedMotion()) return;
    const t = window.setInterval(() => setFront((f) => (f + 1) % cards.length), 3200);
    return () => window.clearInterval(t);
  }, [active]);
  const n = cards.length;
  const current = cards[front];

  return (
    <figure className="cv relative mx-auto w-full max-w-[44rem]" aria-label="Creativos reales en video vertical: contenido de LIONS y de Varric">
      <div className="cv-fan relative mx-auto aspect-[4/3.6] w-full">
        {cards.map((c, i) => {
          const slot = slots[(i - front + n) % n];
          return (
            <div key={i} className="cv-card absolute left-1/2 top-0 w-[38%] transition-[transform,opacity] duration-[1100ms] ease-[var(--ease-out-expo)]"
              style={{ transform: `translateX(-50%) translateX(${slot.x}%) rotate(${slot.r}deg) scale(${slot.s})`, zIndex: slot.z, opacity: slot.o, transformOrigin: "50% 90%" }}>
              <div className="cv-in relative overflow-hidden rounded-[1.1rem] bg-ink-3 shadow-[0_30px_60px_-28px_#000]">
                {"src" in c
                  ? <PlayWhen active={active && slot.z === 5} src={c.src} poster={c.img} className="block aspect-[9/16] w-full object-cover" />
                  : <img src={c.img} alt="" loading="lazy" className="block aspect-[9/16] w-full object-cover" />}
                <span className="absolute left-2.5 top-2.5 rounded-full bg-ink/75 px-2.5 py-1 text-[0.7rem] font-bold uppercase tracking-[0.08em] text-bone backdrop-blur-sm">{c.label}</span>
              </div>
            </div>
          );
        })}
        {/* rapid montage layer over the front frame (enter only) */}
        <div className="cv-montage pointer-events-none absolute left-1/2 top-0 z-10 w-[38%] -translate-x-1/2 overflow-hidden rounded-[1.1rem]" aria-hidden="true" style={{ visibility: "hidden" }}>
          {[...cards, ...cards].map((c, i) => (
            <img key={i} src={c.img} alt="" className="cv-cut absolute inset-0 aspect-[9/16] w-full object-cover opacity-0" />
          ))}
          <div className="aspect-[9/16] w-full" />
        </div>
      </div>
      <figcaption className="mx-auto mt-6 flex max-w-md items-baseline justify-center gap-3 text-center text-sm" aria-live="off">
        <span className="font-bold uppercase tracking-[0.08em] text-gold">{current.label}</span>
        <span className="text-mute">{current.note}</span>
      </figcaption>
    </figure>
  );
}

export function buildCreatividad(el: HTMLElement) {
  const q = gsap.utils.selector(el);
  const montage = q(".cv-montage")[0];
  const cuts = q(".cv-cut");
  const tl = gsap.timeline({ paused: true });
  tl.set(montage, { visibility: "visible" })
    .fromTo(montage, { clipPath: "inset(50% 0% 50% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "expo.out" });
  cuts.forEach((c, i) => { tl.set(c, { opacity: 1 }, 0.25 + i * 0.11); });
  tl.fromTo(q(".cv-in"), { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: "expo.out", stagger: { each: 0.06, from: "center" } }, 0.4)
    .to(montage, { opacity: 0, duration: 0.35, ease: "power1.out" }, 0.25 + cuts.length * 0.11)
    .set(montage, { visibility: "hidden", opacity: 1 })
    .set(cuts, { opacity: 0 });
  return tl;
}
