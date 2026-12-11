/**
 * Display metadata for the 5 leaks (short titles + a "what to check" line for the free guide).
 * Diagnosis only — the fix lives in the paid Auditoría 1‑3. Keyed by funnel.config leakQuestions[].id.
 * NOTE: candidates to move into funnel.config.ts (lead-owned) so Akira can reuse them.
 */
import { leakQuestions } from "./funnel.config";

export const leakMeta: Record<string, { title: string; check: string }> = {
  slow_reply: {
    title: "Respuesta lenta",
    check: "Abrí tus últimos 20 chats de anuncios. Anotá cuántos minutos pasaron hasta la primera respuesta.",
  },
  no_pixel: {
    title: "Píxel o API de Conversiones",
    check: "Entrá al Administrador de eventos. Fijate si ves compras o leads registrados en los últimos 7 días.",
  },
  boost_button: {
    title: "Botón “Promocionar”",
    check: "Revisá cuánto de tu inversión del mes salió de publicaciones promocionadas y cuánto del Administrador de anuncios.",
  },
  few_creatives: {
    title: "Anuncios cansados",
    check: "Contá cuántos anuncios nuevos lanzaste en los últimos 30 días y mirá la frecuencia de los que siguen activos.",
  },
  no_tracking: {
    title: "Ventas sin medir",
    check: "Preguntá a quien cierra ventas: ¿de dónde vino cada cliente de este mes? Si nadie sabe, es una fuga.",
  },
};

export const leaksWithMeta = leakQuestions.map((q) => ({ ...q, ...(leakMeta[q.id] ?? { title: q.q, check: q.why }) }));
