REVOKE ALL ON FUNCTION public.record_ahuva_paystack_checkout(text, uuid, text, text)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.record_ahuva_paystack_checkout(text, uuid, text, text)
  TO authenticated;

REVOKE ALL ON FUNCTION public.apply_ahuva_paystack_event(text, jsonb)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.apply_ahuva_paystack_event(text, jsonb)
  TO anon;
