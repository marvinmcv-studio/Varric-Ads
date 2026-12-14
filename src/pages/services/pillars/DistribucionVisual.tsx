/**
 * Pillar 03 · Distribución — the same offer, live in three feeds: Facebook, Instagram Reels and TikTok.
 * Phone-like feed UIs (HTML/CSS) cycle real Varric reels, each marked "Patrocinado", each ending in a WhatsApp message CTA.
 */
import { gsap } from "../../../lib/motion";
import { Icon } from "../shared";
import { Playlist } from "./media";

const r = (n: string) => ({ src: `/media/reels/${n}.mp4`, poster: `/media/reels/${n}.jpg` });
const lists = {
  facebook: [{ src: "/media/wide/reunion.mp4", poster: "/media/wide/reunion.jpg" }, { src: "/media/wide/sofa.mp4", poster: "/media/wide/sofa.jpg" }],
  instagram: [r("no-decoradora"), r("temporada"), r("56-dias")],
  tiktok: [r("bailando"), r("fundador")],
};

function Handle({ dark = false }: { dark?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <img src="/media/logo-avatar.jpg" alt="" className="size-7 shrink-0 rounded-full object-cover ring-1 ring-gold/60" />
      <div className="min-w-0 leading-tight">
        <p className={`truncate text-[0.72rem] font-bold ${dark ? "text-bone" : "text-ink"}`}>varric.ads</p>
        <p className={`text-[0.62rem] font-medium ${dark ? "text-bone/75" : "text-[#5d574c]"}`}>Patrocinado</p>
      </div>
    </div>
  );
}

function MessageBar({ label = "Enviar mensaje de WhatsApp", tone = "light" }: { label?: string; tone?: "light" | "dark" }) {
  return (
    <div className={`dv-cta flex items-center justify-between gap-2 px-3 py-2 text-[0.68rem] font-bold ${tone === "light" ? "bg-[#ece6da] text-ink" : "bg-bone/15 text-bone backdrop-blur-sm"}`}>
      <span className="truncate">{label}</span>
      <Icon name="arrow" className="size-3.5 shrink-0" />
    </div>
  );
}

export default function DistribucionVisual({ active }: { active: boolean }) {
  return (
    <figure className="dv relative mx-auto aspect-[4/5] w-full max-w-[44rem] sm:aspect-[6/5]" aria-label="Un mismo anuncio patrocinado en Facebook, Instagram y TikTok">
      {/* Facebook feed post */}
      <div className="dv-phone dv-fb absolute left-0 top-[16%] z-[1] hidden w-[34%] sm:block -rotate-[5deg]">
        <div className="overflow-hidden rounded-[1.3rem] border-[5px] border-ink bg-[#fbf8f2] shadow-[0_30px_60px_-30px_#0008]">
          <div className="flex items-center justify-between px-2.5 py-2"><Handle /><Icon name="more" className="size-4 text-ink" /></div>
          <p className="px-2.5 pb-2 text-[0.64rem] leading-snug text-ink">Dejá de gastar en improvisación. Comenzá a invertir en resultados.</p>
          <Playlist active={active} items={lists.facebook} className="block aspect-square w-full object-cover" />
          <MessageBar label="Enviar mensaje" />
          <div className="flex justify-around py-2 text-ink/80"><Icon name="heart" className="size-4" /><Icon name="comment" className="size-4" /><Icon name="share" className="size-4" /></div>
        </div>
        <p className="mt-3 text-center text-xs font-bold uppercase tracking-[0.1em] text-[#5d574c]">Facebook</p>
      </div>

      {/* Instagram reel (hero phone) */}
      <div className="dv-phone dv-ig absolute left-[3%] top-0 z-[3] w-[56%] sm:left-1/2 sm:w-[40%] sm:-translate-x-1/2">
        <div className="relative overflow-hidden rounded-[1.8rem] border-[6px] border-ink bg-ink shadow-[0_40px_80px_-30px_#000a]">
          <Playlist active={active} items={lists.instagram} every={7000} className="block aspect-[9/17] w-full object-cover" />
          <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-ink/70 to-transparent p-3"><Handle dark /><Icon name="more" className="size-4 text-bone" /></div>
          <div className="absolute bottom-[4.25rem] right-2.5 flex flex-col items-center gap-3.5 text-bone"><Icon name="heart" /><Icon name="comment" /><Icon name="send" /><Icon name="bookmark" /></div>
          <div className="absolute inset-x-0 bottom-0"><MessageBar tone="dark" /></div>
        </div>
        <p className="mt-3 text-center text-xs font-bold uppercase tracking-[0.1em] text-[#5d574c]">Instagram</p>
      </div>

      {/* TikTok */}
      <div className="dv-phone dv-tt absolute right-0 top-[12%] z-[2] w-[46%] sm:w-[33%] rotate-[5deg]">
        <div className="relative overflow-hidden rounded-[1.5rem] border-[5px] border-ink bg-ink shadow-[0_30px_60px_-30px_#0009]">
          <Playlist active={active} items={lists.tiktok} every={8000} className="block aspect-[9/17] w-full object-cover" />
          <div className="absolute bottom-16 right-2 flex flex-col items-center gap-3 text-bone"><Icon name="heart" className="size-5" /><Icon name="comment" className="size-5" /><Icon name="share" className="size-5" /></div>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent px-2.5 pb-2 pt-6">
            <Handle dark />
            <p className="mt-1.5 flex items-center gap-1.5 text-[0.6rem] text-bone/80"><Icon name="music" className="size-3" /> Sonido original · varric.ads</p>
            <div className="mt-2 rounded-md bg-gold px-2 py-1.5 text-center text-[0.66rem] font-bold text-ink">Enviar mensaje</div>
          </div>
        </div>
        <p className="mt-3 text-center text-xs font-bold uppercase tracking-[0.1em] text-[#5d574c]">TikTok</p>
      </div>
    </figure>
  );
}

export function buildDistribucion(el: HTMLElement) {
  const q = gsap.utils.selector(el);
  return gsap.timeline({ paused: true, defaults: { ease: "expo.out" } })
    .fromTo(q(".dv-ig"), { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.3 })
    .fromTo(q(".dv-fb"), { xPercent: 40, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.3 }, 0.2)
    .fromTo(q(".dv-tt"), { xPercent: -40, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.3 }, 0.28)
    .fromTo(q(".dv-cta"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, stagger: 0.12 }, 0.8);
}
