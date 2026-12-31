REVOKE ALL ON FUNCTION public.record_ahuva_paystack_checkout(text, uuid, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_ahuva_paystack_checkout(text, uuid, text, text)
  TO service_role;

REVOKE ALL ON FUNCTION public.apply_ahuva_paystack_event(text, jsonb)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_ahuva_paystack_event(text, jsonb)
  TO service_role;
