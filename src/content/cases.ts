/**
 * Verified case studies (source: docs/RESEARCH.md — Varric's own published posts). Shared by Home, /casos,
 * /casos/:slug, /servicios and Akira. Never add numbers that are not in RESEARCH.md.
 */
export interface CaseMetric { value: string; label: string; note?: string }
export interface CaseStudy {
  slug: string;
  client: string;
  industry: string;
  city?: string;
  headline: string;          // condensed display headline, *gold* accent, ends with a period
  summary: string;           // one-line outcome
  problem: string[];
  actions: string[];
  metrics: CaseMetric[];     // first metric is the hero number
  quote?: { text: string; by: string };
  closing?: string;
  media: {
    reel?: { src: string; poster: string; title: string };
    loop?: string;           // silent ambient loop (vertical)
    wide?: { src: string; poster: string }; // 16:9 silent crop
    images?: { src: string; alt: string }[];
  };
  table?: { caption: string; head: string[]; rows: { label: string; cells: string[] }[] };
}

export const cases: CaseStudy[] = [
  {
    slug: "lions",
    client: "LIONS",
    industry: "Ropa y streetwear",
    headline: "De 5 a *56 ventas* por día.",
    summary: "Más de Bs 7.000 en ventas diarias con prendas desde Bs 199.",
    problem: [
      "Marca establecida con el mismo problema que la mayoría de las tiendas de ropa: vendían prendas, no construían una marca.",
      "No era el producto. No era el precio.",
      "Faltaba una personalidad que diferenciara a LIONS y un sistema que hiciera volver a los clientes.",
    ],
    actions: [
      "Cambiamos la forma de presentar las prendas: de fotos estáticas a contenido dinámico que transmite identidad.",
      "Dejamos atrás la segmentación tradicional y aplicamos el sistema de distribución de Meta Andromeda para encontrar compradores con mayor intención.",
    ],
    metrics: [
      { value: "56", label: "ventas por día", note: "antes: 5" },
      { value: "−84%", label: "costo por compra", note: "Bs 488,70 → Bs 76,71 (calculado)" },
      { value: "Bs 7.000+", label: "en ventas por día" },
      { value: "3.062", label: "conversaciones de WhatsApp", note: "a Bs 1,40 cada una" },
    ],
    table: {
      caption: "Captura del Administrador de Anuncios: dos períodos de la cuenta de LIONS.",
      head: ["Importe gastado", "Conversaciones", "Costo por conversación", "Compras", "Costo por compra"],
      rows: [
        { label: "Antes", cells: ["Bs 2.443,49", "1.697", "Bs 1,44", "5", "Bs 488,70"] },
        { label: "Con Varric", cells: ["Bs 4.295,50", "3.062", "Bs 1,40", "56", "Bs 76,71"] },
      ],
    },
    closing: "No basta con tener buenas prendas. Las ventas fueron la consecuencia. La estrategia fue la diferencia.",
    media: {
      reel: { src: "/media/reels/lions-resultados.mp4", poster: "/media/reels/lions-resultados.jpg", title: "Resultados de LIONS en el Administrador de Anuncios" },
      images: [
        { src: "/media/cases/lions-3.jpg", alt: "Contenido dinámico de LIONS: prueba de prendas en video" },
        { src: "/media/cases/lions-4.jpg", alt: "Tabla de resultados de LIONS: de 5 a 56 compras" },
        { src: "/media/cases/lions-5.jpg", alt: "Tablero de ventas de LIONS con Bs 7.316 en un día" },
      ],
    },
  },
  {
    slug: "diego-aviles",
    client: "Diego Avilés",
    industry: "Bienes raíces · Royal State",
    city: "Santa Cruz de la Sierra",
    headline: "20 cierres y *US$500.000* en 4 meses.",
    summary: "Más leads, de mejor calidad, y más visitas para un asesor inmobiliario.",
    problem: ["Un asesor inmobiliario que necesitaba más leads calificados y más visitas, no más curiosos."],
    actions: ["Estructura y programación de campañas de Meta Ads enfocadas en leads de calidad y visitas."],
    metrics: [
      { value: "20", label: "cierres confirmados" },
      { value: "US$500K+", label: "ingresados a la empresa" },
      { value: "4", label: "meses trabajando juntos" },
    ],
    quote: { text: "La disposición que ustedes han tenido para la estructura y programación de mis campañas ha ayudado a conseguir mayores leads, de mejor calidad, y mayores visitas.", by: "Diego Avilés, asesor inmobiliario" },
    closing: "Hoy Diego trabaja como bróker con nuevos asesores. El objetivo: replicar el mismo formato con todo su equipo.",
    media: {
      reel: { src: "/media/reels/diego.mp4", poster: "/media/reels/diego.jpg", title: "Diego Avilés cuenta sus resultados" },
      loop: "/media/loops/diego.mp4",
      wide: { src: "/media/wide/sofa.mp4", poster: "/media/wide/sofa.jpg" },
    },
  },
  {
    slug: "cecilia-ortiz",
    client: "Cecilia Ortiz",
    industry: "Arquitectura e interiorismo",
    headline: "El problema nunca fue *la arquitectura*.",
    summary: "De cero proyectos desde redes a 3 proyectos cerrados en una campaña.",
    problem: [
      "Llevaba 5 meses creando contenido y no había cerrado ni un proyecto desde redes sociales. Todo venía del boca a boca.",
      "El problema nunca fue la arquitectura. Era cómo se comunicaba.",
    ],
    actions: [
      "Arrancamos con un estudio de mercado.",
      "Cambiamos la forma de comunicar: contenido enfocado en la conversión.",
      "Una buena marca atrae mejores clientes antes de la primera reunión.",
    ],
    metrics: [
      { value: "3", label: "proyectos cerrados", note: "en la última campaña" },
      { value: "5", label: "visitas agendadas" },
      { value: "0 → 3", label: "proyectos desde redes" },
    ],
    quote: { text: "Tuvimos una mejora a nivel estratégico gracias a un estudio de mercado que se hizo al iniciar, y empezamos a hacer más contenido enfocado a la conversión.", by: "Cecilia Ortiz, arquitecta" },
    closing: "Una buena estrategia no consigue más seguidores. Consigue mejores oportunidades.",
    media: {
      reel: { src: "/media/reels/cecilia.mp4", poster: "/media/reels/cecilia.jpg", title: "Cecilia Ortiz cuenta sus resultados" },
      loop: "/media/loops/cecilia.mp4",
      wide: { src: "/media/wide/reunion.mp4", poster: "/media/wide/reunion.jpg" },
      images: [
        { src: "/media/cases/ortiz-1.jpg", alt: "El problema nunca fue la arquitectura" },
        { src: "/media/cases/ortiz-2.jpg", alt: "Una buena marca atrae mejores clientes" },
        { src: "/media/cases/ortiz-3.jpg", alt: "Cambiamos la forma de comunicar" },
        { src: "/media/cases/ortiz-4.jpg", alt: "Hoy nuestra marca refleja el nivel de proyectos" },
        { src: "/media/cases/ortiz-5.jpg", alt: "Una buena estrategia consigue mejores oportunidades" },
      ],
    },
  },
  {
    slug: "dinat",
    client: "DINAT",
    industry: "Salud · Gastroenterología y medicina natural",
    headline: "40 pacientes potenciales con *US$229*.",
    summary: "US$5,74 por paciente potencial, en tratamientos que arrancan en US$100.",
    problem: ["Una clínica que necesitaba pacientes nuevos para tratamientos desde US$100 (unos Bs 1.100)."],
    actions: ["Campaña de Meta Ads dirigida a pacientes potenciales, medida por costo por paciente."],
    metrics: [
      { value: "40", label: "pacientes potenciales" },
      { value: "US$5,74", label: "por paciente potencial" },
      { value: "US$229", label: "invertidos en la campaña" },
    ],
    media: { reel: { src: "/media/reels/dinat.mp4", poster: "/media/reels/dinat.jpg", title: "Resultados de DINAT" } },
  },
  {
    slug: "the-groove-temple",
    client: "The Groove Temple",
    industry: "Eventos y entretenimiento",
    headline: "*743 entradas* vendidas para un evento.",
    summary: "497 se vendieron solas por la página web.",
    problem: ["\"El entretenimiento queda fuera de esto\" — no es así."],
    actions: ["Anuncios en Facebook e Instagram que llevaban directo a la página web, donde se completaba la compra."],
    metrics: [
      { value: "743", label: "entradas vendidas", note: "evento Jungle" },
      { value: "497", label: "vendidas solas por la web" },
    ],
    media: { reel: { src: "/media/reels/groove.mp4", poster: "/media/reels/groove.jpg", title: "Resultados de The Groove Temple" } },
  },
];

export const getCase = (slug: string) => cases.find((c) => c.slug === slug);

/** Agency-level facts (RESEARCH.md). */
export const agency = {
  generated: "US$600K+",
  clients: "15+",
  newClients56Days: "12",
  markets: ["Bolivia", "Paraguay"],
  tagline: "Estrategia · Sistemas · Resultados",
  positioning: "No somos una agencia decoradora. Somos una agencia de ventas.",
  pillars: [
    { name: "Oferta", line: "Tu oferta es tu mejor campaña.", body: "Una oferta clara, irresistible y bien posicionada es el punto de partida. Sin ella, nada escala." },
    { name: "Creatividad", line: "Sin creatividad no hay ventas.", body: "La creatividad correcta captura la atención, comunica el valor y genera deseo. Sin ella no hay clics, no hay interés, no hay ventas." },
    { name: "Distribución", line: "Meta Ads es nuestro motor.", body: "Llevamos tu oferta frente a las personas correctas, en el momento correcto, con la plataforma más poderosa del mundo." },
    { name: "Optimización", line: "Los datos guían. Nosotros optimizamos.", body: "Analizamos, medimos y optimizamos cada pieza del sistema para mejorar los resultados de forma continua." },
  ],
} as const;
