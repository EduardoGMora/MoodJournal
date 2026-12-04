create table public.mood_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  entry_date date not null,
  color text not null check (color ~ '^#[0-9A-Fa-f]{6}$'),
  emotions text[] not null default '{}',
  note text not null default '' check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, entry_date)
);

create index mood_entries_user_date_idx
  on public.mood_entries (user_id, entry_date);

alter table public.mood_entries enable row level security;

create policy "Users can read their own mood entries"
  on public.mood_entries for select
  using (auth.uid() = user_id);

create policy "Users can create their own mood entries"
  on public.mood_entries for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own mood entries"
  on public.mood_entries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own mood entries"
  on public.mood_entries for delete
  using (auth.uid() = user_id);

create function public.set_mood_entry_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_mood_entry_updated_at
  before update on public.mood_entries
  for each row execute function public.set_mood_entry_updated_at();
