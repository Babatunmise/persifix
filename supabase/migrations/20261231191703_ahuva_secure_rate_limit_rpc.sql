-- Keep the private limiter inaccessible to API roles. The public RPCs run
-- with the migration owner so they can call the private helper without
-- granting authenticated users schema access.
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.consume_api_rate_limit(
  p_endpoint text,
  p_limit integer,
  p_window_seconds integer DEFAULT 60
)
RETURNS TABLE(allowed boolean, retry_after_seconds integer)
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT result.allowed, result.retry_after_seconds
  FROM private.consume_api_rate_limit(p_endpoint) AS result;
$function$;

REVOKE ALL ON FUNCTION public.consume_api_rate_limit(text, integer, integer)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.consume_api_rate_limit(text, integer, integer)
  TO authenticated;

CREATE OR REPLACE FUNCTION public.consume_api_rate_limit(p_endpoint text)
RETURNS TABLE(allowed boolean, retry_after_seconds integer)
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT result.allowed, result.retry_after_seconds
  FROM private.consume_api_rate_limit(p_endpoint) AS result;
$function$;

REVOKE ALL ON FUNCTION public.consume_api_rate_limit(text)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.consume_api_rate_limit(text)
  TO authenticated;
