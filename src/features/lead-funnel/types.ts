/** Shared contracts between the funnel UI, Akira and the Worker. Do not change shapes without updating all three. */
export type BudgetBand = "lt300" | "300to1k" | "1kto5k" | "gt5k";
export type Authority = "owner" | "marketing_lead" | "employee";
export type Urgency = "now" | "quarter" | "researching";
export type Platform = "meta" | "tiktok" | "both" | "none";

export interface CalculatorInputs {
  monthlySpend: number;      // USD invested in ads per month
  leadsPerMonth: number;     // conversations / leads per month
  closeRate: number;         // 0–100 (% of leads that buy)
  avgTicket: number;         // USD average sale value
  platform: Platform;
  leaks: Record<string, boolean>; // diagnostic yes/no answers keyed by funnelConfig.leakQuestions[].id (true = leak present)
}

export interface CalculatorResult {
  revenue: number;           // attributed monthly revenue
  roas: number;              // revenue / spend
  targetRevenue: number;     // spend * targetRoas
  monthlyGap: number;        // max(0, targetRevenue - revenue)
  yearlyGap: number;
  costPerLead: number;
  leakScore: number;         // 0–100, higher = worse
  activeLeaks: string[];     // ids of leaks present
  verdict: "bleeding" | "breakeven" | "healthy" | "scalable";
}

export interface Qualification { budget: BudgetBand; authority: Authority; urgency: Urgency }

export interface LeadPayload {
  name: string;
  whatsapp: string;          // E.164-ish, digits and +
  email?: string;
  business?: string;
  country?: "BO" | "PY" | "other";
  source: "calculator" | "akira" | "exit_intent";
  inputs?: CalculatorInputs;
  result?: CalculatorResult;
  qualification?: Qualification;
  headlineVariant?: string;
  transcript?: { role: "user" | "assistant"; content: string }[]; // Akira only
  utm?: Record<string, string>;
  website?: string;          // honeypot — must be empty
}

export interface CaptureResponse { ok: boolean; id?: string; qualified?: boolean; error?: string }

export interface AkiraMessage { role: "user" | "assistant"; content: string }
export interface AkiraRequest { messages: AkiraMessage[]; sessionId: string; page?: string }
/** Streams text/event-stream of `data: {"delta":"..."}` lines, terminated by `data: [DONE]`.
 *  When Akira decides to act, it emits `data: {"action": AkiraAction}` before [DONE]. */
export type AkiraAction =
  | { type: "open_calculator" }
  | { type: "book_call" }
  | { type: "lead_saved"; qualified: boolean };
