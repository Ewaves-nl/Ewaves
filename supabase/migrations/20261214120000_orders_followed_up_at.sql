alter table public.orders add column if not exists followed_up_at timestamptz;
comment on column public.orders.followed_up_at is 'When the shop followed up a failed or cancelled payment (admin "Opgevolgd").';
