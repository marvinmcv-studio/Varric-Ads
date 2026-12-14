/**
 * Presentation-only config per case (media choices and layout variants). Facts, numbers and quotes live in
 * src/content/cases.ts — nothing here states a number. Stills under /media/stills/caso-* are frames extracted
 * from Varric's own published reels (see docs/RESEARCH.md source map).
 */
import { cases, type CaseStudy } from "../../content/cases";

export interface Still { src: string; alt: string; ratio: string }

export interface CasePresentation {
  /** Gallery panel on /casos: "wide" = 16:9 frame with caption below, "tall" = 4:5 frame with caption beside. */
  panel: { kind: "wide" | "tall"; image: string; video: string; alt: string; crop?: boolean; /** a carousel slide with baked-in text: show whole, no parallax crop */ slide?: boolean };
  /** Detail hero: full-bleed wide video, or a composed layout (blurred backdrop + vertical reel + overlapping still). */
  hero: { kind: "wide"; crop?: boolean; /** object-position on portrait screens (Tailwind class literal) */ focus?: string } | { kind: "composed"; backdrop: string; still?: Still };
  /** Images interleaved in "El problema." / "Lo que hicimos." */
  story: Still[];
  /** How cases.ts `media.images` are shown: LIONS slides as a parallax stack, Cecilia's 360px carousel as a framed strip. */
  gallery?: "stack" | "strip";
}

const p: Record<string, CasePresentation> = {
  lions: {
    panel: { kind: "tall", image: "/media/cases/lions-4.jpg", video: "/media/reels/lions-resultados.mp4", alt: "Slide de resultados de LIONS: de 5 a 56 ventas diarias", slide: true },
    hero: { kind: "composed", backdrop: "/media/cases/lions-1.jpg", still: { src: "/media/cases/lions-5.jpg", alt: "Tablero de ventas de LIONS con Bs 7.316 en un día", ratio: "1086 / 1432" } },
    story: [{ src: "/media/cases/lions-1.jpg", alt: "Perfil de Instagram de LIONS: una marca establecida", ratio: "1092 / 1440" }],
    gallery: "stack",
  },
  "diego-aviles": {
    panel: { kind: "wide", image: "/media/wide/sofa.jpg", video: "/media/wide/sofa.mp4", alt: "Diego Avilés junto al equipo de Varric en el sofá rojo" },
    hero: { kind: "wide", focus: "max-md:object-[27%_50%]" },
    story: [
      { src: "/media/stills/caso-diego-urubo.jpg", alt: "Vista aérea de un desarrollo inmobiliario en Santa Cruz de la Sierra", ratio: "720 / 412" },
      { src: "/media/stills/caso-diego-sofa.jpg", alt: "Diego Avilés junto al equipo de Varric", ratio: "720 / 780" },
    ],
  },
  "cecilia-ortiz": {
    panel: { kind: "wide", image: "/media/wide/reunion.jpg", video: "/media/wide/reunion.mp4", alt: "Cecilia Ortiz en reunión con el equipo de Varric", crop: true },
    hero: { kind: "wide", crop: true, focus: "max-md:object-[24%_50%]" },
    story: [
      { src: "/media/stills/caso-ortiz-obra-1.jpg", alt: "Proyectos de Ortiz Arquitectura & Construcción: local comercial", ratio: "900 / 1600" },
      { src: "/media/stills/caso-ortiz-obra-2.jpg", alt: "Proyectos de Ortiz Arquitectura & Construcción: interiores", ratio: "900 / 1600" },
    ],
    gallery: "strip",
  },
  dinat: {
    panel: { kind: "tall", image: "/media/stills/caso-dinat-ads.jpg", video: "/media/reels/dinat.mp4", alt: "Administrador de Anuncios de DINAT: columna de clientes potenciales" },
    hero: { kind: "composed", backdrop: "/media/stills/caso-dinat-ads.jpg" },
    story: [{ src: "/media/stills/caso-dinat-ads.jpg", alt: "Administrador de Anuncios de DINAT: clientes potenciales y costo por cliente", ratio: "900 / 1600" }],
  },
  "the-groove-temple": {
    panel: { kind: "tall", image: "/media/stills/caso-groove-publico.jpg", video: "/media/reels/groove.mp4", alt: "Público en un evento de The Groove Temple" },
    hero: { kind: "composed", backdrop: "/media/stills/caso-groove-publico.jpg", still: { src: "/media/stills/caso-groove-497.jpg", alt: "Panel de ventas: 497 de 743 entradas se vendieron solas por la web", ratio: "900 / 1600" } },
    story: [
      { src: "/media/stills/caso-groove-publico.jpg", alt: "Público en un evento de The Groove Temple", ratio: "900 / 1600" },
      { src: "/media/stills/caso-groove-497.jpg", alt: "Panel de ventas: 497 de 743 entradas se vendieron solas por la web", ratio: "900 / 1600" },
    ],
  },
};

export const presentation = (slug: string): CasePresentation => p[slug];

export const nextCase = (c: CaseStudy): CaseStudy => cases[(cases.indexOf(c) + 1) % cases.length];
