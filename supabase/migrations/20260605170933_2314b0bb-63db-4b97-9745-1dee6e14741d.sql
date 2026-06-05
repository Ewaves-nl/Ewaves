DROP POLICY IF EXISTS "Public reads visible products" ON public.products;
CREATE POLICY "Public reads visible products" ON public.products FOR SELECT TO anon, authenticated USING (is_visible = true);
CREATE POLICY "Admins read all products" ON public.products FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;