-- Run this in your Supabase Dashboard -> SQL Editor to enable cross-device library sync for Castly.

create table if not exists public.castly_user_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.castly_user_state enable row level security;

create policy "Users can read their own Castly state"
  on public.castly_user_state
  for select
  using (auth.uid() = user_id);

create policy "Users can insert their own Castly state"
  on public.castly_user_state
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own Castly state"
  on public.castly_user_state
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
