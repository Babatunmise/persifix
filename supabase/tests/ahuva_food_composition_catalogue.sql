-- Isolated tests for the source-aware Ahuva nutrition catalogue migration.
-- Run after 20261231220000_ahuva_food_composition_catalogue.sql.

do $$
declare
  v_count integer;
begin
  select count(*) into v_count from public.ahuva_nutrition_sources;
  if v_count <> 2 then
    raise exception 'expected two approved source manifests, got %', v_count;
  end if;

  if exists (
    select 1 from public.ahuva_nutrition_sources
    where review_status <> 'approved'
       or commercial_use_approved is not true
       or permitted_storage is not true
       or permitted_redistribution is not true
       or import_status <> 'pending'
  ) then
    raise exception 'source manifests must be approved but imports must remain pending';
  end if;

  select count(*) into v_count from public.ahuva_nutrients;
  if v_count <> 8 then
    raise exception 'expected eight launch nutrient definitions, got %', v_count;
  end if;

  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'ahuva_food_nutrition'
      and column_name = 'source_unit'
      and is_nullable = 'NO'
  ) then
    raise exception 'original source unit label must be preserved separately from canonical unit';
  end if;

  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'ahuva_foods'
      and column_name = 'source_food_source_description'
      and is_nullable = 'NO'
  ) then
    raise exception 'original food-source provenance must be preserved separately from geographic region';
  end if;

  if exists (
    select 1
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname in (
        'ahuva_nutrition_sources', 'ahuva_foods',
        'ahuva_nutrients', 'ahuva_food_nutrition'
      )
      and c.relrowsecurity is not true
  ) then
    raise exception 'RLS must be enabled on every Ahuva nutrition catalogue table';
  end if;

  if has_table_privilege('anon', 'public.ahuva_nutrition_sources', 'SELECT')
     or has_table_privilege('anon', 'public.ahuva_foods', 'SELECT')
     or has_table_privilege('anon', 'public.ahuva_nutrients', 'SELECT')
     or has_table_privilege('anon', 'public.ahuva_food_nutrition', 'SELECT') then
    raise exception 'anonymous role must not read the nutrition catalogue';
  end if;

  if not has_table_privilege('authenticated', 'public.ahuva_nutrition_sources', 'SELECT')
     or not has_table_privilege('authenticated', 'public.ahuva_foods', 'SELECT')
     or not has_table_privilege('authenticated', 'public.ahuva_nutrients', 'SELECT')
     or not has_table_privilege('authenticated', 'public.ahuva_food_nutrition', 'SELECT') then
    raise exception 'authenticated role must have read access to catalogue tables';
  end if;

  if has_table_privilege('authenticated', 'public.ahuva_nutrition_sources', 'INSERT')
     or has_table_privilege('authenticated', 'public.ahuva_foods', 'INSERT')
     or has_table_privilege('authenticated', 'public.ahuva_nutrients', 'INSERT')
     or has_table_privilege('authenticated', 'public.ahuva_food_nutrition', 'INSERT') then
    raise exception 'authenticated role must not write directly to catalogue tables';
  end if;
end;
$$;

set role authenticated;

do $$
declare
  v_count integer;
begin
  select count(*) into v_count from public.ahuva_nutrition_sources
  where review_status = 'approved';
  if v_count <> 2 then
    raise exception 'authenticated user should see the two approved source manifests';
  end if;

  select count(*) into v_count from public.ahuva_nutrients;
  if v_count <> 8 then
    raise exception 'authenticated user should see the eight nutrient definitions';
  end if;

  select count(*) into v_count from public.ahuva_foods;
  if v_count <> 0 then
    raise exception 'no food records should be seeded by the schema migration';
  end if;
end;
$$;

reset role;
