/**
 * VARRIC FUNNEL CONFIG — single source of truth for copy, thresholds, scoring and routing.
 * Imported by the UI AND the Worker (qualification is re-computed server-side, never trusted from the client).
 * Voice: Spanish with voseo (Bolivia/Paraguay — "invertís", "tenés", "descubrí"), 5th-grade readability, no fluff.
 */
import type { BudgetBand, Authority, Urgency, Qualification, CalculatorInputs, CalculatorResult } from "./types";

export const brand = {
  name: "Varric Ads",
  instagram: "https://www.instagram.com/varric.ads/",
  instagramDM: "https://ig.me/m/varric.ads",
  facebook: "https://www.facebook.com/p/Varric-Ads-61589122692701/",
  countries: ["Bolivia", "Paraguay"],
  generatedForClients: "US$600K+",       // from IG bio
  framework: "Regla 1‑3",                // from their reel: "por cada dólar que invertís, tenés que recuperar 3"
} as const;

/** Cloudflare Web Analytics (cookieless) — public site token. Empty → disabled. */
export const CF_ANALYTICS_TOKEN = "0b3f92b08bfd4fb0ac752822f50836a1";
/** TODO(owner): Meta Pixel ID (Events Manager → Data sources). Empty → no pixel loads. */
export const META_PIXEL_ID = "";
/** TODO(owner): TikTok Pixel ID (TikTok Ads Manager → Events). Empty → no pixel loads. */
export const TIKTOK_PIXEL_ID = "";
/** TODO(owner): set your Calendly/Cal.com link. Empty → the qualified bridge falls back to Instagram DM. */
export const BOOKING_URL = "";
/** TODO(owner): WhatsApp number in international format without + (e.g. "59170000000"). Empty → hidden. */
export const WHATSAPP_NUMBER = "";

// ── Headline variants (Hormozi formulas). `winner` is shown by default; ?h=<id> forces a variant for split tests.
export const headlines = [
  { id: "delta", formula: "Diagnostic / Delta Hook",
    eyebrow: "Calculadora gratis · 30 segundos",
    text: "Descubrí cuánta plata está *perdiendo* tu publicidad cada mes",
    sub: "Poné 4 números. Te mostramos si tus anuncios cumplen la Regla 1‑3 — y cuánto te cuesta cada mes que no." },
  { id: "howto", formula: "How to YAY without BOO (even if)",
    eyebrow: "Para negocios que ya invierten en anuncios",
    text: "Cómo recuperar *3 dólares* por cada 1 en anuncios — sin subir tu presupuesto",
    sub: "Aunque ya hayas probado con otra agencia y te haya ido mal." },
  { id: "number", formula: "Number + Outcome + Timeframe",
    eyebrow: "Diagnóstico gratis",
    text: "Las 5 fugas que hacen que tus anuncios *quemen plata* — encontralas en 30 segundos",
    sub: "La mayoría de los negocios tiene al menos 3. Ninguna se arregla sola." },
  { id: "lazy", formula: "The [Adjective] [Type] That [Good Thing]",
    eyebrow: "Sin llamadas. Sin vueltas.",
    text: "La calculadora de 30 segundos que expone *a dónde se va* tu inversión",
    sub: "Ves tu número real antes de hablar con nadie." },
  { id: "mistakes", formula: "X Mistakes Killing Your Outcome",
    eyebrow: "Meta Ads + TikTok Ads",
    text: "5 errores en Meta y TikTok Ads que te dejan *debajo del 1 a 3*",
    sub: "Y por qué meterle más presupuesto los empeora." },
] as const;
export const WINNER_HEADLINE = "delta";
export function pickHeadline(search = "") {
  const forced = new URLSearchParams(search).get("h");
  return headlines.find((h) => h.id === forced) ?? headlines.find((h) => h.id === WINNER_HEADLINE)!;
}

// ── 3-part CTA formula (command · next step · reason now). Use these strings — do not improvise CTAs.
export const cta = {
  before: {
    command: "Calculá gratis cuánto está perdiendo tu publicidad",
    next: "4 números en la próxima pantalla. Ves tu resultado al instante.",
    reason: "Cada mes que la fuga sigue abierta, la pagás de nuevo.",
    button: "Calcular mi fuga gratis",
  },
  during: {
    command: "Terminá el diagnóstico para ver tu número",
    next: "3 preguntas más y desbloqueás tu reporte de fugas.",
    reason: "Te toma menos que leer un anuncio.",
  },
  afterQualified: {
    command: "Reservá tu Auditoría 1‑3 de 30 minutos",
    next: "Elegís horario. Revisamos tu cuenta en vivo y te decimos qué arreglar primero.",
    reason: "Tomamos pocas marcas nuevas por mes para poder dar resultados. Cuando se llenan, cerramos la agenda.",
    button: "Reservar mi auditoría",
  },
  afterUnqualified: {
    command: "Llevate la guía de las 5 fugas",
    next: "Te la mandamos por WhatsApp. Aplicala vos mismo esta semana.",
    reason: "Cuando tu inversión crezca, tu cuenta ya va a estar lista para escalar.",
    button: "Enviarme la guía",
  },
} as const;

