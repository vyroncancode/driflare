ALTER TABLE page_views ADD COLUMN IF NOT EXISTS visit_id text;
ALTER TABLE page_views ADD COLUMN IF NOT EXISTS country text;

CREATE INDEX IF NOT EXISTS page_views_country_idx
  ON page_views (country, created_at);
CREATE INDEX IF NOT EXISTS page_views_session_created_idx
  ON page_views (session_id, created_at);
CREATE INDEX IF NOT EXISTS page_views_visit_created_idx
  ON page_views (visit_id, created_at);

CREATE TABLE IF NOT EXISTS active_visitors (
  session_id text PRIMARY KEY,
  country text,
  last_seen timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS active_visitors_last_seen_idx
  ON active_visitors (last_seen);
