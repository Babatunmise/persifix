-- Integration test for Ahuva assessment persistence, three-assessment trial limit and RLS.
-- Run after the two Ahuva assessment migrations in an isolated PostgreSQL database.

insert into auth.users (id) values
  ('10000000-0000-4000-8000-000000000001'),
  ('20000000-0000-4000-8000-000000000002');

select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', false);
select set_config('request.jwt.claims', '{"sub":"10000000-0000-4000-8000-000000000001","is_anonymous":true}', false);

do $$
declare
  v_access jsonb;
begin
  v_access := public.get_ahuva_assessment_access();
  if v_access ->> 'allowed' <> 'true'
     or v_access ->> 'remaining_trials' <> '3'
     or v_access ->> 'reason' <> 'free_trial' then
    raise exception 'Initial anonymous access should allow exactly three free assessments: %', v_access;
  end if;

  perform public.save_ahuva_assessment('Meal one', 'Rice, beans', '[]'::jsonb, '{"overview":{"understanding":"Meal one"}}'::jsonb);
  perform public.save_ahuva_assessment('Meal two', 'Rice, vegetables', '[]'::jsonb, '{"overview":{"understanding":"Meal two"}}'::jsonb);
  perform public.save_ahuva_assessment('Meal three', 'Beans, fish', '[]'::jsonb, '{"overview":{"understanding":"Meal three"}}'::jsonb);

  v_access := public.get_ahuva_assessment_access();
  if v_access ->> 'allowed' <> 'false'
     or v_access ->> 'remaining_trials' <> '0'
     or v_access ->> 'reason' <> 'registration_required' then
    raise exception 'Anonymous access should stop after three successful assessments: %', v_access;
  end if;

  begin
    perform public.save_ahuva_assessment('Meal four', 'Rice, chicken', '[]'::jsonb, '{"overview":{"understanding":"Meal four"}}'::jsonb);
    raise exception 'The fourth anonymous assessment was incorrectly saved.';
  exception when others then
    if sqlerrm = 'The fourth anonymous assessment was incorrectly saved.' then
      raise;
    end if;
    if sqlerrm not like '%registration_required%' then
      raise;
    end if;
  end;
end;
$$;

-- A permanent account needs an active subscription after the guest allowance.
select set_config('request.jwt.claim.sub', '20000000-0000-4000-8000-000000000002', false);
select set_config('request.jwt.claims', '{"sub":"20000000-0000-4000-8000-000000000002","is_anonymous":false}', false);

do $$
declare
  v_access jsonb;
begin
  v_access := public.get_ahuva_assessment_access();
  if v_access ->> 'allowed' <> 'false' or v_access ->> 'reason' <> 'subscription_required' then
    raise exception 'Permanent account without subscription should be paywalled: %', v_access;
  end if;
end;
$$;

insert into public.ahuva_subscriptions (user_id, provider, status, current_period_end)
values ('20000000-0000-4000-8000-000000000002', 'paystack', 'active', now() + interval '30 days');

do $$
declare
  v_access jsonb;
begin
  v_access := public.get_ahuva_assessment_access();
  if v_access ->> 'allowed' <> 'true' or v_access ->> 'reason' <> 'subscription_active' then
    raise exception 'Active subscription should unlock assessments: %', v_access;
  end if;
  perform public.save_ahuva_assessment('Paid account meal', 'Oats, fruit', '[]'::jsonb, '{"overview":{"understanding":"Paid account meal"}}'::jsonb);
end;
$$;

-- Verify authenticated users can read their own assessment history, not another user's.
grant usage on schema auth to authenticated;
grant execute on function auth.uid() to authenticated;
set role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', false);
do $$
begin
  if (select count(*) from public.ahuva_assessments) <> 3 then
    raise exception 'Anonymous user''s own history should contain three assessments.';
  end if;
end;
$$;
select set_config('request.jwt.claim.sub', '20000000-0000-4000-8000-000000000002', false);
do $$
begin
  if (select count(*) from public.ahuva_assessments) <> 1 then
    raise exception 'Paid user''s history should contain only their own assessment.';
  end if;
end;
$$;
reset role;
