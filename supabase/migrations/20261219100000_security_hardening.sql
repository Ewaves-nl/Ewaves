-- Security hardening (december 2026).

-- 1. Generic rate limiting for public forms and endpoints. Keys are SHA-256 hashes
--    (purpose + client IP), so no raw IP address is stored. Only the service role
--    (server code) can touch the table or call the function.
create table if not exists public.rate_limit_hits (
  id bigserial primary key,
  key text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_limit_hits_key_created_idx on public.rate_limit_hits (key, created_at);
alter table public.rate_limit_hits enable row level security;
revoke all on public.rate_limit_hits from anon, authenticated;

-- Records one hit and returns true when the key is over its limit in the window.
create or replace function public.rate_limit_hit(_key text, _window_seconds integer, _max integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer;
begin
  if _key is null or length(_key) > 200 or _window_seconds not between 1 and 86400 or _max < 1 then
    return true;
  end if;
  -- Serialise hits on the same key so parallel requests cannot slip past the limit.
  perform pg_advisory_xact_lock(hashtext(_key));
  select count(*) into n from public.rate_limit_hits
   where key = _key and created_at > now() - make_interval(secs => _window_seconds);
  if n >= _max then
    return true;
  end if;
  insert into public.rate_limit_hits (key) values (_key);
  -- Occasional cleanup of rows older than a day.
  if random() < 0.01 then
    delete from public.rate_limit_hits where created_at < now() - interval '1 day';
  end if;
  return false;
end;
$$;
revoke all on function public.rate_limit_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer, integer) to service_role;

-- 2. Storage: only images (SVG for logos, uploaded by admins only), at most 25 MB per file (largest existing photo is ~23 MB).
update storage.buckets
   set file_size_limit = 26214400,
       allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'image/svg+xml']
 where id in ('product-images', 'blog-images');

-- 3. Field tampering: a signed-in user may only change their own display name,
--    never id or created_at.
revoke update on public.profiles from anon, authenticated;
grant update (full_name) on public.profiles to authenticated;
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);
