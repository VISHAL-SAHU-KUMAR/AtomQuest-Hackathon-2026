create type user_role as enum ('EMPLOYEE', 'MANAGER', 'ADMIN');
create type goal_status as enum ('DRAFT', 'SUBMITTED', 'APPROVED', 'RETURNED', 'REJECTED');
create type uom_type as enum ('NUMERIC_HIGHER', 'NUMERIC_LOWER', 'PERCENTAGE_HIGHER', 'PERCENTAGE_LOWER', 'TIMELINE', 'ZERO_BASED');
create type check_in_status as enum ('NOT_STARTED', 'ON_TRACK', 'COMPLETED', 'AT_RISK');
create type quarter as enum ('Q1', 'Q2', 'Q3', 'Q4');

create table if not exists public.users (
  id text primary key,
  name text not null,
  email text not null unique,
  password text not null,
  role user_role not null default 'EMPLOYEE',
  department text not null default 'General',
  manager_id text references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.shared_goals (
  id text primary key,
  primary_owner_id text not null references public.users(id) on delete cascade,
  title text not null,
  description text not null,
  thrust_area text not null,
  uom_type uom_type not null,
  target text not null,
  deadline timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.goals (
  id text primary key,
  employee_id text not null references public.users(id) on delete cascade,
  shared_goal_id text references public.shared_goals(id) on delete set null,
  title text not null,
  description text not null,
  thrust_area text not null,
  uom_type uom_type not null,
  target text not null,
  deadline timestamptz,
  weightage numeric(5, 2) not null,
  status goal_status not null default 'DRAFT',
  locked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.check_ins (
  id text primary key,
  goal_id text not null references public.goals(id) on delete cascade,
  quarter quarter not null,
  achievement text not null,
  completion_date timestamptz,
  comment text,
  manager_comment text,
  status check_in_status not null,
  progress_score integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (goal_id, quarter)
);

create table if not exists public.audit_logs (
  id text primary key,
  user_id text references public.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  old_value jsonb,
  new_value jsonb,
  timestamp timestamptz not null default now()
);

create index if not exists goals_employee_status_idx on public.goals (employee_id, status);
create index if not exists audit_logs_entity_idx on public.audit_logs (entity_type, entity_id);
create index if not exists audit_logs_timestamp_idx on public.audit_logs (timestamp);

