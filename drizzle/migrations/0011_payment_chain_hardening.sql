ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS payment_note text,
  ADD COLUMN IF NOT EXISTS amount_refunded numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS amount_charged_back numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS paid_at timestamptz,
  ADD COLUMN IF NOT EXISTS authorized_at timestamptz,
  ADD COLUMN IF NOT EXISTS capture_before timestamptz,
  ADD COLUMN IF NOT EXISTS is_test boolean NOT NULL DEFAULT false;

UPDATE public.orders SET paid_at = created_at
  WHERE paid_at IS NULL AND payment_status = 'paid' AND (discount_code IS NULL OR discount_counted);

CREATE INDEX IF NOT EXISTS orders_status_idx ON public.orders (status);

CREATE TABLE public.order_emails (
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  kind text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (order_id, kind)
);
GRANT SELECT ON public.order_emails TO authenticated;
GRANT ALL ON public.order_emails TO service_role;
ALTER TABLE public.order_emails ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read order emails" ON public.order_emails
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));