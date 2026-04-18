/* Morning Mirror: Tabelle + RLS. In Supabase SQL Editor einmal komplett ausfuehren. */

/* SCHRITT 0: Tabelle anlegen (falls noch nicht vorhanden) */
create table if not exists public.reflections (
  id bigint generated always as identity primary key,
  mood text not null,
  goal text not null,
  reflection_text text not null,
  created_at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete set null
);

/* SCHRITT 1: user_id nachziehen (falls die Tabelle schon existierte, aber ohne user_id) */
alter table public.reflections
  add column if not exists user_id uuid references auth.users (id) on delete set null;

/* SCHRITT 2: RLS aktivieren */
alter table public.reflections enable row level security;

/*
  OPTION A (Demo / Entwicklung, NICHT fuer Produktion):
  Jeder mit anon key kann lesen und einfuegen. Nur zum Testen ohne Login.
*/

drop policy if exists "reflections_select_dev_public" on public.reflections;
drop policy if exists "reflections_insert_dev_public" on public.reflections;

create policy "reflections_select_dev_public"
  on public.reflections
  for select
  to anon, authenticated
  using (true);

create policy "reflections_insert_dev_public"
  on public.reflections
  for insert
  to anon, authenticated
  with check (true);

/*
  Produktion (Auth, nur eigene Daten): siehe Datei supabase/rls_auth_production.sql
*/