/** TODO(owner): confirm the real monthly onboarding capacity. Used in scarcity copy. */
export const capacity = { newClientsPerMonth: 4, label: "cupos de auditoría este mes" };

// ── Calculator scoring
export const targetRoas = 3; // the Regla 1‑3
export const leakQuestions = [
  { id: "slow_reply", q: "¿Tardás más de 5 minutos en responder un mensaje nuevo?", why: "Un lead que espera se enfría. Le escribe a tu competencia.", weight: 25, lift: 0.2 },
  { id: "no_pixel", q: "¿No tenés el Píxel o la API de Conversiones bien instalada?", why: "Meta no sabe quién te compra. Le muestra tu anuncio a curiosos.", weight: 20, lift: 0.15 },
  { id: "boost_button", q: "¿Promocionás publicaciones con el botón \"Promocionar\"?", why: "Es la forma más cara de comprar clics. Optimiza para likes, no ventas.", weight: 20, lift: 0.15 },
  { id: "few_creatives", q: "¿Usás menos de 3 anuncios nuevos por mes?", why: "El público se cansa. El costo por mensaje sube cada semana.", weight: 20, lift: 0.12 },
  { id: "no_tracking", q: "¿No sabés exactamente cuántas ventas vienen de tus anuncios?", why: "Si no lo medís, no lo podés escalar. Escalás a ciegas.", weight: 15, lift: 0.1 },
] as const;

export const calculatorDefaults: Omit<CalculatorInputs, "leaks"> = {
  monthlySpend: 1000, leadsPerMonth: 120, closeRate: 10, avgTicket: 150, platform: "meta",
};

export function computeResult(i: CalculatorInputs): CalculatorResult {
  const spend = Math.max(0, i.monthlySpend);
  const revenue = Math.max(0, i.leadsPerMonth) * (Math.min(100, Math.max(0, i.closeRate)) / 100) * Math.max(0, i.avgTicket);
  const roas = spend > 0 ? revenue / spend : 0;
  const targetRevenue = spend * targetRoas;
  const monthlyGap = Math.max(0, targetRevenue - revenue);
  const activeLeaks = leakQuestions.filter((q) => i.leaks[q.id]).map((q) => q.id);
  const leakScore = Math.min(100, leakQuestions.reduce((s, q) => s + (i.leaks[q.id] ? q.weight : 0), 0));
  const verdict: CalculatorResult["verdict"] = roas < 1 ? "bleeding" : roas < 2 ? "breakeven" : roas < targetRoas ? "healthy" : "scalable";
  return {
    revenue, roas, targetRevenue, monthlyGap, yearlyGap: monthlyGap * 12,
    costPerLead: i.leadsPerMonth > 0 ? spend / i.leadsPerMonth : 0,
    leakScore, activeLeaks, verdict,
  };
}

export const verdictCopy: Record<CalculatorResult["verdict"], { title: string; body: string }> = {
  bleeding: { title: "Tu publicidad está perdiendo plata", body: "Por cada dólar que invertís, recuperás menos de uno. Cada mes que esperás, lo volvés a pagar." },
  breakeven: { title: "Estás pagando para quedar igual", body: "Recuperás lo que invertís, pero no ganás. Escalar así solo agranda el problema." },
  healthy: { title: "Vas bien, pero dejás plata en la mesa", body: "Todavía no llegás al 1 a 3. Hay fugas que, cerradas, te ponen en zona de escala." },
  scalable: { title: "Tu cuenta está lista para escalar", body: "Cumplís la Regla 1‑3. Ahora el riesgo es escalar mal y romper lo que funciona." },
};

// ── Qualification gate (anti tire-kicker). Server re-checks with the same function.
export const qualificationOptions = {
  budget: [
    { value: "lt300", label: "Menos de US$300 / mes" },
    { value: "300to1k", label: "US$300 – 1.000 / mes" },
    { value: "1kto5k", label: "US$1.000 – 5.000 / mes" },
    { value: "gt5k", label: "Más de US$5.000 / mes" },
  ] as { value: BudgetBand; label: string }[],
  authority: [
    { value: "owner", label: "Soy dueño/a o socio/a" },
    { value: "marketing_lead", label: "Dirijo marketing" },
    { value: "employee", label: "Trabajo en el equipo / otro" },
  ] as { value: Authority; label: string }[],
  urgency: [
    { value: "now", label: "Quiero arrancar este mes" },
    { value: "quarter", label: "En los próximos 1–3 meses" },
    { value: "researching", label: "Solo estoy investigando" },
  ] as { value: Urgency; label: string }[],
};
export const qualifiedBudgets: BudgetBand[] = ["300to1k", "1kto5k", "gt5k"];
export const qualifiedAuthority: Authority[] = ["owner", "marketing_lead"];
export const qualifiedUrgency: Urgency[] = ["now", "quarter"];
export function isQualified(q?: Qualification | null): boolean {
  return !!q && qualifiedBudgets.includes(q.budget) && qualifiedAuthority.includes(q.authority) && qualifiedUrgency.includes(q.urgency);
}

/** "US$1.000" — dot thousands separator (es-BO/PY convention), no decimals. */
export const fmtUSD = (n: number) => {
  const v = Math.round(Number.isFinite(n) ? n : 0);
  return (v < 0 ? "-" : "") + "US$" + Math.abs(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};
