
ALTER TABLE public.invoices DROP CONSTRAINT IF EXISTS invoices_status_check;
ALTER TABLE public.invoices ADD CONSTRAINT invoices_status_check
  CHECK (status IN ('concept','verzonden','betaald','gedeeltelijk_betaald','vervallen','geannuleerd'));

ALTER TABLE public.invoices
  ADD COLUMN IF NOT EXISTS header_description text,
  ADD COLUMN IF NOT EXISTS invoice_discount_type text NOT NULL DEFAULT 'percent' CHECK (invoice_discount_type IN ('percent','amount')),
  ADD COLUMN IF NOT EXISTS invoice_discount_value numeric(12,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_total numeric(12,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reverse_charge boolean NOT NULL DEFAULT false;

ALTER TABLE public.invoice_items
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS discount_percent numeric(5,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_amount numeric(12,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS line_discount_total numeric(12,2) NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.generate_invoice_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  yr text := to_char(now(), 'YYYY');
  next_seq int;
BEGIN
  SELECT COALESCE(MAX( (regexp_replace(invoice_number, '^(EW|INV)-' || yr || '-', ''))::int ), 0) + 1
    INTO next_seq
  FROM public.invoices
  WHERE invoice_number ~ ('^(EW|INV)-' || yr || '-\d+$');
  RETURN 'EW-' || yr || '-' || lpad(next_seq::text, 4, '0');
END;
$$;
