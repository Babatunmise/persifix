
ALTER TABLE public.ahuva_subscriptions
  ADD COLUMN IF NOT EXISTS provider_reference text,
  ADD COLUMN IF NOT EXISTS plan_code text;
CREATE UNIQUE INDEX IF NOT EXISTS ahuva_subscriptions_provider_reference_uidx
  ON public.ahuva_subscriptions(provider_reference) WHERE provider_reference IS NOT NULL;
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
CREATE TABLE IF NOT EXISTS private.ahuva_paystack_config (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  webhook_rpc_secret text NOT NULL
);
ALTER TABLE private.ahuva_paystack_config ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.ahuva_paystack_config FROM PUBLIC, anon, authenticated;
