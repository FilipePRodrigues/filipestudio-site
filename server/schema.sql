CREATE TABLE IF NOT EXISTS studio_leads (
  id uuid PRIMARY KEY,
  request_id uuid UNIQUE NOT NULL,
  payload jsonb NOT NULL,
  origin text NOT NULL DEFAULT 'site',
  status text NOT NULL DEFAULT 'NOVO',
  created_at bigint NOT NULL,
  updated_at bigint NOT NULL,
  delivery text NOT NULL CHECK (delivery IN ('pending','sent','failed','off')),
  attempts integer NOT NULL DEFAULT 0,
  due bigint NOT NULL
);
CREATE INDEX IF NOT EXISTS studio_leads_pending ON studio_leads(due) WHERE delivery='pending';
CREATE TABLE IF NOT EXISTS studio_limits (
  ip text PRIMARY KEY, expires bigint NOT NULL, hits integer NOT NULL
);
CREATE INDEX IF NOT EXISTS studio_limits_expiry ON studio_limits(expires);
REVOKE ALL ON studio_leads, studio_limits FROM PUBLIC;
