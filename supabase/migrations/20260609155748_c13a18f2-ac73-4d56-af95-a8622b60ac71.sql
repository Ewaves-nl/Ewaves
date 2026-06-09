
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS products_is_featured_idx ON public.products (is_featured) WHERE is_featured = true;

-- Seed: huidige hardcoded featured slugs
UPDATE public.products SET is_featured = true
WHERE slug IN ('79bike-falcon-pro-l1e', 'e-ride-pro-sr', 'altis-sigma');
