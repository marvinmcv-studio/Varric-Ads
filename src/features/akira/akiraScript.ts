/**
 * The scripted Akira conversation used by the home showcase and the /akira phone mockup.
 * It is an EXAMPLE (labelled as such in the UI), not a real client chat. The LIONS line uses cases.ts numbers.
 * No response-time figures beyond "en segundos" (we don't publish measured stats).
 */
import { getCase } from "../../content/cases";

export type ScriptLine =
  | { from: "lead" | "akira"; time: string; text: string; beat: number }
  | { from: "event"; time: string; text: string; beat: number };

const lions = getCase("lions");
const lionsBefore = lions?.table?.rows[0]?.cells[3] ?? "";
const lionsAfter = lions?.table?.rows[1]?.cells[3] ?? "";
const lionsLine = lions && lionsBefore && lionsAfter
  ? `Buenísimo. Con una marca de ropa, ${lions.client}, pasamos de ${lionsBefore} a ${lionsAfter} ventas por día. ¿Vos decidís sobre la publicidad del negocio?`
  : "Buenísimo. ¿Vos decidís sobre la publicidad del negocio?";

/** `beat` groups lines into the 4 scroll steps of the /akira signature moment. */
export const AKIRA_SCRIPT: ScriptLine[] = [
  { beat: 0, from: "lead", time: "23:47", text: "Hola! Vi su anuncio. ¿Cuánto cuesta que manejen mi publicidad?" },
  { beat: 1, from: "akira", time: "23:47", text: "¡Hola! Soy Akira, de Varric. El precio depende de tu cuenta, por eso arrancamos con una auditoría gratis de 30 minutos. ¿Qué vendés?" },
  { beat: 2, from: "lead", time: "23:48", text: "Ropa. Invierto unos US$800 por mes en Instagram." },
  { beat: 2, from: "akira", time: "23:48", text: lionsLine },
  { beat: 2, from: "lead", time: "23:49", text: "Sí, soy la dueña. Quiero arrancar este mes." },
  { beat: 3, from: "akira", time: "23:49", text: "Perfecto, calificás para la auditoría. Pasame tu nombre y tu WhatsApp, y el equipo te confirma el horario." },
  { beat: 3, from: "lead", time: "23:50", text: "Carla, +591 7xx xxx xx" },
  { beat: 3, from: "akira", time: "23:50", text: "Listo, Carla. Guardé tus datos: el equipo te escribe por WhatsApp para confirmar la auditoría." },
  { beat: 3, from: "event", time: "23:50", text: "Lead calificado guardado · auditoría pedida" },
];
