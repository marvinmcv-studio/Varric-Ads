/** Step 2 — "Diagnóstico": the 5 leak questions as Sí/No toggles; the `why` reveals after answering. */
import { useRef } from "react";
import { leakQuestions } from "../funnel.config";
import { gsap, prefersReducedMotion } from "../../../lib/motion";
import { IconAlert, IconCheck } from "../ui";

export default function DiagnosisStep({
  leaks, answered, onAnswer,
}: {
  leaks: Record<string, boolean>;
  answered: Record<string, boolean>;
  onAnswer: (id: string, yes: boolean) => void;
}) {
  const whyRefs = useRef<Record<string, HTMLParagraphElement | null>>({});

  const answer = (id: string, yes: boolean) => {
    const first = !answered[id];
    onAnswer(id, yes);
    if (first && !prefersReducedMotion()) {
      requestAnimationFrame(() => {
        const el = whyRefs.current[id];
        if (el) gsap.fromTo(el, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.5, ease: "expo.out" });
      });
    }
  };

  return (
    <ol className="grid gap-3">
      {leakQuestions.map((q, i) => {
        const isAnswered = !!answered[q.id];
        const yes = !!leaks[q.id];
        const qid = `leak-${q.id}`;
        return (
          <li key={q.id}
            className={`rounded-2xl border p-4 transition-colors duration-300 sm:p-5 ${isAnswered ? (yes ? "border-loss/40 bg-loss/5" : "border-line bg-ink/60") : "border-line bg-ink"}`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-5">
              <p id={qid} className="flex gap-3 text-[0.95rem] font-semibold leading-snug text-bone">
                <span className="font-mono text-xs leading-6 text-dim" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <span>{q.q}</span>
              </p>
              <div role="group" aria-labelledby={qid} className="flex shrink-0 gap-2 pl-8 sm:pl-0">
                <button type="button" className="vf-yn" data-kind="yes" aria-pressed={isAnswered && yes} onClick={() => answer(q.id, true)}>Sí</button>
                <button type="button" className="vf-yn" data-kind="no" aria-pressed={isAnswered && !yes} onClick={() => answer(q.id, false)}>No</button>
              </div>
            </div>
            <div aria-live="polite">
              {isAnswered && (
                <p ref={(el) => { whyRefs.current[q.id] = el; }}
                  className={`mt-3 flex gap-2 pl-8 text-sm leading-relaxed ${yes ? "text-bone" : "text-mute"}`}>
                  {yes
                    ? <IconAlert className="mt-0.5 size-4 shrink-0 text-loss" />
                    : <IconCheck className="mt-0.5 size-4 shrink-0 text-win" />}
                  <span>
                    <span className={`font-semibold ${yes ? "text-loss" : "text-win"}`}>{yes ? "Fuga detectada. " : "Esta la tenés cerrada. "}</span>
                    {q.why}
                  </span>
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
