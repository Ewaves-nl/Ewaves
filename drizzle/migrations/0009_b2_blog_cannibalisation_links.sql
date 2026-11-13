-- Kenteken: main guide + distinct angles; all three link to the guide and the plate landing page.
UPDATE public.blog_posts SET
  seo_title = 'E-crosser kenteken: L1e of L3e uitgelegd',
  content = '<p>Zoek je direct een model? Bekijk alle <a href="/elektrische-crossmotor-met-kenteken">elektrische crossmotoren met kenteken</a> die wij leveren, met L1e- of L3e-kenteken.</p>' || content
WHERE slug = 'e-crosser-kenteken-l1e-l3e-uitleg' AND position('href="/elektrische-crossmotor-met-kenteken"' in content) = 0;

UPDATE public.blog_posts SET
  seo_title = 'E-crosser op kenteken: rijbewijs en valkuilen',
  seo_description = 'Wat betekent op kenteken bij een e-crosser? Welk rijbewijs per categorie, hoe het zit met verzekering en wegenbelasting, en veelgemaakte fouten.',
  content = '<p>Dit artikel gaat over rijbewijs, verzekering en veelgemaakte fouten. De volledige uitleg over de categorieën staat in onze <a href="/blog/e-crosser-kenteken-l1e-l3e-uitleg">kentekengids: L1e of L3e uitgelegd</a>. Alle modellen die wij met kenteken leveren vind je op <a href="/elektrische-crossmotor-met-kenteken">elektrische crossmotor met kenteken kopen</a>.</p>' || content
WHERE slug = 'elektrische-crosser-kenteken-2026' AND position('href="/elektrische-crossmotor-met-kenteken"' in content) = 0;

UPDATE public.blog_posts SET
  content = '<p>Dit artikel gaat specifiek over E-Ride Pro. Algemene uitleg vind je in de <a href="/blog/e-crosser-kenteken-l1e-l3e-uitleg">kentekengids: L1e of L3e uitgelegd</a>, en alle modellen met kenteken op <a href="/elektrische-crossmotor-met-kenteken">elektrische crossmotor met kenteken kopen</a>.</p>' || content
WHERE slug = 'e-ride-pro-kenteken-l1e-l3e-rijbewijs' AND position('href="/elektrische-crossmotor-met-kenteken"' in content) = 0;

-- E-Ride Pro: informative titles, first paragraph links to the brand page.
UPDATE public.blog_posts SET
  seo_title = 'Waar let je op bij het kopen van een E-Ride Pro?',
  seo_description = 'Waar let je op bij het kopen van een E-Ride Pro? De modellen op een rij, welke uitvoeringen met kenteken leverbaar zijn en waar je op let bij aankoop.',
  content = replace(content, 'Wil je een <strong>E-Ride Pro kopen in Nederland</strong>?', 'Wil je een <a href="/e-ride-pro"><strong>E-Ride Pro kopen in Nederland</strong></a>?')
WHERE slug = 'e-ride-pro-kopen-nederland';

UPDATE public.blog_posts SET
  seo_title = 'E-Ride Pro 2.0 SE vs 3.0 vs 4.0 vs SR: verschillen',
  seo_description = 'Mini R, 2.0 SE, 3.0, 4.0 en SR naast elkaar: piekvermogen, accu, gewicht, wielen en kenteken, en voor welk type rijder elk model bedoeld is.',
  content = replace(content, 'Daaronder lees je voor welk type rijder elk model bedoeld is.</p>', 'Daaronder lees je voor welk type rijder elk model bedoeld is. Alle actuele modellen en prijzen staan op onze <a href="/e-ride-pro">E-Ride Pro-pagina</a>.</p>')
WHERE slug = 'e-ride-pro-modellen-vergeleken';

-- Sur-Ron vs Talaria: practical angle, first paragraph links to the commercial comparison.
UPDATE public.blog_posts SET
  seo_title = 'Sur-Ron of Talaria? Karakter en praktijkadvies',
  seo_description = 'Sur-Ron of Talaria? Het rijkarakter van beide merken, voor welk type rijder elk merk past en ons advies, met de belangrijkste modellen naast elkaar.',
  content = replace(content, 'zodat jij de juiste keuze maakt.</p>', 'zodat jij de juiste keuze maakt. Zoek je de specificaties per model naast elkaar? Bekijk dan onze <a href="/vergelijken/talaria-vs-sur-ron">Talaria vs Sur-Ron vergelijking</a>.</p>')
WHERE slug = 'sur-ron-vs-talaria-2026';

-- 79Bike Falcon Pro: informative title, first paragraph links to the product page.
UPDATE public.blog_posts SET
  seo_title = '79Bike Falcon Pro kopen: waar let je op?',
  seo_description = 'Een 79Bike Falcon Pro kopen in Nederland? Waar je op let, de valkuilen van grijze import en waarom je bij een officiële dealer koopt.',
  content = replace(content, 'honderden euros bespaart.</p>', 'honderden euros bespaart. Prijs, voorraad en specificaties staan op de <a href="/e-crossers/79bike-falcon-pro">productpagina van de 79Bike Falcon Pro</a>.</p>')
WHERE slug = '79bike-falcon-pro-kopen-nederland';