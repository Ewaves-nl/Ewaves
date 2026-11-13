-- Owner-confirmed facts: showroom/werkplaats only by appointment (no fixed hours),
-- dealer of all six brands, and a footer column linking to the brand pages.
UPDATE public.site_settings
SET content = jsonb_set(
      jsonb_set(
        jsonb_set(
          content,
          '{company,hours}',
          '[{"day": "Showroom en werkplaats", "time": "Uitsluitend op afspraak"}]'::jsonb,
          true
        ),
        '{footer,description}',
        '"Officieel dealer van Sur-Ron, Talaria, E-Ride Pro, 79Bike, Altis en Apexx. Verkoop, onderdelen en eigen werkplaats in Heemstede, uitsluitend op afspraak."'::jsonb,
        true
      ),
      '{footer,columns}',
      (
        SELECT jsonb_agg(col ORDER BY ord)
        FROM (
          SELECT c AS col, (i * 2) AS ord
          FROM jsonb_array_elements(COALESCE(content->'footer'->'columns', '[]'::jsonb)) WITH ORDINALITY AS t(c, i)
          WHERE c->>'title' <> 'Merken'
          UNION ALL
          SELECT '{"title": "Merken", "links": [
            {"to": "/sur-ron", "label": "Sur-Ron"},
            {"to": "/talaria", "label": "Talaria"},
            {"to": "/e-ride-pro", "label": "E-Ride Pro"},
            {"to": "/79bike", "label": "79Bike"},
            {"to": "/apexx", "label": "Apexx"}
          ]}'::jsonb, 3
        ) s
      ),
      true
    ),
    updated_at = now()
WHERE id = 1;