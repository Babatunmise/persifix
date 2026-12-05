ALTER TABLE public.ahuva_saved_recipes DROP CONSTRAINT IF EXISTS ahuva_saved_recipes_source_type_check;
ALTER TABLE public.ahuva_saved_recipes ADD CONSTRAINT ahuva_saved_recipes_source_type_check
CHECK (source_type = ANY (ARRAY['user_recipe','adapted_recipe','completed_session','cooking_session']));
