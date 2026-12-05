ALTER FUNCTION public.ahuva_save_cooking_session(uuid,bigint,text,text,numeric,text,jsonb,jsonb,boolean,text) SECURITY INVOKER;
ALTER FUNCTION public.ahuva_upsert_pantry_item(uuid,text,numeric,text,text,date) SECURITY INVOKER;
ALTER FUNCTION public.ahuva_delete_pantry_item(uuid) SECURITY INVOKER;

GRANT SELECT, INSERT, UPDATE ON public.ahuva_cooking_sessions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ahuva_session_context TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.ahuva_saved_recipes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ahuva_pantry_items TO authenticated;

DROP POLICY IF EXISTS ahuva_sessions_owner_insert ON public.ahuva_cooking_sessions;
CREATE POLICY ahuva_sessions_owner_insert ON public.ahuva_cooking_sessions
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS ahuva_sessions_owner_update ON public.ahuva_cooking_sessions;
CREATE POLICY ahuva_sessions_owner_update ON public.ahuva_cooking_sessions
  FOR UPDATE TO authenticated USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS ahuva_session_context_owner_insert ON public.ahuva_session_context;
CREATE POLICY ahuva_session_context_owner_insert ON public.ahuva_session_context
  FOR INSERT TO authenticated WITH CHECK (
    auth.uid() = user_id AND EXISTS (
      SELECT 1 FROM public.ahuva_cooking_sessions s
      WHERE s.id = session_id AND s.user_id = auth.uid() AND s.deleted_at IS NULL
    )
  );
DROP POLICY IF EXISTS ahuva_session_context_owner_delete ON public.ahuva_session_context;
CREATE POLICY ahuva_session_context_owner_delete ON public.ahuva_session_context
  FOR DELETE TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS ahuva_session_context_owner_update ON public.ahuva_session_context;
CREATE POLICY ahuva_session_context_owner_update ON public.ahuva_session_context
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS ahuva_saved_recipes_owner_insert ON public.ahuva_saved_recipes;
CREATE POLICY ahuva_saved_recipes_owner_insert ON public.ahuva_saved_recipes
  FOR INSERT TO authenticated WITH CHECK (
    auth.uid() = user_id AND (
      source_session_id IS NULL OR EXISTS (
        SELECT 1 FROM public.ahuva_cooking_sessions s
        WHERE s.id = source_session_id AND s.user_id = auth.uid()
      )
    )
  );
DROP POLICY IF EXISTS ahuva_saved_recipes_owner_update ON public.ahuva_saved_recipes;
CREATE POLICY ahuva_saved_recipes_owner_update ON public.ahuva_saved_recipes
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS ahuva_pantry_items_owner_insert ON public.ahuva_pantry_items;
CREATE POLICY ahuva_pantry_items_owner_insert ON public.ahuva_pantry_items
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS ahuva_pantry_items_owner_update ON public.ahuva_pantry_items;
CREATE POLICY ahuva_pantry_items_owner_update ON public.ahuva_pantry_items
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS ahuva_pantry_items_owner_delete ON public.ahuva_pantry_items;
CREATE POLICY ahuva_pantry_items_owner_delete ON public.ahuva_pantry_items
  FOR DELETE TO authenticated USING (auth.uid() = user_id);
