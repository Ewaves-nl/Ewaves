
-- ============ ROLES ============
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============ updated_at helper ============
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public
AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- ============ PRODUCTS ============
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  category TEXT NOT NULL,
  product_type TEXT NOT NULL DEFAULT 'e-crosser',
  street TEXT,
  price NUMERIC NOT NULL DEFAULT 0,
  old_price NUMERIC,
  status TEXT NOT NULL DEFAULT 'available',
  badge TEXT,
  stock INTEGER NOT NULL DEFAULT 0,
  power TEXT,
  top_speed TEXT,
  range_km TEXT,
  weight TEXT,
  battery TEXT,
  short_description TEXT,
  long_description TEXT,
  image_url TEXT,
  gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon, authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads visible products" ON public.products FOR SELECT TO anon, authenticated USING (is_visible = true OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage products" ON public.products FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER products_updated BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ BLOG ============
CREATE TABLE public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL DEFAULT '',
  cover_image TEXT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.blog_posts TO anon, authenticated;
GRANT ALL ON public.blog_posts TO service_role;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads published posts" ON public.blog_posts FOR SELECT TO anon, authenticated USING (is_published = true OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage posts" ON public.blog_posts FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER blog_updated BEFORE UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ SITE SETTINGS ============
CREATE TABLE public.site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  banner_enabled BOOLEAN NOT NULL DEFAULT false,
  banner_text TEXT,
  banner_code TEXT,
  banner_link TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins update settings" ON public.site_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
INSERT INTO public.site_settings (id, banner_enabled) VALUES (1, false);

-- ============ ORDERS admin read + update ============
CREATE POLICY "Admins read orders" ON public.orders FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update orders" ON public.orders FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
GRANT SELECT, UPDATE ON public.orders TO authenticated;

-- ============ CONTACT messages admin read ============
CREATE POLICY "Admins read messages" ON public.contact_messages FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
GRANT SELECT ON public.contact_messages TO authenticated;

-- ============ SEED products from existing hardcoded list ============
INSERT INTO public.products (slug, name, brand, category, street, price, old_price, status, badge, short_description, power, top_speed, range_km, weight, battery, stock, sort_order) VALUES
('79bike-falcon-pro-l1e','79Bike Falcon Pro — L1e','79Bike','instap','L1e',4490,4999,'deal','€500 korting','Krachtige elektrische crosser met perfecte balans tussen performance en controle. Beste prijs-kwaliteit keuze in onze line-up.','10.000 W','45 / 95 km/u','tot 120 km','59 kg','72V 35Ah (LG)',5,1),
('79bike-gt','79Bike GT','79Bike','gevorderd','offroad',5949,5999,'sale',NULL,'Sportieve offroad uitvoering met krachtige aandrijflijn.',NULL,NULL,NULL,NULL,NULL,3,2),
('altis-sigma','Altis Sigma','Altis','gevorderd','offroad',6999,NULL,'available',NULL,'Serieuze machine, geen lichte speelse e-crosser. Hoger zit­comfort en stevige bouw.','23 kW',NULL,NULL,NULL,'98V',2,3),
('altis-omega','Altis Omega','Altis','high-end','offroad',8999,NULL,'sold-out',NULL,'High-end Altis model voor de veeleisende rijder.',NULL,NULL,NULL,NULL,NULL,0,4),
('surron-hyper-bee','Sur-Ron Hyper Bee','Sur-Ron','instap','offroad',3250,NULL,'sold-out',NULL,'Compact en wendbaar instapmodel van Sur-Ron.',NULL,NULL,NULL,NULL,NULL,0,5),
('surron-light-bee','Sur-Ron Light Bee','Sur-Ron','instap','offroad',4799,NULL,'sold-out',NULL,'De klassieker. Lichtgewicht, wendbaar, betrouwbaar.',NULL,NULL,NULL,NULL,NULL,0,6),
('surron-ultra-bee-hp-2025-l3e','Sur-Ron Ultra Bee HP 2025 — L3e','Sur-Ron','high-end','L3e',7199,NULL,'available',NULL,'Nieuwste Ultra Bee HP met motor­kenteken. Door ons uitgebreid getest.',NULL,NULL,NULL,NULL,NULL,2,7),
('e-ride-pro-2-0','E-Ride Pro 2.0','E-Ride Pro','instap','offroad',5649,NULL,'available',NULL,'Toegankelijk instap E-Ride model met sterke specs.',NULL,NULL,NULL,NULL,NULL,3,8),
('e-ride-pro-3-0','E-Ride Pro 3.0','E-Ride Pro','gevorderd','offroad',6499,NULL,'available',NULL,'Doorontwikkelde 3.0 met meer vermogen en bereik.',NULL,NULL,NULL,NULL,NULL,2,9),
('e-ride-pro-sr','E-Ride Pro SR','E-Ride Pro','high-end','offroad',7449,7499,'sale',NULL,'Flagship van E-Ride. Bizar vermogen voor zo''n lichte e-motor. 6 maanden door ons gereden.','25 kW (piek)',NULL,NULL,NULL,NULL,1,10),
('talaria-komodo','Talaria Komodo','Talaria','high-end','offroad',6849,NULL,'sold-out',NULL,'Nieuwe high-end Talaria met agressieve geometrie.',NULL,NULL,NULL,NULL,NULL,0,11),
('talaria-sting-mx5','Talaria Sting MX5','Talaria','instap','offroad',5399,NULL,'sold-out',NULL,'Doorontwikkelde Sting MX5. Wendbaar en lichtgewicht.',NULL,NULL,NULL,NULL,NULL,0,12),
('ventus-v1-plus','Ventus V1+','Ventus','gevorderd','offroad',7699,NULL,'sold-out',NULL,'Hoger segment afwerking en specs. Sterk opkomend op de Nederlandse markt.','28 kW',NULL,NULL,NULL,NULL,0,13),
('stark-varg-alpha-80pk','Stark VARG Alpha — 80pk','Stark','high-end','offroad',9999,NULL,'sold-out',NULL,'High-end electric race machine van Stark Future.','80 pk',NULL,NULL,NULL,NULL,0,14);
