-- Private operator controls for fulfilling Ahuva data-deletion requests.
create or replace function public.list_ahuva_pending_deletion_requests(p_rpc_secret text)
returns table(request_id uuid, requested_at timestamptz)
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

  return query
    select r.id, r.created_at
    from public.ahuva_data_deletion_requests r
    where r.status = 'pending'
    order by r.created_at asc;
end;
$$;
revoke all on function public.list_ahuva_pending_deletion_requests(text) from public, anon, authenticated;
grant execute on function public.list_ahuva_pending_deletion_requests(text) to authenticated;

create or replace function public.fulfill_ahuva_data_deletion_request(
  p_rpc_secret text,
  p_request_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
begin
  if auth.uid() is null or p_rpc_secret is null or not exists (
    select 1 from private.ahuva_assessment_write_config
    where id = true and write_secret = p_rpc_secret
  ) then
    raise exception 'not_authorised' using errcode = '42501';
  end if;

  select r.user_id into v_user_id
  from public.ahuva_data_deletion_requests r
  where r.id = p_request_id and r.status = 'pending'
  for update;

  if v_user_id is null then return false; end if;

  delete from public.ahuva_assessments where user_id = v_user_id;
  update public.profiles set name = null, goals = '{}'::text[] where id = v_user_id;

  update public.ahuva_data_deletion_requests
  set status = 'completed', fulfilled_at = now()
  where id = p_request_id and status = 'pending';

  return found;
end;
$$;
revoke all on function public.fulfill_ahuva_data_deletion_request(text, uuid) from public, anon, authenticated;
grant execute on function public.fulfill_ahuva_data_deletion_request(text, uuid) to authenticated;
