-- After the move to this Supabase project the id sequences were left behind the imported
-- rows, so new inserts collided with existing ids and were silently dropped (failed discount
-- attempts were never counted, so the code-guessing limit did not work).
select setval('public.discount_attempts_id_seq', greatest((select coalesce(max(id),0) from public.discount_attempts), 1));
select setval('public.page_views_id_seq', greatest((select coalesce(max(id),0) from public.page_views), 1));
select setval('public.analytics_events_id_seq', greatest((select coalesce(max(id),0) from public.analytics_events), 1));
-- Old attempts stored raw IP addresses; new ones only store a hash. Remove the old ones.
delete from public.discount_attempts where key like 'ip:%';
