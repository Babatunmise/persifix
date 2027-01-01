-- Ahuva free public launch: remove assessment quotas and subscription gating.
-- Reuses the existing anonymous Supabase Auth identity and profiles table.
-- Apply to the isolated test project first; Production remains approval-gated.

create or replace function public.get_ahuva_assessment_access()
returns jsonb
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_count integer := 0;
begin
  if v_user_id is null then
    return jsonb_build_object('allowed', false, 'reason', 'authentication_required');
  end if;

  select count(*)::integer into v_count
  from public.ahuva_assessments
  where user_id = v_user_id;

  return jsonb_build_object(
    'allowed', true,
    'reason', 'public_access',
    'trial_count', v_count,
    'remaining_trials', null
  );
end;
$$;

create or replace function public.save_ahuva_assessment(
  p_meal_description text,
  p_ingredients_text text,
  p_clarifications jsonb,
  p_assessment jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_assessment_id uuid;
  v_count integer;
begin
  if v_user_id is null then
    raise exception 'authentication_required' using errcode = '42501';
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

  perform pg_advisory_xact_lock(hashtextextended(v_user_id::text, 0));

  insert into public.ahuva_assessments (
    user_id, meal_description, ingredients_text, clarifications, assessment
  ) values (
    v_user_id, trim(p_meal_description), trim(p_ingredients_text),
    p_clarifications, p_assessment
  ) returning id into v_assessment_id;

  select count(*)::integer into v_count
  from public.ahuva_assessments;

  return jsonb_build_object(
    'id', v_assessment_id,
    'trial_count', v_count,
    'remaining_trials', null,
    'account_required', false,
    'allowed', true,
    'reason', 'public_access'
  );
end;
$$;

revoke all on function public.get_ahuva_assessment_access() from public, anon;
revoke all on function public.save_ahuva_assessment(text, text, jsonb, jsonb) from public, anon;
grant execute on function public.get_ahuva_assessment_access() to authenticated;
grant execute on function public.save_ahuva_assessment(text, text, jsonb, jsonb) to authenticated;
