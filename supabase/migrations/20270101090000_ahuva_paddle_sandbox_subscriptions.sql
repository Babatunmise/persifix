-- Paddle sandbox subscription support for Ahuva.
-- This migration is intentionally separate from the existing Paystack integration.

ALTER TABLE public.ahuva_subscriptions
  ADD COLUMN IF NOT EXISTS provider_reference text,
  ADD COLUMN IF NOT EXISTS plan_code text;

CREATE UNIQUE INDEX IF NOT EXISTS ahuva_subscriptions_provider_reference_uidx
  ON public.ahuva_subscriptions(provider_reference) WHERE provider_reference IS NOT NULL;

ALTER TABLE public.ahuva_subscriptions
  DROP CONSTRAINT IF EXISTS ahuva_subscriptions_provider_check;
ALTER TABLE public.ahuva_subscriptions
  ADD CONSTRAINT ahuva_subscriptions_provider_check
  CHECK (provider IN ('paystack', 'paddle', 'manual'));

ALTER TABLE public.ahuva_subscriptions
  ADD COLUMN IF NOT EXISTS provider_event_occurred_at timestamptz;

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS private.ahuva_paddle_config (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  webhook_rpc_secret_hash text NOT NULL
);
ALTER TABLE private.ahuva_paddle_config ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.ahuva_paddle_config FROM PUBLIC, anon, authenticated;

INSERT INTO private.ahuva_paddle_config(id, webhook_rpc_secret_hash)
VALUES (true, 'cbdc17eabd151d1b5fb7ba684b563fe765f357cff6413d1951120960b3dca2d2')
ON CONFLICT (id) DO UPDATE
SET webhook_rpc_secret_hash = EXCLUDED.webhook_rpc_secret_hash;

CREATE OR REPLACE FUNCTION private.check_ahuva_paddle_rpc_secret(p_secret text)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = private, extensions, pg_temp
AS $$
  SELECT COALESCE(
    (SELECT webhook_rpc_secret_hash =
      encode(extensions.digest(COALESCE(p_secret, ''), 'sha256'), 'hex')
     FROM private.ahuva_paddle_config WHERE id = true),
    false
  );
$$;
REVOKE ALL ON FUNCTION private.check_ahuva_paddle_rpc_secret(text)
  FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.apply_ahuva_paddle_subscription_event(
  p_rpc_secret text,
  p_event jsonb
) RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, private, pg_temp
AS $$
DECLARE
  v_event_type text := p_event->>'event_type';
  v_data jsonb := p_event->'data';
  v_user_id uuid;
  v_subscription_id text := v_data->>'id';
  v_customer_id text := v_data->>'customer_id';
  v_status text := v_data->>'status';
  v_period_end timestamptz;
  v_occurred_at timestamptz;
  v_provider_status text;
BEGIN
  IF NOT private.check_ahuva_paddle_rpc_secret(p_rpc_secret) THEN
    RAISE EXCEPTION 'not_authorised' USING errcode = '42501';
  END IF;

  IF v_event_type NOT IN (
    'subscription.created',
    'subscription.activated',
    'subscription.updated',
    'subscription.canceled',
    'subscription.past_due',
    'subscription.paused'
  ) OR jsonb_typeof(v_data) <> 'object' THEN
    RETURN false;
  END IF;

  BEGIN
    v_user_id := NULLIF(v_data->'custom_data'->>'user_id', '')::uuid;
    v_occurred_at := NULLIF(p_event->>'occurred_at', '')::timestamptz;
    v_period_end := NULLIF(v_data->'current_billing_period'->>'ends_at', '')::timestamptz;
  EXCEPTION WHEN others THEN
    RETURN false;
  END;

  IF v_user_id IS NULL OR v_subscription_id IS NULL OR v_occurred_at IS NULL THEN
    RETURN false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM auth.users
    WHERE id = v_user_id AND email_confirmed_at IS NOT NULL
  ) THEN
    RETURN false;
  END IF;

  IF upper(COALESCE(v_data->>'currency_code', '')) <> 'USD'
     OR COALESCE(v_data->'billing_cycle'->>'interval', '') <> 'month'
     OR COALESCE((v_data->'billing_cycle'->>'frequency')::integer, 0) <> 1
     OR NOT EXISTS (
       SELECT 1
       FROM jsonb_array_elements(COALESCE(v_data->'items', '[]'::jsonb)) AS items(item)
       WHERE item->'price'->>'id' IS NOT NULL
         AND item->'price'->>'id' LIKE 'pri_%'
     ) THEN
    RETURN false;
  END IF;

  v_provider_status := CASE v_status
    WHEN 'active' THEN 'active'
    WHEN 'past_due' THEN 'past_due'
    WHEN 'canceled' THEN 'cancelled'
    WHEN 'paused' THEN 'inactive'
    ELSE 'inactive'
  END;

  IF v_provider_status = 'active' AND (v_period_end IS NULL OR v_period_end <= now()) THEN
    RETURN false;
  END IF;

  IF v_provider_status = 'cancelled' OR v_provider_status = 'inactive' THEN
    v_period_end := COALESCE(v_period_end, now());
  END IF;

  INSERT INTO public.ahuva_subscriptions (
    user_id, provider, status, provider_customer_id,
    provider_subscription_id, provider_reference, plan_code,
    current_period_end, provider_event_occurred_at, updated_at
  )
  VALUES (
    v_user_id, 'paddle', v_provider_status, v_customer_id,
    v_subscription_id, v_data->>'transaction_id',
    (v_data->'items'->0->'price'->>'id'),
    v_period_end, v_occurred_at, now()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    provider = 'paddle',
    status = EXCLUDED.status,
    provider_customer_id = COALESCE(EXCLUDED.provider_customer_id, public.ahuva_subscriptions.provider_customer_id),
    provider_subscription_id = EXCLUDED.provider_subscription_id,
    provider_reference = COALESCE(EXCLUDED.provider_reference, public.ahuva_subscriptions.provider_reference),
    plan_code = EXCLUDED.plan_code,
    current_period_end = EXCLUDED.current_period_end,
    provider_event_occurred_at = EXCLUDED.provider_event_occurred_at,
    updated_at = now()
  WHERE
    (public.ahuva_subscriptions.provider = 'paddle'
      AND (public.ahuva_subscriptions.provider_event_occurred_at IS NULL
        OR EXCLUDED.provider_event_occurred_at >= public.ahuva_subscriptions.provider_event_occurred_at))
    OR (public.ahuva_subscriptions.provider IN ('paystack', 'manual')
      AND public.ahuva_subscriptions.status <> 'active');

  IF FOUND THEN
    RETURN true;
  END IF;

  -- Older duplicate deliveries are acknowledged without overwriting newer state.
  RETURN EXISTS (
    SELECT 1 FROM public.ahuva_subscriptions
    WHERE user_id = v_user_id
      AND provider = 'paddle'
      AND provider_event_occurred_at > v_occurred_at
  );
END;
$$;

REVOKE ALL ON FUNCTION public.apply_ahuva_paddle_subscription_event(text, jsonb)
  FROM PUBLIC, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.apply_ahuva_paddle_subscription_event(text, jsonb)
  TO anon;
