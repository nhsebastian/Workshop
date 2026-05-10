-- Profiles: 1:1 with auth.users
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null check (role in ('coach', 'player')),
  created_at timestamptz not null default now()
);

-- Tasks
create table tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  due_date date,
  priority text not null default 'med' check (priority in ('low', 'med', 'high')),
  status text not null default 'todo' check (status in ('todo', 'doing', 'done')),
  assignee_id uuid not null references profiles(id) on delete cascade,
  created_by uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- updated_at trigger
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at := now();
  return new;
end;
$$ language plpgsql;

create trigger tasks_set_updated_at
before update on tasks
for each row execute function set_updated_at();

-- Player update guard: when an authenticated user is a player and is updating
-- their own row, only `status` (and `updated_at` from the trigger) may change.
create or replace function enforce_player_status_only() returns trigger as $$
declare
  caller_role text;
begin
  select role into caller_role from profiles where id = auth.uid();
  if caller_role = 'player' then
    if new.title is distinct from old.title
       or new.description is distinct from old.description
       or new.due_date is distinct from old.due_date
       or new.priority is distinct from old.priority
       or new.assignee_id is distinct from old.assignee_id
       or new.created_by is distinct from old.created_by then
      raise exception 'players may only update status';
    end if;
  end if;
  return new;
end;
$$ language plpgsql security definer;

create trigger tasks_enforce_player_status_only
before update on tasks
for each row execute function enforce_player_status_only();

-- RLS
alter table profiles enable row level security;
alter table tasks enable row level security;

-- profiles: any authenticated user can read; users can insert their own row
create policy "profiles_read_all" on profiles
  for select to authenticated using (true);

create policy "profiles_insert_self" on profiles
  for insert to authenticated with check (id = auth.uid());

-- tasks: coach has full access
create policy "tasks_coach_all" on tasks
  for all to authenticated
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'coach'))
  with check (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'coach'));

-- tasks: player can read own
create policy "tasks_player_select_own" on tasks
  for select to authenticated
  using (assignee_id = auth.uid());

-- tasks: player can update own (column-level guard is in the trigger above)
create policy "tasks_player_update_own" on tasks
  for update to authenticated
  using (assignee_id = auth.uid())
  with check (assignee_id = auth.uid());
