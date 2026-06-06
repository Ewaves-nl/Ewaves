
-- 1. Tighten discount_codes: split the ALL policy into explicit per-command admin-only policies
DROP POLICY IF EXISTS "Admins manage discount codes" ON public.discount_codes;
CREATE POLICY "Admins select discount codes" ON public.discount_codes
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins insert discount codes" ON public.discount_codes
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update discount codes" ON public.discount_codes
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete discount codes" ON public.discount_codes
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 2. Same for media_assets — make admin-only access explicit
DROP POLICY IF EXISTS "Admins manage media" ON public.media_assets;
CREATE POLICY "Admins select media" ON public.media_assets
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins insert media" ON public.media_assets
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update media" ON public.media_assets
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete media" ON public.media_assets
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 3. Lock down SECURITY DEFINER functions: revoke execute from anon/public
REVOKE EXECUTE ON FUNCTION public.validate_discount_code(text, numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.validate_discount_code(text, numeric) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
