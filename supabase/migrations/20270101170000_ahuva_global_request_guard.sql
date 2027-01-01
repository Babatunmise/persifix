-- Global burst protection complements per-user and per-IP limits.
create table if not exists private.ahuva_global_rate_limits (
  id boolean primary key default true check (id),
  window_started_at timestamptz not null,
  request_count integer not null default 0
);
revoke all on table private.ahuva_global_rate_limits from public, anon, authenticated;

create or replace function public.consume_ahuva_global_rate_limit(p_rpc_secret text)
returns table(allowed boolean, retry_after_seconds integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_started timestamptz;
  v_count integer;
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_limit constant integer := 600;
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

  insert into private.ahuva_global_rate_limits(id, window_started_at, request_count)
  values (true, v_now, 1)
  on conflict (id) do update
    set window_started_at = case
      when private.ahuva_global_rate_limits.window_started_at + pg_catalog.make_interval(secs => v_window) <= v_now
      then v_now else private.ahuva_global_rate_limits.window_started_at end,
    request_count = case
      when private.ahuva_global_rate_limits.window_started_at + pg_catalog.make_interval(secs => v_window) <= v_now
      then 1 else private.ahuva_global_rate_limits.request_count + 1 end
  returning private.ahuva_global_rate_limits.window_started_at,
            private.ahuva_global_rate_limits.request_count
  into v_started, v_count;

  return query select v_count <= v_limit,
    case when v_count <= v_limit then 0
      else greatest(1, ceil(extract(epoch from (
        v_started + pg_catalog.make_interval(secs => v_window) - v_now
      )))::integer) end;
end;
$$;
revoke all on function public.consume_ahuva_global_rate_limit(text) from public, anon, authenticated;
grant execute on function public.consume_ahuva_global_rate_limit(text) to authenticated;
