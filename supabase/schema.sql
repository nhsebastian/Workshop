create table if not exists entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  name text not null,
  calories integer not null check (calories >= 0),
  created_at timestamptz not null default now()
);

create index if not exists entries_user_created_idx
  on entries (user_id, created_at desc);

alter table entries enable row level security;

drop policy if exists "anon read/write" on entries;
create policy "anon read/write" on entries
  for all to anon
  using (true)
  with check (true);
