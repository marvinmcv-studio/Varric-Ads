/** Private leads dashboard (/admin). Token lives in sessionStorage only; every call is a Bearer request to /api/admin. */
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";

type Lead = {
  id: string; created_at: string; source: string; name: string; whatsapp: string; email: string | null;
  business: string | null; country: string | null; qualified: number; budget: string | null; authority: string | null;
  urgency: string | null; monthly_spend: number | null; roas: number | null; monthly_gap: number | null;
  leak_score: number | null; active_leaks: string | null; transcript_json: string | null; utm_json: string | null;
};
type Stats = { total: number; qualified: number | null; last7: number | null };

const KEY = "varric_admin_token";
const fmtDate = new Intl.DateTimeFormat("es-BO", { dateStyle: "medium", timeStyle: "short" });
const money = (n: number | null) => (n == null ? "—" : `$${Math.round(n).toLocaleString("es-BO")}`);

function csv(leads: Lead[]): string {
  const cols: (keyof Lead)[] = ["created_at", "source", "qualified", "name", "whatsapp", "email", "business", "country", "budget", "authority", "urgency", "monthly_spend", "roas", "monthly_gap", "leak_score"];
  const esc = (v: unknown) => {
    let s = v == null ? "" : String(v);
    if (/^[=+\-@]/.test(s)) s = "'" + s; // spreadsheet formula injection guard
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(","), ...leads.map((l) => cols.map((c) => esc(l[c])).join(","))].join("\n");
}

