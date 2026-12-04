create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_]{3,32}$'),
  bio text not null default '' check (char_length(bio) <= 240),
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index profiles_username_lower_idx
  on public.profiles (lower(username));

create table public.user_emotions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 32),
  color text not null check (color ~ '^#[0-9A-Fa-f]{6}$'),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create unique index user_emotions_user_name_lower_idx
  on public.user_emotions (user_id, lower(name));

create index user_emotions_user_order_idx
  on public.user_emotions (user_id, is_active, sort_order, name);

insert into public.profiles (user_id, username)
select
  users.id,
  'mood_' || substr(replace(users.id::text, '-', ''), 1, 20)
from auth.users as users
on conflict (user_id) do nothing;

insert into public.user_emotions (user_id, name, color, sort_order)
select users.id, defaults.name, defaults.color, defaults.sort_order
from auth.users as users
cross join (
  values
    ('Happy', '#f2c66d', 1),
    ('Calm', '#8eae8d', 2),
    ('Grateful', '#6c9c9b', 3),
    ('Excited', '#ed987f', 4),
    ('Hopeful', '#80b5d5', 5),
    ('Loved', '#d887a0', 6),
    ('Tired', '#c5a77e', 7),
    ('Worried', '#a99bd4', 8),
    ('Sad', '#8798bf', 9),
    ('Frustrated', '#d87565', 10),
    ('Overwhelmed', '#927fae', 11),
    ('Other', '#a3a89a', 12)
) as defaults(name, color, sort_order)
on conflict (user_id, (lower(name))) do nothing;

insert into public.user_emotions (user_id, name, color, sort_order)
select distinct on (entries.user_id, lower(trim(legacy.emotion_name)))
  entries.user_id,
  trim(legacy.emotion_name),
  '#a3a89a',
  100
from public.mood_entries as entries
cross join lateral unnest(entries.emotions) as legacy(emotion_name)
where char_length(trim(legacy.emotion_name)) between 1 and 32
order by entries.user_id, lower(trim(legacy.emotion_name))
on conflict (user_id, (lower(name))) do nothing;

alter table public.mood_entries
  add constraint mood_entries_id_user_id_unique unique (id, user_id);

create table public.mood_entry_emotions (
  user_id uuid not null references auth.users (id) on delete cascade,
  entry_id uuid not null,
  emotion_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (entry_id, emotion_id),
  foreign key (entry_id, user_id)
    references public.mood_entries (id, user_id) on delete cascade,
  foreign key (emotion_id, user_id)
    references public.user_emotions (id, user_id) on delete restrict
);

create index mood_entry_emotions_user_entry_idx
  on public.mood_entry_emotions (user_id, entry_id);

insert into public.mood_entry_emotions (user_id, entry_id, emotion_id)
select distinct entries.user_id, entries.id, emotions.id
from public.mood_entries as entries
cross join lateral unnest(entries.emotions) as legacy(emotion_name)
join public.user_emotions as emotions
  on emotions.user_id = entries.user_id
  and lower(emotions.name) = lower(trim(legacy.emotion_name))
on conflict do nothing;

create or replace function public.create_mood_journal_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (user_id, username)
  values (
    new.id,
    'mood_' || substr(replace(new.id::text, '-', ''), 1, 20)
  )
  on conflict (user_id) do nothing;

  insert into public.user_emotions (user_id, name, color, sort_order)
  values
    (new.id, 'Happy', '#f2c66d', 1),
    (new.id, 'Calm', '#8eae8d', 2),
    (new.id, 'Grateful', '#6c9c9b', 3),
    (new.id, 'Excited', '#ed987f', 4),
    (new.id, 'Hopeful', '#80b5d5', 5),
    (new.id, 'Loved', '#d887a0', 6),
    (new.id, 'Tired', '#c5a77e', 7),
    (new.id, 'Worried', '#a99bd4', 8),
    (new.id, 'Sad', '#8798bf', 9),
    (new.id, 'Frustrated', '#d87565', 10),
    (new.id, 'Overwhelmed', '#927fae', 11),
    (new.id, 'Other', '#a3a89a', 12)
  on conflict (user_id, (lower(name))) do nothing;

  return new;
