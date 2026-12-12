/**
 * "Calculadora de la Regla 1‑3" — Hormozi Archetype 1 (Reveal a Problem). Diagnoses + quantifies the leak, never the cure.
 * One card, 4 steps: Números → Diagnóstico → Gate + contacto → Reporte (DeltaResultsView).
 * State persists in sessionStorage; GSAP step transitions; keyboard friendly; focus moves to each step heading.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import "./funnel.css";
import type { CalculatorInputs, LeadPayload, Qualification } from "./types";
import { calculatorDefaults, computeResult, cta, isQualified, leakQuestions, pickHeadline } from "./funnel.config";
import { KEYS, markLeadCaptured, readJSON, readUtm, writeJSON, type ContactState, type FunnelState } from "./storage";
import { submitLead } from "./api";
import { track } from "../../lib/analytics";
import { gsap, prefersReducedMotion, scrollToTarget } from "../../lib/motion";
import NumbersStep from "./steps/NumbersStep";
import DiagnosisStep from "./steps/DiagnosisStep";
import LeadForm from "./LeadForm";
import DeltaResultsView from "./DeltaResultsView";
import { Accent, IconArrow, IconBack } from "./ui";

const STEPS = ["Tus números", "Diagnóstico", "Tus datos", "Tu reporte"] as const;
/** Step headings (Bebas, gold accent via *…*, ending with a period like their slides). */
const HEADINGS = ["Tus *números*.", "¿Dónde se *escapa*?", "Desbloqueá tu *reporte*.", "Tu reporte."] as const;

const emptyContact: ContactState = { name: "", whatsapp: "", email: "", business: "", country: "BO", website: "" };
const initialState = (): FunnelState => ({
  step: 0,
  inputs: { ...calculatorDefaults, leaks: {} },
  answered: {},
  qualification: {},
  contact: emptyContact,
});

function loadState(): FunnelState {
  const s = readJSON<FunnelState>("session", KEYS.state);
  if (!s || typeof s !== "object" || !s.inputs) return initialState();
  const base = initialState();
  const step = s.step === 3 && !s.submitted ? 2 : s.step;
  return {
    ...base, ...s, step: ([0, 1, 2, 3] as const).includes(step) ? step : 0,
    inputs: { ...base.inputs, ...s.inputs, leaks: { ...(s.inputs.leaks ?? {}) } },
    contact: { ...emptyContact, ...s.contact, website: "" },
  };
}

