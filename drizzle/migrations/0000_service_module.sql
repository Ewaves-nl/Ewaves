CREATE TABLE public.service_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL DEFAULT 'Algemeen',
  price numeric NOT NULL DEFAULT 0,
  vat_rate numeric NOT NULL DEFAULT 21,
  duration_minutes integer,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.service_tasks TO authenticated;
GRANT ALL ON public.service_tasks TO service_role;
ALTER TABLE public.service_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage service tasks" ON public.service_tasks FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER service_tasks_updated BEFORE UPDATE ON public.service_tasks FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.service_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_number text NOT NULL UNIQUE DEFAULT ('SV-' || to_char(now(), 'YYMMDD-HH24MISS')),
  customer_name text NOT NULL,
  customer_email text,
  customer_phone text,
  customer_address text,
  customer_postal_code text,
  customer_city text,
  vehicle text,
  status text NOT NULL DEFAULT 'aangemeld',
  complaint text,
  notes text,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  total numeric NOT NULL DEFAULT 0,
  invoice_id uuid REFERENCES public.invoices(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.service_jobs TO authenticated;
GRANT ALL ON public.service_jobs TO service_role;
ALTER TABLE public.service_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage service jobs" ON public.service_jobs FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER service_jobs_updated BEFORE UPDATE ON public.service_jobs FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();