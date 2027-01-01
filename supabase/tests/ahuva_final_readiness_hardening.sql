-- Ahuva final-readiness hardening security regression tests.
\set ON_ERROR_STOP on

insert into auth.users(id,email,email_confirmed_at)
values
 ('30000000-0000-4000-8000-000000000021','ahuva-hardening-test@example.invalid',now()),
 ('30000000-0000-4000-8000-000000000022','ahuva-hardening-other@example.invalid',now())
on conflict(id) do nothing;

insert into private.ahuva_assessment_write_config(id,write_secret)
values(true,'ahuva-ci-only-write-secret')
on conflict(id) do update set write_secret=excluded.write_secret,updated_at=now();

insert into public.ahuva_data_deletion_requests(user_id)
values
 ('30000000-0000-4000-8000-000000000021'),
 ('30000000-0000-4000-8000-000000000022')
on conflict do nothing;

begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','30000000-0000-4000-8000-000000000021',true);

do $$
declare
  v_result jsonb;
  v_count bigint;
  v_allowed integer := 0;
  v_blocked integer := 0;
  v_ok boolean;
  i integer;
begin
  if to_regprocedure('public.save_ahuva_assessment(text,text,jsonb,jsonb)') is not null then
    raise exception 'legacy_public_assessment_write_rpc_still_exists';
  end if;

  begin
    perform public.save_ahuva_assessment(
      'wrong-secret',
      auth.uid(),
      'Rice and beans',
      'Rice, beans',
      '[]'::jsonb,
      '{"overview":{"verdict":"Supportive foundation"}}'::jsonb
    );
    raise exception 'assessment_write_without_secret_was_allowed';
  exception when sqlstate '42501' then
    null;
  end;

  v_result := public.save_ahuva_assessment(
    'ahuva-ci-only-write-secret',
    auth.uid(),
    'Rice and beans',
    'Rice, beans',
    '[]'::jsonb,
    '{"overview":{"verdict":"Supportive foundation"}}'::jsonb
  );
  if coalesce(v_result->>'allowed','') <> 'true' or v_result ? 'generation_count' then
    raise exception 'assessment_write_response_exposes_invalid_data';
  end if;

  v_count := public.get_ahuva_private_generation_count('ahuva-ci-only-write-secret');
  if v_count < 1 then raise exception 'private_generation_count_not_incremented'; end if;

  for i in 1..91 loop
    select r.allowed into v_ok
    from public.consume_ahuva_ip_rate_limit('ahuva-ci-only-write-secret', repeat('c',64)) r;
    if v_ok then v_allowed := v_allowed + 1; else v_blocked := v_blocked + 1; end if;
  end loop;
  if v_allowed <> 90 or v_blocked <> 1 then
    raise exception 'ip_rate_limit_incorrect: allowed %, blocked %',v_allowed,v_blocked;
  end if;

  if (select count(*) from public.ahuva_data_deletion_requests) <> 1 then
    raise exception 'deletion_request_rls_did_not_isolate_user_rows';
  end if;

  if has_table_privilege('authenticated','private.ahuva_assessment_write_config','SELECT') then
    raise exception 'private_write_secret_table_is_readable';
  end if;
end $$;
rollback;

do $$
begin
  if has_function_privilege('anon','public.save_ahuva_assessment(text,uuid,text,text,jsonb,jsonb)','EXECUTE') then
    raise exception 'anonymous_role_can_execute_assessment_write';
  end if;
  if has_function_privilege('anon','public.get_ahuva_private_generation_count(text)','EXECUTE') then
    raise exception 'anonymous_role_can_execute_private_metrics';
  end if;
end $$;
