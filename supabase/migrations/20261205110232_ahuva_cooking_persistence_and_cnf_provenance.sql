-- Ahuva functional Cooking persistence and CNF provenance foundation.
-- Applied only to the disposable Gate B project; Production is untouched.

ALTER TABLE public.ahuva_foods
  ADD COLUMN IF NOT EXISTS source_id uuid REFERENCES public.ahuva_nutrition_sources(id),
  ADD COLUMN IF NOT EXISTS source_record_id text,
  ADD COLUMN IF NOT EXISTS record_status text NOT NULL DEFAULT 'pending_review';

ALTER TABLE public.ahuva_foods DROP CONSTRAINT IF EXISTS ahuva_foods_record_status_check;
ALTER TABLE public.ahuva_foods ADD CONSTRAINT ahuva_foods_record_status_check
  CHECK (record_status = ANY (ARRAY['verified','pending_review','retired']));

CREATE UNIQUE INDEX IF NOT EXISTS ahuva_foods_source_record_unique
  ON public.ahuva_foods (source_id, source_record_id)
  WHERE source_id IS NOT NULL AND source_record_id IS NOT NULL;

ALTER TABLE public.ahuva_food_nutrition
  ADD COLUMN IF NOT EXISTS source_record_id text,
  ADD COLUMN IF NOT EXISTS source_code text,
  ADD COLUMN IF NOT EXISTS source_description text,
  ADD COLUMN IF NOT EXISTS source_quality_class text,
  ADD COLUMN IF NOT EXISTS observations integer,
  ADD COLUMN IF NOT EXISTS standard_error numeric,
  ADD COLUMN IF NOT EXISTS last_updated_at date;

CREATE UNIQUE INDEX IF NOT EXISTS ahuva_food_nutrition_source_record_unique
  ON public.ahuva_food_nutrition (source_id, source_record_id, nutrient_id, COALESCE(preparation_state, ''))
  WHERE source_record_id IS NOT NULL;

INSERT INTO public.ahuva_nutrition_sources (
  provider, dataset_name, dataset_version, jurisdiction, publication_date,
  retrieved_at, licence_name, licence_url, attribution_text,
  permitted_storage, permitted_redistribution, review_status
)
SELECT
  'Health Canada', 'Canadian Nutrient File', '2026', 'Canada', DATE '2026-05-14',
  now(), 'Open Government Licence - Canada; CNF copyright guidance applies',
  'https://open.canada.ca/en/open-government-licence-canada/',
  'Contains information licensed under the Open Government Licence – Canada. Source: Canadian Nutrient File, Health Canada (2026). Reproduced data is not an official version. Health Canada does not endorse Sanctos.',
  true, true, 'approved'
WHERE NOT EXISTS (
  SELECT 1 FROM public.ahuva_nutrition_sources
  WHERE provider = 'Health Canada' AND dataset_name = 'Canadian Nutrient File' AND dataset_version = '2026'
);

INSERT INTO public.ahuva_nutrients (nutrient_code, nutrient_name, canonical_unit)
VALUES
  ('307', 'Sodium', 'mg'),
  ('306', 'Potassium', 'mg'),
  ('204', 'Total fat', 'mg'),
  ('606', 'Saturated fat', 'mg'),
  ('291', 'Dietary fibre', 'mg'),
  ('208', 'Energy', 'kcal'),
  ('203', 'Protein', 'mg')
ON CONFLICT (nutrient_code) DO NOTHING;

