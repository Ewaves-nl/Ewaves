alter table public.contact_messages add column if not exists handled_at timestamptz;
comment on column public.contact_messages.handled_at is 'When the shop answered or handled this message (admin "Afgehandeld").';
create policy "Admins update messages" on public.contact_messages for update to authenticated
  using (public.has_role(auth.uid(), 'admin'::app_role)) with check (public.has_role(auth.uid(), 'admin'::app_role));
