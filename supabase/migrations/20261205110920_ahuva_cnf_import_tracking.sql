CREATE EXTENSION IF NOT EXISTS pg_net;

ALTER TABLE public.ahuva_nutrition_sources
  ADD COLUMN IF NOT EXISTS import_status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS imported_food_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS imported_nutrient_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS import_sha256 text,
  ADD COLUMN IF NOT EXISTS imported_at timestamptz,
  ADD COLUMN IF NOT EXISTS import_error_code text;

ALTER TABLE public.ahuva_nutrition_sources DROP CONSTRAINT IF EXISTS ahuva_nutrition_sources_import_status_check;
ALTER TABLE public.ahuva_nutrition_sources ADD CONSTRAINT ahuva_nutrition_sources_import_status_check
  CHECK (import_status = ANY (ARRAY['pending','running','completed','failed']));

ALTER TABLE public.ahuva_food_nutrition
  ADD COLUMN IF NOT EXISTS source_nutrient_code text;

UPDATE public.ahuva_nutrition_sources
   SET publication_date = NULL
 WHERE provider='Health Canada'
   AND dataset_name='Canadian Nutrient File'
   AND dataset_version='2026';
