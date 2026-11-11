ALTER TABLE public.discount_codes
  ADD COLUMN IF NOT EXISTS max_uses_per_customer integer,
  ADD COLUMN IF NOT EXISTS applies_to text[] NOT NULL DEFAULT '{}';
CREATE UNIQUE INDEX IF NOT EXISTS discount_codes_code_upper_uidx ON public.discount_codes (upper(code));

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS discount_code text,
  ADD COLUMN IF NOT EXISTS discount_type text,
  ADD COLUMN IF NOT EXISTS discount_value numeric,
  ADD COLUMN IF NOT EXISTS discount_amount numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS shipping_cost numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_counted boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS public.discount_attempts (
  id bigserial PRIMARY KEY,
  key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.discount_attempts TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.discount_attempts_id_seq TO service_role;
ALTER TABLE public.discount_attempts ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS discount_attempts_key_idx ON public.discount_attempts (key, created_at);

-- Count a code usage only once, when the order becomes paid (webhook or admin).
CREATE OR REPLACE FUNCTION public.count_discount_on_paid()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.discount_code IS NOT NULL AND NOT NEW.discount_counted
     AND (NEW.status = 'paid' OR NEW.payment_status = 'paid') THEN
    UPDATE public.discount_codes SET uses = uses + 1 WHERE upper(code) = upper(NEW.discount_code);
    NEW.discount_counted := true;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.count_discount_on_paid() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS orders_count_discount ON public.orders;
CREATE TRIGGER orders_count_discount BEFORE INSERT OR UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.count_discount_on_paid();

-- Old client-callable validator exposed code details; validation now happens server-side only.
REVOKE EXECUTE ON FUNCTION public.validate_discount_code(text, numeric) FROM PUBLIC, anon, authenticated;