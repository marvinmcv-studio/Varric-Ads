-- Varric Ads — D1 schema for funnel leads. Idempotent: safe to run repeatedly.
-- Local:  npx wrangler d1 execute varric-leads --local  --file=worker/schema.sql
-- Remote: npx wrangler d1 execute varric-leads --remote --file=worker/schema.sql

CREATE TABLE IF NOT EXISTS leads (
  id               TEXT PRIMARY KEY,            -- crypto.randomUUID()
  created_at       TEXT NOT NULL,               -- ISO-8601 UTC (lexicographically sortable)
  source           TEXT NOT NULL,               -- calculator | akira | exit_intent
  name             TEXT NOT NULL,
  whatsapp         TEXT NOT NULL,               -- normalized: optional + and 8–15 digits
  email            TEXT,
  business         TEXT,
  country          TEXT,                        -- BO | PY | other
  qualified        INTEGER NOT NULL DEFAULT 0,  -- 0/1, recomputed server-side with isQualified()
  budget           TEXT,
  authority        TEXT,
  urgency          TEXT,
  monthly_spend    REAL,
  roas             REAL,
  monthly_gap      REAL,
  leak_score       INTEGER,
  active_leaks     TEXT,                        -- JSON array of leak ids
  inputs_json      TEXT,                        -- JSON CalculatorInputs (sanitized)
  transcript_json  TEXT,                        -- JSON Akira transcript (source = akira)
  headline_variant TEXT,
  utm_json         TEXT,
  ip_hash          TEXT,                        -- SHA-256(salt + ip), never the raw IP
  user_agent       TEXT
);

CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads (created_at);
CREATE INDEX IF NOT EXISTS idx_leads_qualified ON leads (qualified, created_at);
CREATE INDEX IF NOT EXISTS idx_leads_ip_created ON leads (ip_hash, created_at);

-- Rate-limit log: one row per accepted OR rejected attempt (honeypot/invalid too), pruned opportunistically.
CREATE TABLE IF NOT EXISTS rate_limits (
  ip_hash    TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_rate_limits_ip_created ON rate_limits (ip_hash, created_at);
