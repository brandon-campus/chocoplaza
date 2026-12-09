-- Apariencia y contenido editables por el admin: marca, textos de la app, anuncio y fotos de portada.
-- Todos leen (la app pública los necesita); solo el admin escribe.

-- Una sola fila con la configuración en jsonb. Lo que falte en `content` usa el valor por defecto del código.
create table public.site_settings (
  id boolean primary key default true check (id),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null
);
insert into public.site_settings (id) values (true);

alter table public.site_settings enable row level security;
create policy "site_settings: todos leen" on public.site_settings for select to anon, authenticated using (true);
create policy "site_settings: admin edita" on public.site_settings for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Fotos de la portada (carrusel del inicio)
create table public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  image_url text not null check (image_url ~ '^https://'),
  title text check (char_length(title) <= 80),
  credit text check (char_length(credit) <= 80),
  sort int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index hero_slides_sort_idx on public.hero_slides (sort, created_at);

alter table public.hero_slides enable row level security;
create policy "hero_slides: todos leen las activas" on public.hero_slides for select to anon, authenticated
  using (is_active or (select private.is_admin()));
create policy "hero_slides: admin crea" on public.hero_slides for insert to authenticated with check ((select private.is_admin()));
create policy "hero_slides: admin edita" on public.hero_slides for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "hero_slides: admin borra" on public.hero_slides for delete to authenticated using ((select private.is_admin()));

-- El admin sube a media/site/ (logo y portada). Borrar ya lo permite la política existente de media.
create policy "media: el admin sube a site" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = 'site' and (select private.is_admin()));

-- Los cambios llegan en vivo a la app abierta
alter publication supabase_realtime add table public.site_settings, public.hero_slides;
