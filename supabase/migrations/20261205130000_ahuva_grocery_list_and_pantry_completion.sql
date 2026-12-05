CREATE TABLE IF NOT EXISTS public.ahuva_grocery_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  food_id uuid NULL REFERENCES public.ahuva_foods(id),
  display_name text NOT NULL CHECK (length(btrim(display_name)) BETWEEN 1 AND 120),
  quantity numeric NULL CHECK (quantity IS NULL OR quantity > 0),
  unit_code text NULL REFERENCES public.ahuva_unit_definitions(unit_code),
  is_purchased boolean NOT NULL DEFAULT false,
  pantry_item_id uuid NULL REFERENCES public.ahuva_pantry_items(id) ON DELETE SET NULL,
  purchased_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ahuva_grocery_quantity_unit_check CHECK (quantity IS NULL OR unit_code IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS ahuva_grocery_items_owner_status_created_idx
  ON public.ahuva_grocery_items (user_id, is_purchased, created_at DESC);

ALTER TABLE public.ahuva_grocery_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS ahuva_grocery_items_owner_read ON public.ahuva_grocery_items;
CREATE POLICY ahuva_grocery_items_owner_read ON public.ahuva_grocery_items
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS ahuva_grocery_items_owner_insert ON public.ahuva_grocery_items;
CREATE POLICY ahuva_grocery_items_owner_insert ON public.ahuva_grocery_items
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS ahuva_grocery_items_owner_update ON public.ahuva_grocery_items;
CREATE POLICY ahuva_grocery_items_owner_update ON public.ahuva_grocery_items
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS ahuva_grocery_items_owner_delete ON public.ahuva_grocery_items;
CREATE POLICY ahuva_grocery_items_owner_delete ON public.ahuva_grocery_items
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.ahuva_complete_grocery_item(p_item_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_item public.ahuva_grocery_items%ROWTYPE;
  v_pantry_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  SELECT * INTO v_item
    FROM public.ahuva_grocery_items
   WHERE id = p_item_id AND user_id = auth.uid()
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'grocery_item_not_found';
  END IF;

  IF v_item.is_purchased AND v_item.pantry_item_id IS NOT NULL THEN
    RETURN v_item.pantry_item_id;
  END IF;

  INSERT INTO public.ahuva_pantry_items (
    user_id, food_id, display_name, quantity, unit_code, provenance
  ) VALUES (
    auth.uid(), v_item.food_id, v_item.display_name, v_item.quantity, v_item.unit_code, 'user_confirmed'
  ) RETURNING id INTO v_pantry_id;

  UPDATE public.ahuva_grocery_items
     SET is_purchased = true,
         pantry_item_id = v_pantry_id,
         purchased_at = now(),
         updated_at = now()
   WHERE id = v_item.id AND user_id = auth.uid();

  RETURN v_pantry_id;
END;
$$;

REVOKE ALL ON TABLE public.ahuva_grocery_items FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.ahuva_grocery_items TO authenticated;
REVOKE ALL ON FUNCTION public.ahuva_complete_grocery_item(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.ahuva_complete_grocery_item(uuid) FROM anon;
GRANT EXECUTE ON FUNCTION public.ahuva_complete_grocery_item(uuid) TO authenticated;
