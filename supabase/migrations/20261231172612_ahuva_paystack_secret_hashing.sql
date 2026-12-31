
ALTER TABLE private.ahuva_paystack_config RENAME COLUMN webhook_rpc_secret TO webhook_rpc_secret_hash;
CREATE OR REPLACE FUNCTION private.check_ahuva_paystack_rpc_secret(p_secret text)
RETURNS boolean LANGUAGE sql SECURITY DEFINER
SET search_path = private, extensions, pg_temp
AS $$
  SELECT COALESCE(
    (SELECT webhook_rpc_secret_hash = encode(extensions.digest(COALESCE(p_secret,''),'sha256'),'hex')
     FROM private.ahuva_paystack_config WHERE id=true),
    false
  );
$$;
REVOKE ALL ON FUNCTION private.check_ahuva_paystack_rpc_secret(text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.record_ahuva_paystack_checkout(
  p_rpc_secret text, p_user_id uuid, p_reference text, p_plan_code text
) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, auth, private, pg_temp
AS $$
BEGIN
  IF NOT private.check_ahuva_paystack_rpc_secret(p_rpc_secret) THEN
    RAISE EXCEPTION 'not_authorised' USING errcode='42501';
  END IF;
  IF p_user_id IS NULL OR p_reference IS NULL OR length(trim(p_reference)) < 6 OR p_plan_code IS NULL OR length(trim(p_plan_code)) < 3 THEN
    RAISE EXCEPTION 'invalid_checkout' USING errcode='22023';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id=p_user_id AND email_confirmed_at IS NOT NULL) THEN
    RAISE EXCEPTION 'verified_account_required' USING errcode='42501';
  END IF;
  INSERT INTO public.ahuva_subscriptions(user_id,provider,status,provider_reference,plan_code)
  VALUES(p_user_id,'paystack','inactive',trim(p_reference),trim(p_plan_code))
  ON CONFLICT (user_id) DO UPDATE SET
    provider='paystack',
    status=CASE WHEN public.ahuva_subscriptions.status='active' AND public.ahuva_subscriptions.current_period_end>now() THEN 'active' ELSE 'inactive' END,
    provider_reference=EXCLUDED.provider_reference,
    plan_code=EXCLUDED.plan_code,
    updated_at=now();
  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION public.apply_ahuva_paystack_event(p_rpc_secret text, p_event jsonb)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, auth, private, pg_temp
AS $$
DECLARE
  v_type text := p_event->>'event';
  v_data jsonb := p_event->'data';
  v_user_id uuid;
  v_reference text := p_event->'data'->>'reference';
  v_customer_code text := p_event->'data'->'customer'->>'customer_code';
  v_subscription_code text := COALESCE(p_event->'data'->'subscription'->>'subscription_code', p_event->'data'->>'subscription_code');
  v_plan_code text := COALESCE(p_event->'data'->'plan'->>'plan_code', p_event->'data'->'subscription'->'plan'->>'plan_code');
  v_next_payment timestamptz;
BEGIN
  IF NOT private.check_ahuva_paystack_rpc_secret(p_rpc_secret) THEN
    RAISE EXCEPTION 'not_authorised' USING errcode='42501';
  END IF;
  IF jsonb_typeof(v_data) <> 'object' THEN RETURN false; END IF;

  IF v_type='charge.success' THEN
    IF COALESCE(v_data->>'status','') <> 'success'
       OR upper(COALESCE(v_data->>'currency','')) <> 'USD'
       OR COALESCE((v_data->>'amount')::bigint,0) < 500 THEN
      RETURN false;
    END IF;
    BEGIN
      v_user_id := NULLIF(v_data->'metadata'->>'user_id','')::uuid;
    EXCEPTION WHEN invalid_text_representation THEN
      v_user_id := NULL;
    END;
    IF v_user_id IS NULL THEN
      SELECT user_id INTO v_user_id FROM public.ahuva_subscriptions
      WHERE provider='paystack' AND (
        (v_subscription_code IS NOT NULL AND provider_subscription_id=v_subscription_code)
        OR (v_customer_code IS NOT NULL AND provider_customer_id=v_customer_code)
        OR (v_reference IS NOT NULL AND provider_reference=v_reference)
      ) LIMIT 1;
    END IF;
    IF v_user_id IS NULL THEN RETURN false; END IF;
    IF v_plan_code IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.ahuva_subscriptions WHERE user_id=v_user_id AND plan_code IS DISTINCT FROM v_plan_code
    ) THEN RETURN false; END IF;
    BEGIN
      v_next_payment := NULLIF(v_data->'subscription'->>'next_payment_date','')::timestamptz;
    EXCEPTION WHEN others THEN
      v_next_payment := NULL;
    END;
    UPDATE public.ahuva_subscriptions SET
      provider='paystack', status='active',
      provider_customer_id=COALESCE(v_customer_code,provider_customer_id),
      provider_subscription_id=COALESCE(v_subscription_code,provider_subscription_id),
      current_period_end=COALESCE(v_next_payment,current_period_end,now()+interval '1 month'),
      updated_at=now()
    WHERE user_id=v_user_id;
    RETURN FOUND;
  ELSIF v_type='subscription.create' THEN
    BEGIN
      v_next_payment := NULLIF(v_data->>'next_payment_date','')::timestamptz;
    EXCEPTION WHEN others THEN
      v_next_payment := NULL;
    END;
    SELECT s.user_id INTO v_user_id
    FROM public.ahuva_subscriptions s
    JOIN auth.users u ON u.id=s.user_id
    WHERE s.provider='paystack'
      AND ((v_customer_code IS NOT NULL AND s.provider_customer_id=v_customer_code)
        OR (s.provider_reference IS NOT NULL AND lower(u.email)=lower(v_data->'customer'->>'email')))
    LIMIT 1;
    IF v_user_id IS NULL THEN RETURN false; END IF;
    UPDATE public.ahuva_subscriptions SET
      provider_customer_id=COALESCE(v_customer_code,provider_customer_id),
      provider_subscription_id=COALESCE(v_subscription_code,provider_subscription_id),
      current_period_end=COALESCE(v_next_payment,current_period_end),
      updated_at=now()
    WHERE user_id=v_user_id;
    RETURN FOUND;
  ELSIF v_type='invoice.payment_failed' THEN
    UPDATE public.ahuva_subscriptions SET status='past_due',updated_at=now()
    WHERE provider='paystack' AND provider_subscription_id=v_subscription_code;
    RETURN FOUND;
  ELSIF v_type='subscription.disable' THEN
    UPDATE public.ahuva_subscriptions SET status='cancelled',updated_at=now()
    WHERE provider='paystack' AND provider_subscription_id=v_subscription_code;
    RETURN FOUND;
  END IF;
  RETURN true;
END;
$$;
