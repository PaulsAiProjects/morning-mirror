/*
  Nach Aktivierung von Login/Registrierung in der App einmal im Supabase SQL Editor ausfuehren.

  Effekt:
  - Alte Demo-Policies (everyone read/write) werden entfernt.
  - Nur eingeloggte Nutzer (role authenticated) duerfen lesen und einfuegen.
  - Jeder Nutzer sieht nur Zeilen mit user_id = auth.uid().
*/

drop policy if exists "reflections_select_dev_public" on public.reflections;
drop policy if exists "reflections_insert_dev_public" on public.reflections;

drop policy if exists "reflections_select_own" on public.reflections;
drop policy if exists "reflections_insert_own" on public.reflections;

create policy "reflections_select_own"
  on public.reflections
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "reflections_insert_own"
  on public.reflections
  for insert
  to authenticated
  with check (auth.uid() = user_id);
