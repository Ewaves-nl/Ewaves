DROP POLICY IF EXISTS "Public reads published posts" ON public.blog_posts;
CREATE POLICY "Public reads published posts" ON public.blog_posts FOR SELECT TO anon, authenticated USING (is_published = true);
DROP POLICY IF EXISTS "Public reads visible faqs" ON public.faqs;
CREATE POLICY "Public reads visible faqs" ON public.faqs FOR SELECT TO anon, authenticated USING (is_visible = true);
DROP POLICY IF EXISTS "Public reads visible testimonials" ON public.testimonials;
CREATE POLICY "Public reads visible testimonials" ON public.testimonials FOR SELECT TO anon, authenticated USING (is_visible = true);
GRANT SELECT ON public.blog_posts, public.faqs, public.testimonials TO anon, authenticated;