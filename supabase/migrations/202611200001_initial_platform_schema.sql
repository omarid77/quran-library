-- Quran Library platform foundation.
-- Review and run manually in the Supabase SQL Editor. This file is not applied by the app.

create extension if not exists pgcrypto with schema extensions;

create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now()
);

create table public.ad_placements (
  placement text primary key,
  name_ar text not null,
  name_en text not null,
  is_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.ad_placements (placement, name_ar, name_en) values
  ('home_hero',     U&'\0627\0644\0645\0633\0627\062D\0629 \0627\0644\0631\0626\064A\0633\064A\0629', 'Home hero'),
  ('home_featured', U&'\0627\0644\0645\0633\0627\062D\0629 \0627\0644\0645\0645\064A\0632\0629',       'Featured area'),
  ('reciter_page',  U&'\0635\0641\062D\0629 \0627\0644\0642\0627\0631\0626',                           'Reciter page'),
  ('footer',        U&'\0627\0644\062A\0630\064A\064A\0644',                                           'Footer'),
  ('surah_page',    U&'\0635\0641\062D\0629 \0627\0644\0633\0648\0631\0629',                           'Surah page');

create table public.advertisements (
  id uuid primary key default gen_random_uuid(),
  placement text not null references public.ad_placements (placement),
  business_name text not null,
  title text not null,
  description text,
  image_path text,
  target_url text not null,
  status text not null default 'pending'
    check (status in ('draft', 'pending', 'approved', 'rejected', 'paused', 'expired')),
  start_at timestamptz not null,
  end_at timestamptz not null,
  rejection_reason text,
  created_by uuid references auth.users (id) on delete set null,
  reviewed_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint advertisements_business_name_length check (char_length(business_name) <= 120),
  constraint advertisements_title_length check (char_length(title) <= 120),
  constraint advertisements_description_length check (description is null or char_length(description) <= 500),
  constraint advertisements_https_target check (target_url ~* '^https://'),
  constraint advertisements_valid_schedule check (end_at > start_at),
  constraint advertisements_rejection_reason check (
    status <> 'rejected' or nullif(btrim(rejection_reason), '') is not null
  )
);

create table public.ad_review_log (
  id bigint generated always as identity primary key,
  advertisement_id uuid not null references public.advertisements (id) on delete restrict,
  reviewed_by uuid not null references auth.users (id) on delete restrict,
  previous_status text check (
    previous_status is null or previous_status in ('draft', 'pending', 'approved', 'rejected', 'paused', 'expired')
  ),
  new_status text not null
    check (new_status in ('draft', 'pending', 'approved', 'rejected', 'paused', 'expired')),
  rejection_reason text,
  notes text,
  created_at timestamptz not null default now()
);

create table public.ad_events (
  id bigint generated always as identity primary key,
  advertisement_id uuid not null references public.advertisements (id) on delete restrict,
  event_type text not null check (event_type in ('view', 'click')),
  placement text not null references public.ad_placements (placement),
  created_at timestamptz not null default now()
);

create table public.reciter_images (
  reciter_id integer primary key check (reciter_id > 0),
  image_path text not null,
  source text not null,
  license text not null,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

create index advertisements_public_listing_idx
  on public.advertisements (placement, start_at, end_at)
  where status = 'approved';
create index advertisements_status_created_idx
  on public.advertisements (status, created_at desc);
create index ad_review_log_advertisement_created_idx
  on public.ad_review_log (advertisement_id, created_at desc);
create index ad_events_ad_created_idx
  on public.ad_events (advertisement_id, created_at desc);
create index ad_events_placement_created_idx
  on public.ad_events (placement, created_at desc);
create index reciter_images_updated_at_idx
  on public.reciter_images (updated_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger ad_placements_set_updated_at
  before update on public.ad_placements
  for each row execute function public.set_updated_at();

create trigger advertisements_set_updated_at
  before update on public.advertisements
  for each row execute function public.set_updated_at();

create trigger reciter_images_set_updated_at
  before update on public.reciter_images
  for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

alter table public.admin_users enable row level security;
alter table public.ad_placements enable row level security;
alter table public.advertisements enable row level security;
alter table public.ad_review_log enable row level security;
alter table public.ad_events enable row level security;
alter table public.reciter_images enable row level security;

-- Admin-only operations. is_admin() is SECURITY DEFINER to avoid RLS recursion.
create policy "admins read admin users"
  on public.admin_users for select to authenticated
  using ((select public.is_admin()));

create policy "admins manage ad placements"
  on public.ad_placements for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "admins manage advertisements"
  on public.advertisements for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "admins read ad review log"
  on public.ad_review_log for select to authenticated
  using ((select public.is_admin()));

create policy "admins append ad review log"
  on public.ad_review_log for insert to authenticated
  with check ((select public.is_admin()));

create policy "admins read ad events"
  on public.ad_events for select to authenticated
  using ((select public.is_admin()));

create policy "admins append ad events"
  on public.ad_events for insert to authenticated
  with check ((select public.is_admin()));

create policy "admins manage reciter images"
  on public.reciter_images for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Public sign-up is controlled in Supabase Auth settings, not by this schema.
-- No trigger or policy creates an admin automatically. After creating the Auth user,
-- add its UUID manually in the SQL Editor as a trusted project owner:
-- insert into public.admin_users (user_id, role)
-- values ('<auth.users.id>', 'admin');

-- Table privileges are explicit; RLS policies above further restrict user access.
grant usage on schema public to authenticated, service_role;

revoke all on public.admin_users, public.ad_placements, public.advertisements,
  public.ad_review_log, public.ad_events, public.reciter_images
  from anon, authenticated;

grant select on public.admin_users to authenticated;
grant select, insert, update, delete on public.ad_placements, public.advertisements,
  public.reciter_images to authenticated;
grant select, insert on public.ad_review_log, public.ad_events to authenticated;

-- Trusted server Route Handlers use the service-role key; never expose it to clients.
grant select on public.admin_users to service_role;
grant select, insert on public.ad_review_log, public.ad_events to service_role;
grant all on public.ad_placements, public.advertisements,
  public.reciter_images to service_role;