CREATE OR REPLACE FUNCTION public.ahuva_save_cooking_session(
  p_session_id uuid DEFAULT NULL,
  p_expected_revision bigint DEFAULT NULL,
  p_task_brief text DEFAULT NULL,
  p_meal_name text DEFAULT NULL,
  p_servings numeric DEFAULT NULL,
  p_active_screen text DEFAULT 'home',
  p_plan_snapshot jsonb DEFAULT '{}'::jsonb,
  p_context_payload jsonb DEFAULT '{}'::jsonb,
  p_save_recipe boolean DEFAULT false,
  p_recipe_title text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_session_id uuid;
  v_revision bigint;
  v_recipe_id uuid := NULL;
  v_existing_recipe_id uuid;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE = '28000'; END IF;
  IF jsonb_typeof(p_plan_snapshot) IS DISTINCT FROM 'object' OR octet_length(p_plan_snapshot::text) > 65536 THEN RAISE EXCEPTION 'Invalid cooking snapshot'; END IF;
  IF jsonb_typeof(p_context_payload) IS DISTINCT FROM 'object' OR octet_length(p_context_payload::text) > 16384 THEN RAISE EXCEPTION 'Invalid cooking context'; END IF;
  IF p_task_brief IS NOT NULL AND length(p_task_brief) > 1200 THEN RAISE EXCEPTION 'Meal description is too long'; END IF;
  IF p_meal_name IS NOT NULL AND length(p_meal_name) > 160 THEN RAISE EXCEPTION 'Meal name is too long'; END IF;
  IF p_servings IS NOT NULL AND (p_servings <= 0 OR p_servings > 20) THEN RAISE EXCEPTION 'Serving count is outside the supported range'; END IF;
  IF p_active_screen NOT IN ('home','conversation','plan','pot_math','plate_prep','cook','complete') THEN RAISE EXCEPTION 'Invalid cooking screen'; END IF;

  IF p_session_id IS NULL THEN
    INSERT INTO public.ahuva_cooking_sessions (
      user_id,status,task_intent,task_brief,meal_name,servings,active_screen,
      plan_snapshot,plan_schema_version,revision,started_at,last_activity_at,expires_at
    ) VALUES (
      v_user_id,'planning','cook',p_task_brief,p_meal_name,p_servings,p_active_screen,
      p_plan_snapshot,1,1,now(),now(),now() + interval '30 days'
    ) RETURNING id,revision INTO v_session_id,v_revision;
  ELSE
    IF p_expected_revision IS NULL OR p_expected_revision < 1 THEN RAISE EXCEPTION 'Expected session revision is required'; END IF;
    UPDATE public.ahuva_cooking_sessions
       SET task_brief=p_task_brief, meal_name=p_meal_name, servings=p_servings,
           active_screen=p_active_screen,
           status=CASE WHEN p_active_screen IN ('cook','complete') THEN 'cooking' ELSE 'planning' END,
           plan_snapshot=p_plan_snapshot, revision=revision+1,
           last_activity_at=now(), expires_at=now() + interval '30 days', updated_at=now()
     WHERE id=p_session_id AND user_id=v_user_id AND deleted_at IS NULL AND revision=p_expected_revision
     RETURNING id,revision INTO v_session_id,v_revision;
    IF v_session_id IS NULL THEN RAISE EXCEPTION 'Cooking session not found or revision conflict' USING ERRCODE = '40001'; END IF;
  END IF;

  DELETE FROM public.ahuva_session_context WHERE session_id=v_session_id AND user_id=v_user_id;
  INSERT INTO public.ahuva_session_context (session_id,user_id,context_version,context_payload,expires_at,updated_at)
  VALUES (v_session_id,v_user_id,1,p_context_payload,now() + interval '30 days',now());

  IF p_save_recipe THEN
    IF p_recipe_title IS NULL OR length(trim(p_recipe_title))=0 OR length(p_recipe_title)>120 THEN RAISE EXCEPTION 'A valid saved-meal title is required'; END IF;
    SELECT id INTO v_existing_recipe_id FROM public.ahuva_saved_recipes
     WHERE user_id=v_user_id AND source_session_id=v_session_id AND archived_at IS NULL
     ORDER BY updated_at DESC LIMIT 1 FOR UPDATE;
    IF v_existing_recipe_id IS NULL THEN
      INSERT INTO public.ahuva_saved_recipes (user_id,title,source_type,source_session_id,recipe_snapshot,schema_version)
      VALUES (v_user_id,trim(p_recipe_title),'cooking_session',v_session_id,p_plan_snapshot,1)
      RETURNING id INTO v_recipe_id;
    ELSE
      UPDATE public.ahuva_saved_recipes SET title=trim(p_recipe_title),recipe_snapshot=p_plan_snapshot,updated_at=now()
       WHERE id=v_existing_recipe_id AND user_id=v_user_id RETURNING id INTO v_recipe_id;
    END IF;
  END IF;

  RETURN jsonb_build_object('session_id',v_session_id,'revision',v_revision,'saved_recipe_id',v_recipe_id);
END;
$function$;

REVOKE ALL ON FUNCTION public.ahuva_save_cooking_session(uuid,bigint,text,text,numeric,text,jsonb,jsonb,boolean,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ahuva_save_cooking_session(uuid,bigint,text,text,numeric,text,jsonb,jsonb,boolean,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.ahuva_upsert_pantry_item(
  p_item_id uuid DEFAULT NULL,p_display_name text DEFAULT NULL,p_quantity numeric DEFAULT NULL,
  p_unit_code text DEFAULT NULL,p_storage_location text DEFAULT NULL,p_expires_on date DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE v_user_id uuid := auth.uid(); v_item_id uuid;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE = '28000'; END IF;
  IF p_display_name IS NULL OR length(trim(p_display_name))=0 OR length(p_display_name)>120 THEN RAISE EXCEPTION 'A valid ingredient name is required'; END IF;
  IF p_quantity IS NOT NULL AND p_quantity<=0 THEN RAISE EXCEPTION 'Quantity must be positive'; END IF;
  IF p_storage_location IS NOT NULL AND length(p_storage_location)>80 THEN RAISE EXCEPTION 'Storage location is too long'; END IF;
  IF p_item_id IS NULL THEN
    INSERT INTO public.ahuva_pantry_items (user_id,display_name,quantity,unit_code,storage_location,expires_on,provenance)
    VALUES (v_user_id,trim(p_display_name),p_quantity,p_unit_code,NULLIF(trim(p_storage_location),''),p_expires_on,'user_entered')
    RETURNING id INTO v_item_id;
  ELSE
    UPDATE public.ahuva_pantry_items SET display_name=trim(p_display_name),quantity=p_quantity,unit_code=p_unit_code,
      storage_location=NULLIF(trim(p_storage_location),''),expires_on=p_expires_on,updated_at=now()
    WHERE id=p_item_id AND user_id=v_user_id RETURNING id INTO v_item_id;
    IF v_item_id IS NULL THEN RAISE EXCEPTION 'Pantry item not found'; END IF;
  END IF;
  RETURN v_item_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.ahuva_upsert_pantry_item(uuid,text,numeric,text,text,date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ahuva_upsert_pantry_item(uuid,text,numeric,text,text,date) TO authenticated;

CREATE OR REPLACE FUNCTION public.ahuva_delete_pantry_item(p_item_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE v_user_id uuid := auth.uid(); v_deleted integer;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE = '28000'; END IF;
  DELETE FROM public.ahuva_pantry_items WHERE id=p_item_id AND user_id=v_user_id;
  GET DIAGNOSTICS v_deleted=ROW_COUNT;
  RETURN v_deleted=1;
END;
$function$;

REVOKE ALL ON FUNCTION public.ahuva_delete_pantry_item(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ahuva_delete_pantry_item(uuid) TO authenticated;
