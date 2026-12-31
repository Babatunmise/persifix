-- CI-only minimal Sanctos core-table fixture.
-- These tables provide the pre-existing relations required by the recovered HEP-002
-- migrations. This is not a production schema dump and must never be applied to
-- any hosted Supabase project.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade
);

create table public.bp_readings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade
);

create table public.meal_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade
);

create table public.medications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade
);

create table public.medication_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  medication_id uuid not null,
  constraint medication_logs_medication_id_fkey
    foreign key (medication_id)
    references public.medications(id)
    on delete cascade
);

create table public.weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade
);

create table public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade
);

create table public.sanctuary_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade
);

alter table public.profiles enable row level security;
alter table public.bp_readings enable row level security;
alter table public.meal_logs enable row level security;
alter table public.medications enable row level security;
alter table public.medication_logs enable row level security;
alter table public.weight_logs enable row level security;
alter table public.workout_logs enable row level security;
alter table public.sanctuary_logs enable row level security;
