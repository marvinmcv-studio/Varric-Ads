/**
 * Pillar 01 · Oferta — our own offer, built like their carousel's black box: the 30-minute audit as a "product".
 * The founder's audit reel peeks from behind the box. `buildOferta` returns the paused enter timeline.
 */
import { gsap } from "../../../lib/motion";
import VMark from "../../../components/brand/VMark";
import { Icon } from "../shared";
import { PlayWhen } from "./media";

const checks = ["Qué está fallando.", "Qué podés cambiar.", "Qué tenés que dejar de hacer."];

export default function OfertaVisual({ active }: { active: boolean }) {
  return (
    <figure className="ov relative mx-auto aspect-[5/4] w-full max-w-[40rem]" aria-label="Nuestra propia oferta: auditoría total de tu cuenta en 30 minutos, gratis">
      {/* founder reel, tilted behind the box */}
      <div className="ov-reel absolute right-[2%] top-[-4%] w-[34%] rotate-[5deg] overflow-hidden rounded-[1.1rem] bg-ink-3 shadow-[0_30px_60px_-30px_#0009]">
        <PlayWhen active={active} src="/media/reels/auditoria-30min.mp4" poster="/media/reels/auditoria-30min.jpg" className="aspect-[9/16] w-full object-cover" />
      </div>

      {/* the offer box */}
      <div className="ov-box absolute bottom-0 left-0 w-[78%] rounded-[1.4rem] bg-ink p-[clamp(1.25rem,3vw,2.25rem)] text-bone shadow-[0_40px_80px_-40px_#000c]">
        <div className="flex items-start justify-between gap-4">
          <VMark className="h-7 w-auto text-gold" strokeWidth={5} />
          <span className="ov-stamp rotate-[-6deg] rounded-full border-2 border-gold px-4 py-1 font-display text-2xl leading-none tracking-wide text-gold">Gratis</span>
        </div>
        <p className="mt-6 font-display text-[clamp(1.9rem,3.4vw,3rem)] uppercase leading-[0.92]">Auditoría total<br />de tu <em className="not-italic text-gold">cuenta</em>.</p>
        <div className="mt-5 flex items-end gap-4">
          <span className="ov-num stat text-[clamp(4.5rem,8vw,7rem)] text-gold">30</span>
          <span className="pb-3 text-sm font-semibold uppercase leading-tight tracking-[0.08em] text-mute">minutos<br />máximo</span>
        </div>
        <span className="ov-rule rule mt-3 origin-left" aria-hidden="true" />
        <ul className="mt-5 space-y-2.5">
          {checks.map((c) => (
            <li key={c} className="ov-check flex items-center gap-3 text-[clamp(0.95rem,1.2vw,1.1rem)] font-semibold">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-gold text-ink"><Icon name="check" className="size-4" /></span>
              {c}
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}

export function buildOferta(el: HTMLElement) {
  const q = gsap.utils.selector(el);
  const num = q(".ov-num")[0] as HTMLElement | undefined;
  const n = { v: 0 };
  return gsap.timeline({ paused: true, defaults: { ease: "expo.out" } })
    .fromTo(q(".ov-box"), { yPercent: 18, rotateX: 18, opacity: 0, transformPerspective: 900 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 1.3 })
    .fromTo(q(".ov-reel"), { yPercent: 30, rotate: 9, opacity: 0 }, { yPercent: 0, rotate: 0, opacity: 1, duration: 1.4 }, 0.15)
    .fromTo(n, { v: 0 }, { v: 30, duration: 1.2, ease: "power3.out", onUpdate: () => { if (num) num.textContent = String(Math.round(n.v)); } }, 0.35)
    .fromTo(q(".ov-rule"), { scaleX: 0 }, { scaleX: 1, duration: 0.9 }, 0.5)
    .fromTo(q(".ov-check"), { x: -18, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, stagger: 0.14 }, 0.6)
    .fromTo(q(".ov-stamp"), { scale: 1.8, rotate: -14, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.7, ease: "back.out(2.2)" }, 1.05);
}
