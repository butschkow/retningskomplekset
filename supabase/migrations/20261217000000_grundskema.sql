-- Retningskomplekset: grundskema
create table public.hold (
  id uuid primary key default gen_random_uuid(),
  navn text not null unique,
  oprettet timestamptz not null default now()
);

create table public.profiler (
  id uuid primary key references auth.users (id) on delete cascade,
  navn text not null,
  email text not null,
  rolle text not null default 'elev' check (rolle in ('admin', 'instruktoer', 'elev')),
  aktiv boolean not null default true,
  hold_id uuid references public.hold (id) on delete set null,
  oprettet timestamptz not null default now()
);

create table public.forloeb (
  id uuid primary key default gen_random_uuid(),
  navn text not null,
  beskrivelse text not null default '',
  emner text[] not null,
  antal_opgaver int not null default 12 check (antal_opgaver between 1 and 100),
  bestaaelse_pct int not null default 80 check (bestaaelse_pct between 1 and 100),
  max_forsoeg int check (max_forsoeg is null or max_forsoeg >= 1),
  aktiv boolean not null default true,
  oprettet timestamptz not null default now()
);

-- Forsøg indeholder facit, så elever må ikke læse tabellen direkte.
-- Al adgang sker fra serveren med service-nøglen efter adgangstjek.
create table public.forsoeg (
  id uuid primary key default gen_random_uuid(),
  bruger_id uuid not null references public.profiler (id) on delete cascade,
  forloeb_id uuid not null references public.forloeb (id) on delete cascade,
  opgaver jsonb not null,
  svar jsonb,
  resultat jsonb,
  score int,
  maks int,
  bestaaet boolean,
  startet timestamptz not null default now(),
  afsluttet timestamptz
);
create index forsoeg_bruger_idx on public.forsoeg (bruger_id, forloeb_id);
create index profiler_hold_idx on public.profiler (hold_id);

create or replace function public.min_rolle() returns text
language sql stable security definer set search_path = '' as $$
  select rolle from public.profiler where id = (select auth.uid()) and aktiv
$$;
revoke execute on function public.min_rolle() from public, anon;
grant execute on function public.min_rolle() to authenticated;

alter table public.hold enable row level security;
alter table public.profiler enable row level security;
alter table public.forloeb enable row level security;
alter table public.forsoeg enable row level security;

create policy "egen profil eller personale" on public.profiler for select to authenticated
  using (id = (select auth.uid()) or (select public.min_rolle()) in ('admin', 'instruktoer'));

create policy "hold kan læses af aktive" on public.hold for select to authenticated
  using ((select public.min_rolle()) is not null);
create policy "admin skriver hold" on public.hold for all to authenticated
  using ((select public.min_rolle()) = 'admin') with check ((select public.min_rolle()) = 'admin');

create policy "aktive forløb kan læses" on public.forloeb for select to authenticated
  using ((aktiv and (select public.min_rolle()) is not null) or (select public.min_rolle()) = 'admin');
create policy "admin skriver forløb" on public.forloeb for all to authenticated
  using ((select public.min_rolle()) = 'admin') with check ((select public.min_rolle()) = 'admin');

insert into public.forloeb (navn, beskrivelse, emner, antal_opgaver, bestaaelse_pct)
values (
  'Retningskomplekset – grundforløb',
  'Gennemgå alle emner og bestå eksamen.',
  array['vindretninger', 'luv_laa', 'skaer_op_fald_af', 'stagvende_bomme', 'rumme_skralle', 'sammensat'],
  12, 80
);
