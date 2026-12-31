CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
ALTER TABLE public.api_rate_limits SET SCHEMA private;
ALTER FUNCTION public.consume_api_rate_limit(text,integer,integer) SET SCHEMA private;
GRANT USAGE ON SCHEMA private TO authenticated;
GRANT EXECUTE ON FUNCTION private.consume_api_rate_limit(text,integer,integer) TO authenticated;