export default function InteractiveLeadMagnet({ source = "calculator" }: { source?: LeadPayload["source"] }) {
  const [state, setState] = useState<FunnelState>(loadState);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [diagHint, setDiagHint] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const dir = useRef(1);
  const mounted = useRef(false);
  const busy = useRef(false);

  useEffect(() => { writeJSON("session", KEYS.state, { ...state, contact: { ...state.contact, website: "" } }); }, [state]);

  const patch = useCallback((p: Partial<FunnelState>) => setState((s) => ({ ...s, ...p })), []);
  const patchInputs = useCallback((p: Partial<CalculatorInputs>) => setState((s) => ({ ...s, inputs: { ...s.inputs, ...p } })), []);

  const startedRef = useRef(!!state.started);
  const markStarted = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    track("calculator_started", { source });
    setState((s) => ({ ...s, started: true }));
  }, [source]);

  const goTo = useCallback((n: FunnelState["step"]) => {
    if (busy.current) return;
    dir.current = n > state.step ? 1 : -1;
    const el = bodyRef.current;
    if (!el || prefersReducedMotion()) { patch({ step: n }); return; }
    busy.current = true;
    gsap.to(el, {
      opacity: 0, x: -24 * dir.current, duration: 0.22, ease: "power2.in",
      onComplete: () => { busy.current = false; patch({ step: n }); },
    });
  }, [state.step, patch]);

  // Enter animation + focus management on step change (skip on first mount so we don't steal focus).
  useLayoutEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    const el = bodyRef.current;
    if (el && !prefersReducedMotion()) {
      gsap.fromTo(el, { opacity: 0, x: 24 * dir.current }, { opacity: 1, x: 0, duration: 0.55, ease: "expo.out", clearProps: "transform" });
    }
    headingRef.current?.focus({ preventScroll: true });
    const card = cardRef.current;
    if (card && card.getBoundingClientRect().top < 0) scrollToTarget(card, -16);
  }, [state.step]);

  const { step, inputs } = state;
  const answeredCount = leakQuestions.filter((q) => state.answered[q.id]).length;

  const nextFromNumbers = () => { markStarted(); goTo(1); };
  const nextFromDiagnosis = () => {
    if (answeredCount < leakQuestions.length) { setDiagHint(true); return; }
    setDiagHint(false);
    goTo(2);
  };

  const submit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setServerError(null);
    const result = computeResult(inputs);
    const q = state.qualification as Qualification;
    const c = state.contact;
    const payload: LeadPayload = {
      name: c.name.trim(),
      whatsapp: c.whatsapp.trim(),
      email: c.email.trim() || undefined,
      business: c.business.trim() || undefined,
      country: c.country,
      source,
      inputs,
      result,
      qualification: q,
      headlineVariant: pickHeadline(location.search).id,
      utm: readUtm(),
      website: c.website,
    };
    track("calculator_completed", { roas: Number(result.roas.toFixed(2)), verdict: result.verdict, leak_score: result.leakScore });
    const out = await submitLead(payload);
    setSubmitting(false);
    if (out.status === "invalid") {
      setServerError(out.error === "invalid_whatsapp"
        ? "Ese WhatsApp no parece válido. Revisalo y probá de nuevo."
        : out.error === "rate_limited"
          ? "Recibimos varios envíos seguidos. Esperá unos minutos y probá de nuevo."
          : "Algo no cerró con tus datos. Revisalos y probá de nuevo.");
      return;
    }
    const qualified = out.status === "ok" ? (out.response.qualified ?? isQualified(q)) : isQualified(q);
    track("lead_captured", { source, qualified, pending: out.status === "queued" });
    markLeadCaptured();
    setState((s) => ({
      ...s,
      submitted: { id: out.status === "ok" ? out.response.id : undefined, qualified, result, pending: out.status === "queued" },
    }));
    goTo(3);
  };

  const restart = () => {
    setState((s) => ({ ...initialState(), started: s.started, contact: { ...s.contact, website: "" } }));
    dir.current = -1;
  };

  const segState = (i: number) => (i < step ? "done" : i === step ? "current" : "todo");

  return (
    <div ref={cardRef} className="vf-card p-4 sm:p-8 lg:p-10">
      {/* Step indicator: 4 named segments (progressbar for AT), back button on steps 2–3 */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1" role="progressbar" aria-label="Progreso" aria-valuemin={1} aria-valuemax={STEPS.length}
          aria-valuenow={step + 1} aria-valuetext={`Paso ${step + 1} de ${STEPS.length}: ${STEPS[step]}`}>
          <div className="vf-steps" aria-hidden="true">
            {STEPS.map((s, i) => <span key={s} className="vf-seg" data-state={segState(i)} />)}
          </div>
          <ol className="vf-steps mt-2.5 max-sm:hidden" aria-hidden="true">
            {STEPS.map((s, i) => <li key={s} className="vf-step-name" data-state={segState(i)}>{s}</li>)}
          </ol>
          <p className="mt-2.5 text-xs font-semibold text-mute sm:hidden" aria-hidden="true">
            <span className="text-bone">{step + 1}</span> de {STEPS.length} · {STEPS[step]}
          </p>
        </div>
        {(step === 1 || step === 2) && (
          <button type="button" onClick={() => goTo((step - 1) as FunnelState["step"])}
            className="-mr-2 -mt-3 inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-3 text-sm text-mute transition-colors hover:text-bone">
            <IconBack className="size-4" /> Atrás
          </button>
        )}
      </div>

      <div ref={bodyRef} className="mt-7">
        {step !== 3 && (
          <h3 ref={headingRef} tabIndex={-1} className="h3 text-bone outline-none">
            <Accent text={HEADINGS[step]} />
            <span className="sr-only"> Paso {step + 1} de {STEPS.length}.</span>
          </h3>
        )}
        {step === 3 && <h3 ref={headingRef} tabIndex={-1} className="sr-only">Tu reporte de fugas</h3>}

        {step === 0 && (
          <div className="mt-6">
            <NumbersStep inputs={inputs} onChange={patchInputs} onInteract={markStarted} />
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button type="button" className="btn btn-gold min-h-11 justify-center" onClick={nextFromNumbers}>
                Ver dónde pierdo plata <IconArrow className="size-4" />
              </button>
              <p className="text-xs text-mute">Sin registrarte. Ves el resultado al final.</p>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="mt-3">
            <p className="text-[0.95rem] leading-relaxed text-mute">
              <span className="text-bone">{cta.during.command}.</span> {cta.during.next} {cta.during.reason}
            </p>
            <div className="mt-6">
              <DiagnosisStep
                leaks={inputs.leaks}
                answered={state.answered}
                onAnswer={(id, yes) => {
                  setDiagHint(false);
                  setState((s) => ({ ...s, answered: { ...s.answered, [id]: true }, inputs: { ...s.inputs, leaks: { ...s.inputs.leaks, [id]: yes } } }));
                }}
              />
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button type="button" className="btn btn-gold min-h-11 justify-center" onClick={nextFromDiagnosis}>
                Desbloquear mi reporte <IconArrow className="size-4" />
              </button>
              <p className="text-xs font-semibold text-mute vf-tabular" aria-live="polite">
                {diagHint
                  ? <span className="text-loss">Te faltan {leakQuestions.length - answeredCount} respuestas.</span>
                  : <>{answeredCount} / {leakQuestions.length} respondidas</>}
              </p>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-3">
            <p className="text-[0.95rem] leading-relaxed text-mute">
              Tu reporte está listo. Contanos un poco de tu negocio y te lo mostramos acá mismo.
            </p>
            <div className="mt-6">
              <LeadForm
                qualification={state.qualification}
                contact={state.contact}
                onQualification={(p) => setState((s) => ({ ...s, qualification: { ...s.qualification, ...p } }))}
                onContact={(p) => setState((s) => ({ ...s, contact: { ...s.contact, ...p } }))}
                onSubmit={submit}
                submitting={submitting}
                serverError={serverError}
              />
            </div>
          </div>
        )}

        {step === 3 && state.submitted && (
          <>
            <DeltaResultsView
              inputs={inputs}
              result={state.submitted.result}
              qualified={state.submitted.qualified}
              pending={state.submitted.pending}
              name={state.contact.name}
            />
            <button type="button" onClick={restart} className="mt-6 min-h-11 text-sm text-mute underline decoration-line underline-offset-4 transition-colors hover:text-bone">
              Calcular con otros números
            </button>
          </>
        )}
      </div>
    </div>
  );
}
