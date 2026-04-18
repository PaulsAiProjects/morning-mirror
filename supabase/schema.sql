create table if not exists public.reflections (
  id bigint generated always as identity primary key,
  mood text not null,
  goal text not null,
  reflection_text text not null,
  created_at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete set null
);
