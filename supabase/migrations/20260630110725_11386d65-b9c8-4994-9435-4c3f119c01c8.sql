
-- Restrict public access to site_settings; expose public fields via RPC
DROP POLICY IF EXISTS "Public reads settings" ON public.site_settings;

CREATE POLICY "Authenticated reads settings"
ON public.site_settings FOR SELECT
TO authenticated
USING (true);

REVOKE SELECT ON public.site_settings FROM anon;

CREATE OR REPLACE FUNCTION public.get_public_site_settings()
RETURNS TABLE (
  id integer,
  banner_enabled boolean,
  banner_text text,
  banner_code text,
  banner_link text,
  content jsonb
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, banner_enabled, banner_text, banner_code, banner_link, content
  FROM public.site_settings
  WHERE id = 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_site_settings() TO anon, authenticated;
