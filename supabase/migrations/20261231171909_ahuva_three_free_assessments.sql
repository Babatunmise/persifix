-- Reduce Ahuva's anonymous launch allowance from five to three successful assessments.
-- Apply to isolated Preview first; Production remains gated by the separate release approval.

create or replace function public.get_ahuva_assessment_access()
returns jsonb
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_is_anonymous boolean := coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false);
  v_count integer := 0;
  v_subscription_active boolean := false;
begin
  if v_user_id is null then
    return jsonb_build_object('allowed', false, 'reason', 'authentication_required');
  end if;

  select count(*)::integer into v_count
  from public.ahuva_assessments
  where user_id = v_user_id;

  if v_is_anonymous then
    return jsonb_build_object(
      'allowed', v_count < 3,
      'reason', case when v_count < 3 then 'free_trial' else 'registration_required' end,
      'trial_count', v_count,
      'remaining_trials', greatest(0, 3 - v_count)
    );
  end if;

  select exists (
    select 1
    from public.ahuva_subscriptions
    where user_id = v_user_id
      and status = 'active'
      and current_period_end > now()
  ) into v_subscription_active;

  return jsonb_build_object(
    'allowed', v_subscription_active,
    'reason', case when v_subscription_active then 'subscription_active' else 'subscription_required' end,
    'trial_count', v_count,
    'remaining_trials', greatest(0, 3 - v_count)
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
  v_access jsonb;
  v_assessment_id uuid;
  v_count integer;
  v_is_anonymous boolean := coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false);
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

  v_access := public.get_ahuva_assessment_access();
  if coalesce((v_access ->> 'allowed')::boolean, false) is not true then
    raise exception '%', coalesce(v_access ->> 'reason', 'access_denied')
      using errcode = 'P0001';
  end if;

  insert into public.ahuva_assessments (
    user_id, meal_description, ingredients_text, clarifications, assessment
  ) values (
    v_user_id, trim(p_meal_description), trim(p_ingredients_text),
    p_clarifications, p_assessment
  ) returning id into v_assessment_id;

  select count(*)::integer into v_count
  from public.ahuva_assessments
  where user_id = v_user_id;

  v_access := public.get_ahuva_assessment_access();

  return jsonb_build_object(
    'id', v_assessment_id,
    'trial_count', v_count,
    'remaining_trials', case when v_is_anonymous then greatest(0, 3 - v_count) else 0 end,
    'account_required', v_is_anonymous and v_count >= 3,
    'allowed', coalesce((v_access ->> 'allowed')::boolean, false),
    'reason', v_access ->> 'reason'
  );
end;
$$;
