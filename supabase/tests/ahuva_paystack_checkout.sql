DO $$
BEGIN
  IF to_regprocedure('public.record_ahuva_paystack_checkout(text,uuid,text,text)') IS NULL THEN
    RAISE EXCEPTION 'missing_checkout_rpc';
  END IF;
  IF to_regprocedure('public.apply_ahuva_paystack_event(text,jsonb)') IS NULL THEN
    RAISE EXCEPTION 'missing_webhook_rpc';
  END IF;
  IF has_table_privilege('anon','private.ahuva_paystack_config','SELECT') THEN
    RAISE EXCEPTION 'anonymous_role_can_read_payment_secret_hash';
  END IF;
  IF has_function_privilege('anon','private.check_ahuva_paystack_rpc_secret(text)','EXECUTE') THEN
    RAISE EXCEPTION 'anonymous_role_can_call_private_secret_checker';
  END IF;
  IF NOT has_function_privilege('anon','public.apply_ahuva_paystack_event(text,jsonb)','EXECUTE') THEN
    RAISE EXCEPTION 'webhook_rpc_not_callable_by_anon';
  END IF;
  BEGIN
    PERFORM public.apply_ahuva_paystack_event('invalid-secret','{"event":"charge.success","data":{}}'::jsonb);
    RAISE EXCEPTION 'invalid_webhook_rpc_secret_was_accepted';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
  BEGIN
    PERFORM public.record_ahuva_paystack_checkout('invalid-secret',gen_random_uuid(),'test-reference','test-plan');
    RAISE EXCEPTION 'invalid_checkout_rpc_secret_was_accepted';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END;
$$;
