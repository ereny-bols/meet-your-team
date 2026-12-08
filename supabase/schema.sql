-- =====================================================
-- MeetYourTeam — Supabase schema (idempotent)
-- Run in: Supabase -> SQL Editor -> New query -> Run
-- Safe to run more than once.
-- =====================================================

create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

-- ===================== PROFILES =====================
create table if not exists public.profiles (
  id                 uuid primary key references auth.users(id) on delete cascade,
  name               text not null default '',
  email              text unique not null,
  role               text not null default 'student',
  avatar_url         text,
  bio                text,
  university         text,
  major              text,
  year               text,
  location           text,
  timezone           text,
  hours_per_week     int default 10,
  working_preference text,
  github_url         text,
  linkedin_url       text,
  portfolio_url      text,
  interests          text[] default '{}',
  preferred_roles    text[] default '{}',
  match_rate         text,
  created_at         timestamptz default now(),
  updated_at         timestamptz default now()
);

alter table public.profiles enable row level security;
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
create policy "Profiles are viewable by everyone" on public.profiles for select using (true);
drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- ===================== SKILLS =====================
create table if not exists public.skills (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references public.profiles(id) on delete cascade not null,
  name       text not null,
  level      text not null default 'Intermediate',
  category   text not null default 'Other',
  years      numeric default 0,
  verified   boolean default false,
  created_at timestamptz default now(),
  unique (user_id, name)
);

