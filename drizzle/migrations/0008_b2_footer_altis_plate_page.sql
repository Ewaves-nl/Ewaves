-- Footer: Altis in the Merken column (dealer order) and the plate landing page in Motoren.
UPDATE public.site_settings
SET content = jsonb_set(content, '{footer,columns,1,links}', '[
  {"to":"/sur-ron","label":"Sur-Ron"},
  {"to":"/talaria","label":"Talaria"},
  {"to":"/e-ride-pro","label":"E-Ride Pro"},
  {"to":"/79bike","label":"79Bike"},
  {"to":"/altis","label":"Altis"},
  {"to":"/apexx","label":"Apexx"}
]'::jsonb)
WHERE content->'footer'->'columns'->1->>'title' = 'Merken';

UPDATE public.site_settings
SET content = jsonb_set(
  content,
  '{footer,columns,0,links}',
  (
    SELECT jsonb_agg(elem ORDER BY ord)
    FROM (
      SELECT elem, ord::numeric AS ord FROM jsonb_array_elements(content->'footer'->'columns'->0->'links') WITH ORDINALITY AS t(elem, ord)
      UNION ALL
      SELECT '{"to":"/elektrische-crossmotor-met-kenteken","label":"Met kenteken"}'::jsonb, 2.5
    ) s
  )
)
WHERE content->'footer'->'columns'->0->>'title' = 'Motoren'
  AND NOT (content->'footer'->'columns'->0->'links' @> '[{"to":"/elektrische-crossmotor-met-kenteken"}]'::jsonb);