function Transcript({ json }: { json: string | null }) {
  const msgs = useMemo(() => {
    try { return (JSON.parse(json ?? "[]") as { role: string; content: string }[]).filter((m) => m && typeof m.content === "string"); } catch { return []; }
  }, [json]);
  if (!msgs.length) return null;
  return (
    <div className="mt-4 max-h-80 space-y-2 overflow-auto rounded-lg border border-line bg-ink p-3 text-sm">
      {msgs.map((m, i) => (
        <p key={i} className={m.role === "user" ? "text-bone" : "text-mute"}>
          <span className="mr-2 font-mono text-xs text-gold">{m.role === "user" ? "Lead" : "Akira"}</span>{m.content}
        </p>
      ))}
    </div>
  );
}

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem(KEY) ?? "");
  const [draft, setDraft] = useState("");
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "qualified">("all");

  const call = useCallback(async (path: string, init?: RequestInit) => {
    const res = await fetch(path, { ...init, headers: { authorization: `Bearer ${token}` } });
    if (res.status === 401) { sessionStorage.removeItem(KEY); setToken(""); throw new Error("Token incorrecto."); }
    if (res.status === 429) throw new Error("Demasiados intentos fallidos. Esperá 15 minutos.");
    if (res.status === 404) throw new Error("El panel no está activado en el servidor.");
    if (!res.ok) throw new Error(`Error del servidor (${res.status}).`);
    return res.json();
  }, [token]);

  const load = useCallback(async () => {
    if (!token) return;
    setBusy(true); setError("");
    try {
      const data = await call("/api/admin/leads?limit=500");
      setLeads(data.leads); setStats(data.stats);
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }, [token, call]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    const m = document.createElement("meta");
    m.name = "robots"; m.content = "noindex, nofollow";
    document.head.appendChild(m);
    return () => m.remove();
  }, []);

  const login = (e: FormEvent) => {
    e.preventDefault();
    const t = draft.trim();
    if (!t) return;
    sessionStorage.setItem(KEY, t); setToken(t); setDraft("");
  };
  const logout = () => { sessionStorage.removeItem(KEY); setToken(""); setLeads(null); setStats(null); };
  const remove = async (l: Lead) => {
    if (!window.confirm(`¿Borrar definitivamente a ${l.name}?`)) return;
    try { await call(`/api/admin/leads/${l.id}`, { method: "DELETE" }); setLeads((xs) => xs?.filter((x) => x.id !== l.id) ?? null); }
    catch (e) { setError((e as Error).message); }
  };
  const download = () => {
    if (!leads) return;
    const url = URL.createObjectURL(new Blob(["﻿" + csv(leads)], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `varric-leads-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const shown = (leads ?? []).filter((l) => filter === "all" || l.qualified);

  if (!token) {
    return (
      <section className="grid min-h-[100svh] place-items-center bg-ink px-5">
        <form onSubmit={login} className="w-full max-w-sm">
          <h1 className="h3">Panel de leads</h1>
          <p className="mt-2 text-sm text-mute">Acceso privado de Varric Ads.</p>
          {error && <p role="alert" className="mt-4 text-sm text-[#ff8f7a]">{error}</p>}
          <label htmlFor="admin-token" className="mt-6 block text-sm font-semibold text-bone">Token de acceso</label>
          <input id="admin-token" type="password" autoComplete="current-password" value={draft} onChange={(e) => setDraft(e.target.value)}
            className="mt-2 w-full rounded-lg border border-line bg-ink-2 px-4 py-3 text-bone outline-none focus:border-gold" />
          <button type="submit" className="btn btn-gold mt-5 w-full justify-center">Entrar</button>
        </form>
      </section>
    );
  }

  return (
    <section className="min-h-[100svh] bg-ink px-[clamp(1rem,4vw,3rem)] py-10">
      <div className="mx-auto max-w-[1400px]">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="h3">Leads</h1>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => void load()} disabled={busy} className="btn btn-ghost py-2.5 disabled:opacity-50">{busy ? "Cargando…" : "Actualizar"}</button>
            <button type="button" onClick={download} disabled={!leads?.length} className="btn btn-ghost py-2.5 disabled:opacity-50">Exportar CSV</button>
            <button type="button" onClick={logout} className="btn btn-ghost py-2.5">Salir</button>
          </div>
        </header>

        {error && <p role="alert" className="mt-4 text-sm text-[#ff8f7a]">{error}</p>}

        {stats && (
          <dl className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line">
            {([["Total", stats.total], ["Calificados", stats.qualified ?? 0], ["Últimos 7 días", stats.last7 ?? 0]] as const).map(([k, v]) => (
              <div key={k} className="bg-ink-2 px-5 py-4">
                <dt className="text-xs text-mute">{k}</dt>
                <dd className="stat mt-1 text-4xl text-bone tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        )}

        <div role="radiogroup" aria-label="Filtro" className="mt-8 flex gap-2 text-sm">
          {(["all", "qualified"] as const).map((f) => (
            <button key={f} type="button" role="radio" aria-checked={filter === f} onClick={() => setFilter(f)}
              className={`rounded-full border px-4 py-1.5 ${filter === f ? "border-gold text-gold" : "border-line text-mute hover:text-bone"}`}>
              {f === "all" ? "Todos" : "Solo calificados"}
            </button>
          ))}
        </div>

        {leads && !shown.length && <p className="mt-10 text-mute">Todavía no hay leads{filter === "qualified" ? " calificados" : ""}.</p>}

        <ul className="mt-4 divide-y divide-line border-y border-line">
          {shown.map((l) => {
            const isOpen = open === l.id;
            const wa = l.whatsapp.replace(/[^\d]/g, "");
            return (
              <li key={l.id} className="py-4">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : l.id)} className="min-w-[14rem] flex-1 text-left">
                    <span className="block font-semibold text-bone">{l.name}{l.business ? <span className="font-normal text-mute"> · {l.business}</span> : null}</span>
                    <span className="block text-xs text-mute">{fmtDate.format(new Date(l.created_at))} · {l.source}{l.country ? ` · ${l.country}` : ""}</span>
                  </button>
                  {l.qualified ? <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">Calificado</span> : <span className="rounded-full border border-line px-3 py-1 text-xs text-mute">Sin calificar</span>}
                  <span className="w-28 text-sm text-mute tabular-nums">{money(l.monthly_spend)}/mes</span>
                  <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="text-sm text-gold underline underline-offset-4 hover:text-gold-hi">{l.whatsapp}</a>
                  {l.email && <a href={`mailto:${l.email}`} className="text-sm text-mute underline underline-offset-4 hover:text-bone">{l.email}</a>}
                </div>
                {isOpen && (
                  <div className="mt-4 grid gap-x-8 gap-y-2 text-sm text-mute sm:grid-cols-2 lg:grid-cols-4">
                    <p>Presupuesto: <span className="text-bone">{l.budget ?? "—"}</span></p>
                    <p>Decisión: <span className="text-bone">{l.authority ?? "—"}</span></p>
                    <p>Urgencia: <span className="text-bone">{l.urgency ?? "—"}</span></p>
                    <p>ROAS: <span className="text-bone">{l.roas ?? "—"}</span></p>
                    <p>Fuga mensual: <span className="text-bone">{money(l.monthly_gap)}</span></p>
                    <p>Puntaje de fugas: <span className="text-bone">{l.leak_score ?? "—"}</span></p>
                    <p className="sm:col-span-2">UTM: <span className="break-all font-mono text-xs text-bone">{l.utm_json ?? "—"}</span></p>
                    <div className="sm:col-span-2 lg:col-span-4"><Transcript json={l.transcript_json} /></div>
                    <button type="button" onClick={() => void remove(l)} className="justify-self-start text-sm text-[#ff8f7a] underline underline-offset-4">Borrar lead</button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
