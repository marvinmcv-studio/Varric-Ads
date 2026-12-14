/** Step 3 — "Desbloqueá tu reporte": qualification gate + contact fields + honeypot + consent + submit. */
import { useId, useState, type FormEvent } from "react";
import type { Qualification } from "./types";
import type { ContactState } from "./storage";
import QualificationGate from "./QualificationGate";
import { IconArrow, IconLock } from "./ui";
import { Link } from "../../router/Router";

export const normalizeWhatsapp = (raw: string) => {
  const t = raw.trim();
  const digits = t.replace(/\D/g, "");
  return (t.startsWith("+") ? "+" : "") + digits;
};
export const isValidWhatsapp = (raw: string) => /^\+?\d{8,15}$/.test(normalizeWhatsapp(raw)) && !/[^\d\s+\-().]/.test(raw.trim());
const isValidEmail = (e: string) => !e.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());

type Errors = Partial<Record<"name" | "whatsapp" | "email" | "qualification", string>>;

export function validateLead(q: Partial<Qualification>, c: ContactState): Errors {
  const e: Errors = {};
  if (!q.budget || !q.authority || !q.urgency) e.qualification = "Completá las 3 preguntas de arriba.";
  if (c.name.trim().length < 2) e.name = "Escribí tu nombre.";
  if (!isValidWhatsapp(c.whatsapp)) e.whatsapp = "Revisá el número: de 8 a 15 dígitos, con código de país si podés (ej. +591 7…).";
  if (!isValidEmail(c.email)) e.email = "Ese email no parece válido. Podés dejarlo vacío.";
  return e;
}

export default function LeadForm({
  qualification, contact, onQualification, onContact, onSubmit, submitting, serverError,
}: {
  qualification: Partial<Qualification>;
  contact: ContactState;
  onQualification: (p: Partial<Qualification>) => void;
  onContact: (p: Partial<ContactState>) => void;
  onSubmit: () => void;
  submitting: boolean;
  serverError?: string | null;
}) {
  const id = useId();
  const [tried, setTried] = useState(false);
  const errors = tried ? validateLead(qualification, contact) : {};

  const submit = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    setTried(true);
    const errs = validateLead(qualification, contact);
    if (Object.keys(errs).length) {
      const first = ev.currentTarget.querySelector<HTMLElement>(
        errs.qualification ? "fieldset[aria-invalid] input, fieldset input" : errs.name ? `#${CSS.escape(id)}-name` : errs.whatsapp ? `#${CSS.escape(id)}-wa` : `#${CSS.escape(id)}-email`);
      first?.focus();
      return;
    }
    onSubmit();
  };

  const fieldCls = (bad?: string) => `field mt-2 ${bad ? "vf-field-error" : ""}`;

  return (
    <form noValidate onSubmit={submit} className="grid gap-8" aria-describedby={`${id}-consent`}>
      <QualificationGate value={qualification} onChange={onQualification} showErrors={tried} />

      <div className="h-px bg-line" aria-hidden="true" />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className="text-sm font-semibold text-bone">Nombre</label>
          <input id={`${id}-name`} className={fieldCls(errors.name)} autoComplete="given-name" maxLength={80}
            value={contact.name} onChange={(e) => onContact({ name: e.target.value })}
            aria-invalid={!!errors.name || undefined} aria-describedby={errors.name ? `${id}-name-err` : undefined} />
          {errors.name && <p id={`${id}-name-err`} className="mt-1.5 text-xs text-loss">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor={`${id}-wa`} className="text-sm font-semibold text-bone">WhatsApp</label>
          <input id={`${id}-wa`} className={fieldCls(errors.whatsapp)} type="tel" inputMode="tel" autoComplete="tel" maxLength={24}
            placeholder="+591 7xx xxx xx" value={contact.whatsapp} onChange={(e) => onContact({ whatsapp: e.target.value })}
            aria-invalid={!!errors.whatsapp || undefined} aria-describedby={errors.whatsapp ? `${id}-wa-err` : undefined} />
          {errors.whatsapp && <p id={`${id}-wa-err`} className="mt-1.5 text-xs text-loss">{errors.whatsapp}</p>}
        </div>
        <div>
          <label htmlFor={`${id}-email`} className="text-sm font-semibold text-bone">Email <span className="font-normal text-mute">(opcional)</span></label>
          <input id={`${id}-email`} className={fieldCls(errors.email)} type="email" inputMode="email" autoComplete="email" maxLength={120}
            value={contact.email} onChange={(e) => onContact({ email: e.target.value })}
            aria-invalid={!!errors.email || undefined} aria-describedby={errors.email ? `${id}-email-err` : undefined} />
          {errors.email && <p id={`${id}-email-err`} className="mt-1.5 text-xs text-loss">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor={`${id}-biz`} className="text-sm font-semibold text-bone">Negocio <span className="font-normal text-mute">(opcional)</span></label>
          <input id={`${id}-biz`} className="field mt-2" autoComplete="organization" maxLength={120}
            value={contact.business} onChange={(e) => onContact({ business: e.target.value })} />
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-semibold text-bone">País</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {([["BO", "Bolivia"], ["PY", "Paraguay"], ["other", "Otro"]] as const).map(([v, l]) => (
              <div key={v}>
                <input id={`${id}-c-${v}`} type="radio" className="sr-only" name={`${id}-country`} value={v}
                  checked={contact.country === v} onChange={() => onContact({ country: v })} />
                <label htmlFor={`${id}-c-${v}`} className="vf-chip">{l}</label>
              </div>
            ))}
          </div>
        </fieldset>
        {/* Honeypot: invisible to humans, tempting to bots. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={`${id}-website`}>Sitio web</label>
          <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off"
            value={contact.website} onChange={(e) => onContact({ website: e.target.value })} />
        </div>
      </div>

      <div className="grid gap-3">
        {errors.qualification && <p className="text-sm text-loss" role="alert">{errors.qualification}</p>}
        {serverError && <p className="text-sm text-loss" role="alert">{serverError}</p>}
        <button type="submit" className="btn btn-gold w-full justify-center sm:w-auto sm:justify-self-start" disabled={submitting} aria-busy={submitting}>
          <IconLock className="size-4" />
          {submitting ? "Armando tu reporte…" : "Ver mi reporte de fugas"}
          {!submitting && <IconArrow className="size-4" />}
        </button>
        <p id={`${id}-consent`} className="text-xs leading-relaxed text-mute">
          Te contactamos solo por esto. Sin spam. Al enviar aceptás que Varric Ads te escriba por WhatsApp sobre tu resultado. <Link to="/privacidad" className="underline underline-offset-2 hover:text-bone">Privacidad</Link>.
        </p>
      </div>
    </form>
  );
}