end;
$$;

revoke all on function public.create_mood_journal_user() from public, anon, authenticated;

create trigger create_mood_journal_user_after_signup
  after insert on auth.users
  for each row execute function public.create_mood_journal_user();

create trigger update_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_mood_entry_updated_at();

create trigger update_user_emotions_updated_at
  before update on public.user_emotions
  for each row execute function public.set_mood_entry_updated_at();

alter table public.profiles enable row level security;
alter table public.user_emotions enable row level security;
alter table public.mood_entry_emotions enable row level security;

create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can read their own emotions"
  on public.user_emotions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own emotions"
  on public.user_emotions for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own emotions"
  on public.user_emotions for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can read their own entry emotions"
  on public.mood_entry_emotions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can add their own entry emotions"
  on public.mood_entry_emotions for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can remove their own entry emotions"
  on public.mood_entry_emotions for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.user_emotions to authenticated;
grant select, insert, update, delete on public.mood_entry_emotions to authenticated;

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'mood-journal-avatars',
  'mood-journal-avatars',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Users can read their own mood journal avatar"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'mood-journal-avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

create policy "Users can upload their own mood journal avatar"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'mood-journal-avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

create policy "Users can update their own mood journal avatar"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'mood-journal-avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  )
  with check (
    bucket_id = 'mood-journal-avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

create policy "Users can delete their own mood journal avatar"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'mood-journal-avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

create or replace function public.save_mood_entry(
  p_entry_date date,
  p_note text,
  p_emotion_ids uuid[]
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_entry_id uuid;
  v_emotions text[];
  v_color text;
begin
  if v_user_id is null then
    raise exception 'Sign in is required to save a mood entry.';
  end if;

  if coalesce(cardinality(p_emotion_ids), 0) = 0 then
    raise exception 'Choose at least one emotion.';
  end if;

  if exists (
    select 1
    from unnest(p_emotion_ids) as requested(emotion_id)
    left join public.user_emotions as emotions
      on emotions.id = requested.emotion_id
      and emotions.user_id = v_user_id
      and emotions.is_active
    where emotions.id is null
  ) then
    raise exception 'One or more selected emotions are unavailable.';
  end if;

  select
    array_agg(emotions.name order by requested.position),
    (array_agg(emotions.color order by requested.position))[1]
  into v_emotions, v_color
  from (
    select requested.emotion_id, min(requested.position) as position
    from unnest(p_emotion_ids) with ordinality as requested(emotion_id, position)
    group by requested.emotion_id
  ) as requested
  join public.user_emotions as emotions
    on emotions.id = requested.emotion_id
    and emotions.user_id = v_user_id;

  insert into public.mood_entries (
    user_id,
    entry_date,
    color,
    emotions,
    note
  )
  values (
    v_user_id,
    p_entry_date,
    v_color,
    v_emotions,
    coalesce(p_note, '')
  )
  on conflict (user_id, entry_date) do update
  set
    color = excluded.color,
    emotions = excluded.emotions,
    note = excluded.note
  returning id into v_entry_id;

  delete from public.mood_entry_emotions
  where entry_id = v_entry_id
    and user_id = v_user_id;

  insert into public.mood_entry_emotions (user_id, entry_id, emotion_id)
  select v_user_id, v_entry_id, selected.emotion_id
  from (
    select distinct requested.emotion_id
    from unnest(p_emotion_ids) as requested(emotion_id)
  ) as selected;

  return v_entry_id;
end;
$$;

revoke all on function public.save_mood_entry(date, text, uuid[]) from public, anon;
grant execute on function public.save_mood_entry(date, text, uuid[]) to authenticated;
