-- MeetYourTeam: access-control hardening (applied to the live project on 2026-12-08)
-- Run AFTER supabase/schema.sql. Idempotent: safe to run again.
-- It replaces the permissive policies created by schema.sql.

-- 5) admin role is server-side; signup metadata cannot grant it
-- =====================================================

-- ---------- hygiene: pin search_path on the shared trigger ----------
create or replace function public.touch_updated_at()
returns trigger language plpgsql
set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- 1. team_members: only the project lead may add members ----------
drop policy if exists "Users can join teams" on public.team_members;
drop policy if exists "Leads can add team members" on public.team_members;
create policy "Leads can add team members" on public.team_members for insert
  with check (
    exists (
      select 1
      from public.teams t
      join public.projects p on p.id = t.project_id
      where t.id = team_members.team_id
        and p.team_lead_id = auth.uid()
    )
  );

-- ---------- 2. profiles: directory for signed-in users, private columns removed ----------
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
drop policy if exists "Signed-in users can view profiles" on public.profiles;
create policy "Signed-in users can view profiles" on public.profiles
  for select to authenticated using (true);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile" on public.profiles for insert
  with check (auth.uid() = id and role = 'student');

revoke select on public.profiles from anon;
revoke select on public.profiles from authenticated;
grant select (
  id, name, role, avatar_url, bio, university, major, year, location, timezone,
  hours_per_week, working_preference, interests, preferred_roles, match_rate,
  created_at, updated_at
) on public.profiles to authenticated;

-- links move to an owner-only table
create table if not exists public.profile_links (
  user_id       uuid primary key references public.profiles(id) on delete cascade,
  github_url    text,
  linkedin_url  text,
  portfolio_url text,
  updated_at    timestamptz default now()
);

alter table public.profile_links enable row level security;
drop policy if exists "Users manage own links" on public.profile_links;
create policy "Users manage own links" on public.profile_links for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into public.profile_links (user_id, github_url, linkedin_url, portfolio_url)
select id, github_url, linkedin_url, portfolio_url from public.profiles
on conflict (user_id) do nothing;

alter table public.profiles drop column if exists github_url;
alter table public.profiles drop column if exists linkedin_url;
alter table public.profiles drop column if exists portfolio_url;

-- role and email are platform managed
create or replace function public.guard_profile_privileges()
returns trigger language plpgsql security definer
set search_path = public as $$
begin
  if auth.uid() is not null then
    if new.role is distinct from old.role then
      raise exception 'profiles.role is managed by the platform';
    end if;
    if new.email is distinct from old.email then
      raise exception 'profiles.email is managed by the platform';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard before update on public.profiles
  for each row execute procedure public.guard_profile_privileges();

-- signup metadata can no longer set a role
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer
set search_path = public as $$
begin
  insert into public.profiles (id, name, email, role, university, major)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    'student',
    new.raw_user_meta_data->>'university',
    new.raw_user_meta_data->>'major'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- admin-only view of account emails
create or replace view public.admin_directory as
select p.id, p.name, p.email, p.role, p.university, p.major, p.created_at
from public.profiles p
where exists (
  select 1 from public.profiles me
  where me.id = auth.uid() and me.role = 'admin'
);

revoke all on public.admin_directory from anon;
grant select on public.admin_directory to authenticated;

-- ---------- 3. notifications: only the invitation trigger writes them ----------
drop policy if exists "Signed-in users can notify" on public.notifications;

create or replace function public.notify_invitation()
returns trigger language plpgsql security definer
set search_path = public as $$
begin
  insert into public.notifications (user_id, type, title, message)
  values (new.to_user, 'invite', 'New Team Invitation',
          'You have been invited to join a project team.');
  return new;
end;
$$;

drop trigger if exists invitations_notify on public.invitations;
create trigger invitations_notify after insert on public.invitations
  for each row execute procedure public.notify_invitation();

-- ---------- 4. invitations: project invites only from the project lead ----------
drop policy if exists "Users can send invitations" on public.invitations;
drop policy if exists "Users can send project invitations" on public.invitations;
create policy "Users can send project invitations" on public.invitations for insert
  with check (
    auth.uid() = from_user
    and (
      project_id is null
      or exists (
        select 1 from public.projects p
        where p.id = invitations.project_id and p.team_lead_id = auth.uid()
      )
    )
  );

create or replace function public.limit_invitations()
returns trigger language plpgsql security definer
set search_path = public as $$
begin
  if (select count(*) from public.invitations
      where from_user = new.from_user
        and created_at > now() - interval '1 hour') >= 20 then
    raise exception 'Too many invitations sent in the last hour';
  end if;
  return new;
end;
$$;

drop trigger if exists invitations_rate_limit on public.invitations;
create trigger invitations_rate_limit before insert on public.invitations
  for each row execute procedure public.limit_invitations();

-- ---------- 5. backfill profiles + make his own account the admin ----------
insert into public.profiles (id, name, email, role)
select u.id,
       coalesce(u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1)),
       u.email,
       'student'
from auth.users u
on conflict (id) do nothing;

update public.profiles p
set role = 'admin'
from auth.users u
where u.id = p.id and lower(u.email) = lower('ef12112612@gmail.com');