alter table public.skills enable row level security;
drop policy if exists "Skills are viewable by everyone" on public.skills;
create policy "Skills are viewable by everyone" on public.skills for select using (true);
drop policy if exists "Users can manage own skills" on public.skills;
create policy "Users can manage own skills" on public.skills for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ===================== PROJECTS =====================
create table if not exists public.projects (
  id                  uuid primary key default gen_random_uuid(),
  title               text not null,
  summary             text,
  category            text default 'Web Application',
  type                text default 'Hackathon',
  status              text default 'Active Recruitment',
  urgency             text default 'Medium',
  max_members         int default 4,
  deadline            text,
  tags                text[] default '{}',
  looking_for         text[] default '{}',
  team_lead_id        uuid references public.profiles(id) on delete set null,
  compatibility_score int default 0,
  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

alter table public.projects enable row level security;
drop policy if exists "Projects viewable by everyone" on public.projects;
create policy "Projects viewable by everyone" on public.projects for select using (true);
drop policy if exists "Leads can create projects" on public.projects;
create policy "Leads can create projects" on public.projects for insert with check (auth.uid() = team_lead_id);
drop policy if exists "Lead can update own project" on public.projects;
create policy "Lead can update own project" on public.projects for update using (auth.uid() = team_lead_id) with check (auth.uid() = team_lead_id);
drop policy if exists "Lead can delete own project" on public.projects;
create policy "Lead can delete own project" on public.projects for delete using (auth.uid() = team_lead_id);

-- ===================== MILESTONES =====================
create table if not exists public.project_milestones (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade not null,
  name       text not null,
  done       boolean default false,
  sort_order int default 0
);

alter table public.project_milestones enable row level security;
drop policy if exists "Milestones viewable by everyone" on public.project_milestones;
create policy "Milestones viewable by everyone" on public.project_milestones for select using (true);
drop policy if exists "Lead manages milestones" on public.project_milestones;
create policy "Lead manages milestones" on public.project_milestones for all
  using (exists (select 1 from public.projects p where p.id = project_id and p.team_lead_id = auth.uid()))
  with check (exists (select 1 from public.projects p where p.id = project_id and p.team_lead_id = auth.uid()));

-- ===================== TEAMS =====================
create table if not exists public.teams (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  name       text not null,
  status     text default 'Active',
  created_at timestamptz default now()
);

create unique index if not exists teams_project_id_key on public.teams (project_id) where project_id is not null;

alter table public.teams enable row level security;
drop policy if exists "Teams viewable by everyone" on public.teams;
create policy "Teams viewable by everyone" on public.teams for select using (true);
drop policy if exists "Authenticated can create teams" on public.teams;
create policy "Authenticated can create teams" on public.teams for insert with check (
  auth.uid() is not null
  and (project_id is null or exists (select 1 from public.projects p where p.id = project_id and p.team_lead_id = auth.uid()))
);
drop policy if exists "Leads can update teams" on public.teams;
create policy "Leads can update teams" on public.teams for update using (
  exists (select 1 from public.projects p where p.id = project_id and p.team_lead_id = auth.uid())
);

-- ===================== TEAM MEMBERS =====================
create table if not exists public.team_members (
  id        uuid primary key default gen_random_uuid(),
  team_id   uuid references public.teams(id) on delete cascade not null,
  user_id   uuid references public.profiles(id) on delete cascade not null,
  role      text default 'Member',
  joined_at timestamptz default now(),
  unique (team_id, user_id)
);

create or replace function public.is_team_member(p_team uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.team_members where team_id = p_team and user_id = auth.uid());
$$;

alter table public.team_members enable row level security;
drop policy if exists "Team members viewable by everyone" on public.team_members;
create policy "Team members viewable by everyone" on public.team_members for select using (true);
drop policy if exists "Users can join teams" on public.team_members;
create policy "Users can join teams" on public.team_members for insert with check (
  user_id = auth.uid()
  or exists (
    select 1 from public.teams t join public.projects p on p.id = t.project_id
    where t.id = team_id and p.team_lead_id = auth.uid()
  )
);
drop policy if exists "Users can leave teams" on public.team_members;
create policy "Users can leave teams" on public.team_members for delete using (user_id = auth.uid());

-- ===================== INVITATIONS =====================
create table if not exists public.invitations (
  id         uuid primary key default gen_random_uuid(),
  from_user  uuid references public.profiles(id) on delete cascade not null,
  to_user    uuid references public.profiles(id) on delete cascade not null,
  project_id uuid references public.projects(id) on delete cascade,
  status     text default 'pending',
  message    text,
  created_at timestamptz default now()
);

alter table public.invitations enable row level security;
drop policy if exists "Users see their invitations" on public.invitations;
create policy "Users see their invitations" on public.invitations for select using (auth.uid() = from_user or auth.uid() = to_user);
drop policy if exists "Users can send invitations" on public.invitations;
create policy "Users can send invitations" on public.invitations for insert with check (auth.uid() = from_user);
drop policy if exists "Recipient can respond" on public.invitations;
create policy "Recipient can respond" on public.invitations for update using (auth.uid() = to_user) with check (auth.uid() = to_user);

-- ===================== KANBAN =====================
create table if not exists public.kanban_columns (
  id         uuid primary key default gen_random_uuid(),
  team_id    uuid references public.teams(id) on delete cascade not null,
  col_key    text not null default 'todo',
  title      text not null,
  color      text default 'bg-slate-100 text-slate-700',
  sort_order int default 0,
  unique (team_id, col_key)
);

alter table public.kanban_columns enable row level security;
drop policy if exists "Columns viewable by team" on public.kanban_columns;
create policy "Columns viewable by team" on public.kanban_columns for select using (public.is_team_member(team_id));
drop policy if exists "Team members manage columns" on public.kanban_columns;
create policy "Team members manage columns" on public.kanban_columns for all using (public.is_team_member(team_id)) with check (public.is_team_member(team_id));

create table if not exists public.tasks (
  id          uuid primary key default gen_random_uuid(),
  column_id   uuid references public.kanban_columns(id) on delete cascade not null,
  team_id     uuid references public.teams(id) on delete cascade not null,
  title       text not null,
  description text,
  tag         text default 'Feature',
  priority    text default 'Medium',
  assignee_id uuid references public.profiles(id) on delete set null,
  comments    int default 0,
  sort_order  int default 0,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

alter table public.tasks enable row level security;
drop policy if exists "Tasks viewable by team" on public.tasks;
create policy "Tasks viewable by team" on public.tasks for select using (public.is_team_member(team_id));
drop policy if exists "Team members manage tasks" on public.tasks;
create policy "Team members manage tasks" on public.tasks for all using (public.is_team_member(team_id)) with check (public.is_team_member(team_id));

-- ===================== NOTIFICATIONS =====================
create table if not exists public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references public.profiles(id) on delete cascade not null,
  type       text not null default 'system',
  title      text not null,
  message    text,
  read       boolean default false,
  action_url text,
  created_at timestamptz default now()
);

alter table public.notifications enable row level security;
drop policy if exists "Users see own notifications" on public.notifications;
create policy "Users see own notifications" on public.notifications for select using (auth.uid() = user_id);
drop policy if exists "Signed-in users can notify" on public.notifications;
create policy "Signed-in users can notify" on public.notifications for insert with check (auth.uid() is not null);
drop policy if exists "Users mark read" on public.notifications;
create policy "Users mark read" on public.notifications for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users delete own notifications" on public.notifications;
create policy "Users delete own notifications" on public.notifications for delete using (auth.uid() = user_id);

-- ===================== TEAM CHAT =====================
create table if not exists public.messages (
  id         uuid primary key default gen_random_uuid(),
  team_id    uuid references public.teams(id) on delete cascade not null,
  user_id    uuid references public.profiles(id) on delete cascade not null,
  content    text not null,
  created_at timestamptz default now()
);

alter table public.messages enable row level security;
drop policy if exists "Team messages visible to members" on public.messages;
create policy "Team messages visible to members" on public.messages for select using (public.is_team_member(team_id));
drop policy if exists "Members can send messages" on public.messages;
create policy "Members can send messages" on public.messages for insert with check (auth.uid() = user_id and public.is_team_member(team_id));

-- ===================== INDEXES =====================
create index if not exists tasks_team_idx on public.tasks (team_id);
create index if not exists tasks_column_idx on public.tasks (column_id);
create index if not exists kanban_team_idx on public.kanban_columns (team_id);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);
create index if not exists invitations_to_idx on public.invitations (to_user);
create index if not exists messages_team_idx on public.messages (team_id, created_at);

