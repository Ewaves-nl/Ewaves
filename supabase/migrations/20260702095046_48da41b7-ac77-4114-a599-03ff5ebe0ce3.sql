
-- 1. Remove public INSERT policy on contact_messages
DROP POLICY IF EXISTS "Anyone can send a message" ON public.contact_messages;

-- 2. Switch flagged SECURITY DEFINER function to SECURITY INVOKER
ALTER FUNCTION public.get_public_site_settings() SECURITY INVOKER;

-- 3. Give anonymous visitors read access to only the safe columns of the public settings row
GRANT SELECT (id, banner_enabled, banner_text, banner_code, banner_link, content)
  ON public.site_settings TO anon, authenticated;

DROP POLICY IF EXISTS "Public reads settings row 1" ON public.site_settings;
CREATE POLICY "Public reads settings row 1"
  ON public.site_settings
  FOR SELECT
  TO anon, authenticated
  USING (id = 1);
