create extension if not exists pgcrypto;

create or replace function public.generate_join_code(code_length int default 8)
returns text
language plpgsql
as $$
declare
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result text := '';
  i int := 0;
begin
  for i in 1..code_length loop
    result := result || substr(chars, 1 + floor(random() * length(chars))::int, 1);
  end loop;
  return result;
end;
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.teacher_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  school_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_teacher_profiles_updated_at on public.teacher_profiles;
create trigger trg_teacher_profiles_updated_at
before update on public.teacher_profiles
for each row execute function public.set_updated_at();

create table if not exists public.simulations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  created_at timestamptz not null default now()
);

insert into public.simulations (slug, title, description)
values (
  'vedeliku-rohk',
  'Raskusjõust tingitud rõhk vedelikes',
  '8. klassi füüsika simulatsioon vedeliku rõhu uurimiseks'
)
on conflict (slug) do nothing;

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.teacher_profiles(id) on delete cascade,
  simulation_id uuid not null references public.simulations(id) on delete restrict,
  session_name text not null,
  join_code text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_sessions_updated_at on public.sessions;
create trigger trg_sessions_updated_at
before update on public.sessions
for each row execute function public.set_updated_at();

create index if not exists idx_sessions_teacher_id on public.sessions(teacher_id);
create index if not exists idx_sessions_join_code on public.sessions(join_code);

create table if not exists public.student_results (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  student_name text not null,
  score numeric(8,2) not null default 0,
  max_score numeric(8,2) not null default 0,
  accuracy integer not null default 0,
  solved_tasks integer not null default 0,
  total_tasks integer not null default 0,
  time_left_seconds integer not null default 0,
  duration_seconds integer,
  answers_json jsonb not null default '{}'::jsonb,
  notes_json jsonb not null default '[]'::jsonb,
  task_overview_json jsonb not null default '[]'::jsonb,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_student_results_updated_at on public.student_results;
create trigger trg_student_results_updated_at
before update on public.student_results
for each row execute function public.set_updated_at();

create index if not exists idx_student_results_session_id on public.student_results(session_id);
create index if not exists idx_student_results_submitted_at on public.student_results(submitted_at desc);

create table if not exists public.teacher_feedback (
  id uuid primary key default gen_random_uuid(),
  result_id uuid not null unique references public.student_results(id) on delete cascade,
  teacher_id uuid not null references public.teacher_profiles(id) on delete cascade,
  good text,
  challenge text,
  next_step text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_teacher_feedback_updated_at on public.teacher_feedback;
create trigger trg_teacher_feedback_updated_at
before update on public.teacher_feedback
for each row execute function public.set_updated_at();

alter table public.teacher_profiles enable row level security;
alter table public.simulations enable row level security;
alter table public.sessions enable row level security;
alter table public.student_results enable row level security;
alter table public.teacher_feedback enable row level security;

drop policy if exists "teacher_profiles_select_own" on public.teacher_profiles;
create policy "teacher_profiles_select_own"
on public.teacher_profiles for select to authenticated
using (auth.uid() = id);

drop policy if exists "teacher_profiles_insert_own" on public.teacher_profiles;
create policy "teacher_profiles_insert_own"
on public.teacher_profiles for insert to authenticated
with check (auth.uid() = id);

drop policy if exists "teacher_profiles_update_own" on public.teacher_profiles;
create policy "teacher_profiles_update_own"
on public.teacher_profiles for update to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "simulations_select_authenticated" on public.simulations;
create policy "simulations_select_authenticated"
on public.simulations for select to authenticated
using (true);

drop policy if exists "sessions_select_own" on public.sessions;
create policy "sessions_select_own"
on public.sessions for select to authenticated
using (teacher_id = auth.uid());

drop policy if exists "sessions_insert_own" on public.sessions;
create policy "sessions_insert_own"
on public.sessions for insert to authenticated
with check (teacher_id = auth.uid());

drop policy if exists "sessions_update_own" on public.sessions;
create policy "sessions_update_own"
on public.sessions for update to authenticated
using (teacher_id = auth.uid())
with check (teacher_id = auth.uid());

drop policy if exists "sessions_delete_own" on public.sessions;
create policy "sessions_delete_own"
on public.sessions for delete to authenticated
using (teacher_id = auth.uid());

drop policy if exists "student_results_select_teacher_own" on public.student_results;
create policy "student_results_select_teacher_own"
on public.student_results for select to authenticated
using (
  exists (
    select 1
    from public.sessions s
    where s.id = student_results.session_id
      and s.teacher_id = auth.uid()
  )
);

drop policy if exists "teacher_feedback_select_own" on public.teacher_feedback;
create policy "teacher_feedback_select_own"
on public.teacher_feedback for select to authenticated
using (teacher_id = auth.uid());

drop policy if exists "teacher_feedback_insert_own" on public.teacher_feedback;
create policy "teacher_feedback_insert_own"
on public.teacher_feedback for insert to authenticated
with check (teacher_id = auth.uid());

drop policy if exists "teacher_feedback_update_own" on public.teacher_feedback;
create policy "teacher_feedback_update_own"
on public.teacher_feedback for update to authenticated
using (teacher_id = auth.uid())
with check (teacher_id = auth.uid());

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.teacher_profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