-- ===================== REALTIME =====================
do $$
declare t text;
begin
  foreach t in array array['messages','tasks','notifications'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
exception when undefined_object then
  null; -- publication missing on this instance; realtime simply stays off
end $$;

-- ===================== PROFILE ON SIGNUP =====================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, email, role, university, major)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'student'),
    new.raw_user_meta_data->>'university',
    new.raw_user_meta_data->>'major'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ===================== updated_at =====================
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute procedure public.touch_updated_at();
drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects
  for each row execute procedure public.touch_updated_at();
drop trigger if exists tasks_touch on public.tasks;
create trigger tasks_touch before update on public.tasks
  for each row execute procedure public.touch_updated_at();

-- ===================== PERSONAL WORKSPACE =====================
-- Every signed-in user gets one private team ("My Workspace") with the five
-- sprint columns, so kanban tasks have a real home that survives a refresh.
create or replace function public.ensure_workspace()
returns uuid language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  t   uuid;
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;

  select tm.team_id into t
  from public.team_members tm
  join public.teams te on te.id = tm.team_id
  where tm.user_id = uid and te.project_id is null
  order by te.created_at
  limit 1;

  if t is null then
    insert into public.teams (project_id, name, status)
    values (null, 'My Workspace', 'Active')
    returning id into t;

    insert into public.team_members (team_id, user_id, role)
    values (t, uid, 'Lead')
    on conflict (team_id, user_id) do nothing;

    insert into public.kanban_columns (team_id, col_key, title, color, sort_order) values
      (t, 'backlog',    'Backlog',     'bg-slate-100 text-slate-700',   0),
      (t, 'todo',       'To Do',       'bg-blue-50 text-blue-700',      1),
      (t, 'inprogress', 'In Progress', 'bg-amber-50 text-amber-700',    2),
      (t, 'review',     'In Review',   'bg-purple-50 text-purple-700',  3),
      (t, 'done',       'Done',        'bg-emerald-50 text-emerald-700', 4)
    on conflict (team_id, col_key) do nothing;
  end if;

  return t;
end;
$$;

revoke all on function public.ensure_workspace() from public;
grant execute on function public.ensure_workspace() to authenticated;
