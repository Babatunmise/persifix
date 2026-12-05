REVOKE ALL ON TABLE public.ahuva_grocery_items FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.ahuva_grocery_items TO authenticated;
REVOKE ALL ON FUNCTION public.ahuva_complete_grocery_item(uuid) FROM anon;
GRANT EXECUTE ON FUNCTION public.ahuva_complete_grocery_item(uuid) TO authenticated;
