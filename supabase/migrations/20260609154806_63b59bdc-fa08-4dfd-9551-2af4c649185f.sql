
-- 1. Add quality columns to page_views
ALTER TABLE public.page_views
  ADD COLUMN IF NOT EXISTS quality text NOT NULL DEFAULT 'human',
  ADD COLUMN IF NOT EXISTS quality_reason text;

CREATE INDEX IF NOT EXISTS page_views_quality_idx ON public.page_views (quality);

-- 2. Backfill quality for existing rows using UA heuristics
UPDATE public.page_views SET
  quality = 'bot',
  quality_reason = 'known-crawler-ua'
WHERE quality = 'human' AND user_agent ~* '(bot|crawl|spider|slurp|bingpreview|preview|lighthouse|headless|googlebot|bingbot|ahrefs|semrush|gptbot|claudebot|ccbot|petalbot|yandex|baidu|duckduckbot|facebookexternalhit|facebot|twitterbot|linkedinbot|slackbot|discordbot|telegrambot|whatsapp|applebot|chatgpt|perplexity|amazonbot|bytespider|cohere|anthropic|mj12bot|dotbot|seznambot|datadog|pingdom|uptimerobot|statuscake|newrelic|gtmetrix|pagespeed|monitor|scanner)';

-- Mark as suspicious: extremely consistent UAs with no referrer and high session counts (likely datacenter/spam)
UPDATE public.page_views SET
  quality = 'suspicious',
  quality_reason = 'no-ua'
WHERE quality = 'human' AND (user_agent IS NULL OR user_agent = '');

-- 3. Funnel events table
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id          bigserial PRIMARY KEY,
  visitor_id  text NOT NULL,
  session_id  text NOT NULL,
  event_type  text NOT NULL,
  path        text,
  product_slug text,
  value       numeric,
  meta        jsonb,
  quality     text NOT NULL DEFAULT 'human',
  country     text,
  source      text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.analytics_events TO authenticated;
GRANT ALL ON public.analytics_events TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.analytics_events_id_seq TO authenticated;
GRANT ALL ON SEQUENCE public.analytics_events_id_seq TO service_role;

ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read analytics_events" ON public.analytics_events
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX IF NOT EXISTS analytics_events_type_idx ON public.analytics_events (event_type, created_at DESC);
CREATE INDEX IF NOT EXISTS analytics_events_visitor_idx ON public.analytics_events (visitor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS analytics_events_session_idx ON public.analytics_events (session_id);
CREATE INDEX IF NOT EXISTS analytics_events_quality_idx ON public.analytics_events (quality);
