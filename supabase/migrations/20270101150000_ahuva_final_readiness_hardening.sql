-- Ahuva final-readiness hardening.
-- Assessment writes and private metrics require a server-held secret. IP throttling
-- uses a short-lived hash only; raw IP addresses are never stored.

create table if not exists private.ahuva_assessment_write_config (
  id boolean primary key default true check (id),
  write_secret text not null,
  updated_at timestamptz not null default now()
);
revoke all on table private.ahuva_assessment_write_config from public, anon, authenticated, service_role;

create table if not exists private.ahuva_ip_rate_limits (
  ip_hash text primary key check (ip_hash ~ '^[a-f0-9]{64}$'),
  window_started_at timestamptz not null,
  request_count integer not null default 0
);
revoke all on table private.ahuva_ip_rate_limits from public, anon, authenticated, service_role;

drop function if exists public.save_ahuva_assessment(text, text, jsonb, jsonb);

create or replace function public.save_ahuva_assessment(
  p_rpc_secret text,
  p_user_id uuid,
  p_meal_description text,
  p_ingredients_text text,
  p_clarifications jsonb,
  p_assessment jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_assessment_id uuid;
begin
  if auth.uid() is null or p_user_id is distinct from auth.uid() then
    raise exception 'authentication_required' using errcode = '42501';
  end if;

  if p_rpc_secret is null or not exists (
    select 1 from private.ahuva_assessment_write_config
    where id = true and write_secret = p_rpc_secret
  ) then
    raise exception 'not_authorised' using errcode = '42501';
  end if;

  if p_meal_description is null
     or char_length(trim(p_meal_description)) not between 1 and 1200
     or p_ingredients_text is null
     or char_length(trim(p_ingredients_text)) not between 1 and 2400
     or p_clarifications is null
     or jsonb_typeof(p_clarifications) <> 'array'
     or p_assessment is null
     or jsonb_typeof(p_assessment) <> 'object' then
    raise exception 'invalid_assessment_payload' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user_id::text, 0));

  insert into public.ahuva_assessments (
    user_id, meal_description, ingredients_text, clarifications, assessment
  ) values (
    p_user_id, trim(p_meal_description), trim(p_ingredients_text),
    p_clarifications, p_assessment
  ) returning id into v_assessment_id;

  return jsonb_build_object('id', v_assessment_id, 'allowed', true, 'reason', 'public_access');
end;
$$;

revoke all on function public.save_ahuva_assessment(text, uuid, text, text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.save_ahuva_assessment(text, uuid, text, text, jsonb, jsonb) to authenticated;

create or replace function public.consume_ahuva_ip_rate_limit(
  p_rpc_secret text,
  p_ip_hash text
)
returns table(allowed boolean, retry_after_seconds integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_started timestamptz;
  v_count integer;
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_limit constant integer := 90;
  v_window constant integer := 60;
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode = '28000';
  end if;
  if p_rpc_secret is null or not exists (
    select 1 from private.ahuva_assessment_write_config
    where id = true and write_secret = p_rpc_secret
  ) then
    raise exception 'not_authorised' using errcode = '42501';
  end if;
  if p_ip_hash is null or p_ip_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'invalid_ip_hash' using errcode = '22023';
  end if;

  delete from private.ahuva_ip_rate_limits
  where window_started_at < v_now - interval '10 minutes';

  insert into private.ahuva_ip_rate_limits(ip_hash, window_started_at, request_count)
  values (p_ip_hash, v_now, 1)
  on conflict (ip_hash) do update
    set window_started_at = case
      when private.ahuva_ip_rate_limits.window_started_at + pg_catalog.make_interval(secs => v_window) <= v_now
      then v_now else private.ahuva_ip_rate_limits.window_started_at end,
    request_count = case
      when private.ahuva_ip_rate_limits.window_started_at + pg_catalog.make_interval(secs => v_window) <= v_now
      then 1 else private.ahuva_ip_rate_limits.request_count + 1 end
  returning private.ahuva_ip_rate_limits.window_started_at,
            private.ahuva_ip_rate_limits.request_count
  into v_started, v_count;

  return query select v_count <= v_limit,
    case when v_count <= v_limit then 0
      else greatest(1, ceil(extract(epoch from (
        v_started + pg_catalog.make_interval(secs => v_window) - v_now
      )))::integer) end;
end;
$$;

revoke all on function public.consume_ahuva_ip_rate_limit(text, text) from public, anon, authenticated;
grant execute on function public.consume_ahuva_ip_rate_limit(text, text) to authenticated;

create or replace function public.get_ahuva_private_generation_count(p_rpc_secret text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or p_rpc_secret is null or not exists (
    select 1 from private.ahuva_assessment_write_config
    where id = true and write_secret = p_rpc_secret
  ) then
    raise exception 'not_authorised' using errcode = '42501';
  end if;
  return (select count(*)::bigint from public.ahuva_assessments);
end;
$$;

revoke all on function public.get_ahuva_private_generation_count(text) from public, anon, authenticated;
grant execute on function public.get_ahuva_private_generation_count(text) to authenticated;

create table if not exists public.ahuva_data_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','processing','completed','rejected')),
  created_at timestamptz not null default now(),
  fulfilled_at timestamptz
);
alter table public.ahuva_data_deletion_requests enable row level security;
revoke all on table public.ahuva_data_deletion_requests from public, anon;
grant select, insert on table public.ahuva_data_deletion_requests to authenticated;
drop policy if exists "Users can request deletion of their own Ahuva data" on public.ahuva_data_deletion_requests;
create policy "Users can request deletion of their own Ahuva data"
  on public.ahuva_data_deletion_requests for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending');
drop policy if exists "Users can view their own Ahuva deletion requests" on public.ahuva_data_deletion_requests;
create policy "Users can view their own Ahuva deletion requests"
  on public.ahuva_data_deletion_requests for select to authenticated
  using (user_id = auth.uid());
create unique index if not exists ahuva_one_pending_deletion_request_per_user
  on public.ahuva_data_deletion_requests(user_id) where status = 'pending';
