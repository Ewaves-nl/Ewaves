
CREATE TABLE public.outreach_targets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  domain text,
  url text,
  category text,
  contact_name text,
  contact_email text,
  authority_score int,
  status text NOT NULL DEFAULT 'todo',
  priority int NOT NULL DEFAULT 3,
  notes text,
  follow_up_at date,
  contacted_at timestamptz,
  replied_at timestamptz,
  link_acquired_at timestamptz,
  link_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.outreach_targets TO authenticated;
GRANT ALL ON public.outreach_targets TO service_role;

ALTER TABLE public.outreach_targets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view outreach"   ON public.outreach_targets FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert outreach" ON public.outreach_targets FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update outreach" ON public.outreach_targets FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete outreach" ON public.outreach_targets FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER outreach_targets_set_updated_at
  BEFORE UPDATE ON public.outreach_targets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Seed the plan from earlier suggestions
INSERT INTO public.outreach_targets (name, domain, url, category, priority, status, notes) VALUES
  ('Kamer van Koophandel', 'kvk.nl', 'https://www.kvk.nl', 'Register', 1, 'todo', 'KvK profiel bijwerken met website URL'),
  ('Google Business Profile', 'google.com', 'https://business.google.com', 'Local', 1, 'todo', 'Website veld invullen'),
  ('Bing Places for Business', 'bing.com', 'https://www.bingplaces.com', 'Local', 2, 'todo', 'Aparte local listing'),
  ('Apple Business Connect', 'apple.com', 'https://businessconnect.apple.com', 'Local', 2, 'todo', 'Apple Maps'),
  ('DetailPage.nl', 'detailpage.nl', 'https://detailpage.nl', 'Directory', 3, 'todo', 'Dealer listing'),
  ('MotorTotaal.nl', 'motortotaal.nl', 'https://www.motortotaal.nl', 'Directory', 3, 'todo', 'Dealer listing'),
  ('Gaspedaal.nl', 'gaspedaal.nl', 'https://gaspedaal.nl', 'Directory', 3, 'todo', 'Dealer listing'),
  ('RDW erkenninglijst', 'rdw.nl', 'https://www.rdw.nl', 'Register', 2, 'todo', 'Alleen indien erkend'),
  ('EV-Database', 'ev-database.org', 'https://ev-database.org', 'Directory', 3, 'todo', 'Dealer pagina'),
  ('Motor-Forum.nl', 'motor-forum.nl', 'https://www.motor-forum.nl', 'Community', 3, 'todo', 'Community links'),
  ('MotorRAI.nl', 'motorrai.nl', 'https://www.motorrai.nl', 'Community', 3, 'todo', 'Community links'),
  ('Facebook groepen e-crosser NL/BE', 'facebook.com', 'https://www.facebook.com', 'Community', 3, 'todo', 'Brand references'),
  ('Nu.nl Auto / RTL Z / De Ondernemer', 'nu.nl', 'https://www.nu.nl', 'Press', 1, 'todo', 'Guest article AS 80+'),
  ('YouTube test ride videos', 'youtube.com', 'https://www.youtube.com', 'Content', 2, 'todo', '3 videos Sur-Ron/Talaria/79Bike'),
  ('Wikipedia Sur-Ron NL', 'wikipedia.org', 'https://nl.wikipedia.org', 'Reference', 2, 'todo', 'Source link'),
  ('Sur-Ron officiële dealerpagina', 'sur-ron.com', 'https://sur-ron.com', 'Manufacturer', 1, 'todo', 'EU dealer listing'),
  ('Talaria officiële dealerpagina', 'talaria.bike', 'https://talaria.bike', 'Manufacturer', 1, 'todo', 'EU dealer listing'),
  ('79Bike officiële dealerpagina', '79bike.com', 'https://79bike.com', 'Manufacturer', 1, 'todo', 'EU dealer listing');
