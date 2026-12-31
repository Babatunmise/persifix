import { execFileSync } from "node:child_process";
import { readdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const directory = "supabase/migrations";
const migrations = [
  {
    version: "20261119131554",
    name: "hep_002_table_privileges_and_medication_ownership",
    sql: String.raw`BEGIN;
DO $$
DECLARE
  required_tables text[] := ARRAY['profiles','bp_readings','meal_logs','medications','medication_logs','weight_logs','workout_logs','sanctuary_logs'];
  missing_tables text[];
  rls_disabled text[];
  cross_owner_rows bigint;
BEGIN
  SELECT array_agg(t) INTO missing_tables FROM unnest(required_tables) AS t
  WHERE to_regclass(format('public.%I', t)) IS NULL;
  IF missing_tables IS NOT NULL THEN RAISE EXCEPTION 'HEP-002 aborted; missing tables: %', missing_tables; END IF;
  SELECT array_agg(c.relname) INTO rls_disabled
  FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE n.nspname='public' AND c.relname=ANY(required_tables)
    AND c.relkind IN ('r','p') AND c.relrowsecurity=false;
  IF rls_disabled IS NOT NULL THEN RAISE EXCEPTION 'HEP-002 aborted; RLS disabled: %', rls_disabled; END IF;
  SELECT count(*) INTO cross_owner_rows
  FROM public.medication_logs ml JOIN public.medications m ON m.id=ml.medication_id
  WHERE ml.user_id IS DISTINCT FROM m.user_id;
  IF cross_owner_rows>0 THEN RAISE EXCEPTION 'HEP-002 aborted; % cross-owner rows require manual review',cross_owner_rows; END IF;
END $$;

ALTER TABLE public.medications ADD CONSTRAINT medications_id_user_id_key UNIQUE (id,user_id);
ALTER TABLE public.medication_logs DROP CONSTRAINT medication_logs_medication_id_fkey;
ALTER TABLE public.medication_logs ADD CONSTRAINT medication_logs_medication_owner_fkey
  FOREIGN KEY (medication_id,user_id) REFERENCES public.medications(id,user_id) ON DELETE CASCADE;

REVOKE ALL PRIVILEGES ON TABLE public.profiles,public.bp_readings,public.meal_logs,public.medications,
  public.medication_logs,public.weight_logs,public.workout_logs,public.sanctuary_logs FROM anon;
REVOKE MAINTAIN,REFERENCES,TRIGGER,TRUNCATE ON TABLE public.profiles,public.bp_readings,public.meal_logs,
  public.medications,public.medication_logs,public.weight_logs,public.workout_logs,public.sanctuary_logs
  FROM authenticated,service_role;

GRANT SELECT,INSERT,UPDATE ON TABLE public.profiles TO authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON TABLE public.bp_readings,public.medications,public.medication_logs TO authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON TABLE public.meal_logs,public.weight_logs,public.workout_logs,public.sanctuary_logs TO authenticated;

REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM anon;
REVOKE UPDATE ON ALL SEQUENCES IN SCHEMA public FROM authenticated,service_role;
GRANT USAGE,SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated,service_role;
COMMIT;`
  },
  {
    version: "20261119131606",
    name: "hep_002_postgres_default_privilege_hardening",
    sql: String.raw`ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated; ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE MAINTAIN, REFERENCES, TRIGGER, TRUNCATE ON TABLES FROM service_role;`
  },
  {
    version: "20261119131756",
    name: "hep_002_shared_api_rate_limiting",
    sql: String.raw`CREATE TABLE IF NOT EXISTS public.api_rate_limits (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  endpoint text NOT NULL CHECK (length(endpoint) BETWEEN 1 AND 64),
  window_started_at timestamptz NOT NULL DEFAULT now(),
  request_count integer NOT NULL DEFAULT 0 CHECK (request_count >= 0),
  PRIMARY KEY (user_id, endpoint)
);
ALTER TABLE public.api_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.api_rate_limits FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.consume_api_rate_limit(
  p_endpoint text,
  p_limit integer,
  p_window_seconds integer DEFAULT 60
)
RETURNS TABLE(allowed boolean, retry_after_seconds integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_started timestamptz;
  v_count integer;
  v_now timestamptz := clock_timestamp();
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'authentication required' USING ERRCODE='28000'; END IF;
  IF p_endpoint IS NULL OR length(p_endpoint) NOT BETWEEN 1 AND 64
     OR p_limit NOT BETWEEN 1 AND 1000 OR p_window_seconds NOT BETWEEN 1 AND 3600 THEN
    RAISE EXCEPTION 'invalid rate limit parameters' USING ERRCODE='22023';
  END IF;

  INSERT INTO public.api_rate_limits(user_id,endpoint,window_started_at,request_count)
  VALUES (v_user_id,p_endpoint,v_now,1)
  ON CONFLICT (user_id,endpoint) DO UPDATE
    SET window_started_at = CASE
          WHEN public.api_rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= v_now
          THEN v_now ELSE public.api_rate_limits.window_started_at END,
        request_count = CASE
          WHEN public.api_rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= v_now
          THEN 1 ELSE public.api_rate_limits.request_count + 1 END
  RETURNING public.api_rate_limits.window_started_at, public.api_rate_limits.request_count
  INTO v_started,v_count;

  RETURN QUERY SELECT
    v_count <= p_limit,
    CASE WHEN v_count <= p_limit THEN 0
      ELSE GREATEST(1, CEIL(EXTRACT(EPOCH FROM (v_started + make_interval(secs => p_window_seconds) - v_now)))::integer)
    END;
END;
$$;
REVOKE ALL ON FUNCTION public.consume_api_rate_limit(text,integer,integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consume_api_rate_limit(text,integer,integer) TO authenticated;`
  },
  {
    version: "20261119131845",
    name: "hep_002_isolate_rate_limit_store",
    sql: String.raw`CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
ALTER TABLE public.api_rate_limits SET SCHEMA private;
ALTER FUNCTION public.consume_api_rate_limit(text,integer,integer) SET SCHEMA private;
GRANT USAGE ON SCHEMA private TO authenticated;
GRANT EXECUTE ON FUNCTION private.consume_api_rate_limit(text,integer,integer) TO authenticated;`
  },
  {
    version: "20261119131855",
    name: "hep_002_publish_scoped_rate_limit_rpc",
    sql: String.raw`CREATE OR REPLACE FUNCTION public.consume_api_rate_limit(
  p_endpoint text,
  p_limit integer,
  p_window_seconds integer DEFAULT 60
)
RETURNS TABLE(allowed boolean, retry_after_seconds integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_started timestamptz;
  v_count integer;
  v_now timestamptz := clock_timestamp();
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'authentication required' USING ERRCODE='28000'; END IF;
  IF p_endpoint IS NULL OR length(p_endpoint) NOT BETWEEN 1 AND 64
     OR p_limit NOT BETWEEN 1 AND 1000 OR p_window_seconds NOT BETWEEN 1 AND 3600 THEN
    RAISE EXCEPTION 'invalid rate limit parameters' USING ERRCODE='22023';
  END IF;
  INSERT INTO private.api_rate_limits(user_id,endpoint,window_started_at,request_count)
  VALUES (v_user_id,p_endpoint,v_now,1)
  ON CONFLICT (user_id,endpoint) DO UPDATE
    SET window_started_at = CASE
          WHEN private.api_rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= v_now
          THEN v_now ELSE private.api_rate_limits.window_started_at END,
        request_count = CASE
          WHEN private.api_rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= v_now
          THEN 1 ELSE private.api_rate_limits.request_count + 1 END
  RETURNING private.api_rate_limits.window_started_at, private.api_rate_limits.request_count
  INTO v_started,v_count;
  RETURN QUERY SELECT v_count <= p_limit,
    CASE WHEN v_count <= p_limit THEN 0
      ELSE GREATEST(1, CEIL(EXTRACT(EPOCH FROM (v_started + make_interval(secs => p_window_seconds) - v_now)))::integer)
    END;
END;
$$;
REVOKE ALL ON FUNCTION public.consume_api_rate_limit(text,integer,integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consume_api_rate_limit(text,integer,integer) TO authenticated;
DROP FUNCTION IF EXISTS private.consume_api_rate_limit(text,integer,integer);`
  },
  {
    version: "20261119131913",
    name: "hep_002_lock_private_rate_limit_schema",
    sql: String.raw`REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated, service_role; REVOKE ALL ON TABLE private.api_rate_limits FROM PUBLIC, anon, authenticated, service_role;`
  },
  {
    version: "20261119131937",
    name: "hep_002_restrict_rate_limit_endpoints",
    sql: String.raw`CREATE OR REPLACE FUNCTION public.consume_api_rate_limit(
  p_endpoint text,
  p_limit integer,
  p_window_seconds integer DEFAULT 60
)
RETURNS TABLE(allowed boolean, retry_after_seconds integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_started timestamptz;
  v_count integer;
  v_now timestamptz := clock_timestamp();
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'authentication required' USING ERRCODE='28000'; END IF;
  IF p_endpoint NOT IN ('kitchen','narrator','journal','meds-followup','report')
     OR p_limit NOT BETWEEN 1 AND 1000 OR p_window_seconds NOT BETWEEN 1 AND 3600 THEN
    RAISE EXCEPTION 'invalid rate limit parameters' USING ERRCODE='22023';
  END IF;
  INSERT INTO private.api_rate_limits(user_id,endpoint,window_started_at,request_count)
  VALUES (v_user_id,p_endpoint,v_now,1)
  ON CONFLICT (user_id,endpoint) DO UPDATE
    SET window_started_at = CASE
          WHEN private.api_rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= v_now
          THEN v_now ELSE private.api_rate_limits.window_started_at END,
        request_count = CASE
          WHEN private.api_rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= v_now
          THEN 1 ELSE private.api_rate_limits.request_count + 1 END
  RETURNING private.api_rate_limits.window_started_at, private.api_rate_limits.request_count
  INTO v_started,v_count;
  RETURN QUERY SELECT v_count <= p_limit,
    CASE WHEN v_count <= p_limit THEN 0
      ELSE GREATEST(1, CEIL(EXTRACT(EPOCH FROM (v_started + make_interval(secs => p_window_seconds) - v_now)))::integer)
    END;
END;
$$;
REVOKE ALL ON FUNCTION public.consume_api_rate_limit(text,integer,integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consume_api_rate_limit(text,integer,integer) TO authenticated;`
  },
  {
    version: "20261119132209",
    name: "hep_002_disable_rls_on_private_limiter_store",
    sql: String.raw`ALTER TABLE private.api_rate_limits DISABLE ROW LEVEL SECURITY; REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated, service_role; REVOKE ALL ON TABLE private.api_rate_limits FROM PUBLIC, anon, authenticated, service_role;`
  },
];

const existing = new Set(await readdir(directory));
for (const migration of migrations) {
  const targetName = migration.version + "_" + migration.name + ".sql";
  if (existing.has(targetName)) continue;
  const before = new Set(await readdir(directory));
  execFileSync("supabase", ["migration", "new", migration.name], { stdio: "inherit" });
  const after = await readdir(directory);
  const generated = after.filter((name) => !before.has(name) && name.endsWith("_" + migration.name + ".sql"));
  if (generated.length !== 1) {
    throw new Error("supabase_migration_new_did_not_create_one_file:" + migration.name + ":" + generated.join(","));
  }
  const generatedPath = path.join(directory, generated[0]);
  const targetPath = path.join(directory, targetName);
  await rename(generatedPath, targetPath);
  await writeFile(targetPath, migration.sql.trim() + "\n", "utf8");
  existing.add(targetName);
  process.stdout.write("Restored " + targetName + "\n");
}
