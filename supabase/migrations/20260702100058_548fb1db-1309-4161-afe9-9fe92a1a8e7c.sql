
-- part_categories table
CREATE TABLE public.part_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  short_description text,
  banner_url text,
  image_url text,
  icon text,
  bg_color text,
  label text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  seo_title text,
  meta_description text,
  og_image text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.part_categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.part_categories TO authenticated;
GRANT ALL ON public.part_categories TO service_role;

ALTER TABLE public.part_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public reads active part categories"
  ON public.part_categories FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admins read all part categories"
  ON public.part_categories FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins manage part categories"
  ON public.part_categories FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER part_categories_updated
  BEFORE UPDATE ON public.part_categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX part_categories_active_sort_idx
  ON public.part_categories (is_active, sort_order);

-- Extend products table
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS part_category_id uuid REFERENCES public.part_categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS sku text,
  ADD COLUMN IF NOT EXISTS article_number text,
  ADD COLUMN IF NOT EXISTS subcategory text,
  ADD COLUMN IF NOT EXISTS vat_percent numeric NOT NULL DEFAULT 21,
  ADD COLUMN IF NOT EXISTS stock_status text NOT NULL DEFAULT 'in_stock',
  ADD COLUMN IF NOT EXISTS delivery_time text,
  ADD COLUMN IF NOT EXISTS compatible_models jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS color text,
  ADD COLUMN IF NOT EXISTS dimensions text,
  ADD COLUMN IF NOT EXISTS warranty text,
  ADD COLUMN IF NOT EXISTS is_new boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_bestseller boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_sale boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS seo_title text,
  ADD COLUMN IF NOT EXISTS meta_description text;

CREATE INDEX IF NOT EXISTS products_part_category_idx
  ON public.products (part_category_id) WHERE part_category_id IS NOT NULL;

-- Seed default categories
INSERT INTO public.part_categories (slug, title, short_description, sort_order, label) VALUES
  ('banden', 'Banden', 'Banden voor alle modellen en terreinen.', 10, NULL),
  ('remmen', 'Remmen', 'Remschijven, remblokken en hydraulische systemen.', 20, NULL),
  ('add-ons', 'Add-ons', 'Upgrades en accessoires om je e-crosser te personaliseren.', 30, 'Populair'),
  ('stuur', 'Stuur', 'Sturen, handvatten en stuurpennen.', 40, NULL),
  ('gas', 'Gas', 'Gashendels en throttle-onderdelen.', 50, NULL),
  ('accu', 'Accu', 'Vervangings- en upgrade-accus.', 60, NULL),
  ('verlichting', 'Verlichting', 'Koplampen, achterlichten en LED-upgrades.', 70, NULL),
  ('display', 'Display', 'Dashboards en displays.', 80, NULL),
  ('motor', 'Motor', 'Motoren en controllers.', 90, NULL),
  ('zadels', 'Zadels', 'Comfort- en race-zadels.', 100, NULL),
  ('spatborden', 'Spatborden', 'Spatborden voor voor en achter.', 110, NULL),
  ('overige', 'Overige onderdelen', 'Alle andere onderdelen die niet in een categorie passen.', 999, NULL)
ON CONFLICT (slug) DO NOTHING;
