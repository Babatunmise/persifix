-- Isolated integration test for the real CNF 2026 staging import.
-- Run only after the migration and scripts/ahuva/import-cnf-staging.mjs seed.

do $$
declare
  v_food_count integer;
  v_observation_count integer;
begin
  select count(*) into v_food_count
  from public.ahuva_foods
  where source_id = 'health-canada-cnf'
    and record_status = 'verified';

  if v_food_count <> 80 then
    raise exception 'expected 80 explicitly mapped CNF foods, got %', v_food_count;
  end if;

  select count(*) into v_observation_count
  from public.ahuva_food_nutrition
  where source_id = 'health-canada-cnf'
    and availability = 'known';

  if v_observation_count <> 640 then
    raise exception 'expected 640 known nutrient observations (eight supported nutrients per mapped food), got %', v_observation_count;
  end if;

  if exists (
    select f.id
    from public.ahuva_foods f
    left join public.ahuva_food_nutrition n
      on n.food_id = f.id
      and n.source_id = f.source_id
      and n.preparation_state = f.preparation_state
      and n.availability = 'known'
    where f.source_id = 'health-canada-cnf'
    group by f.id
    having count(n.nutrient_id) <> 8
  ) then
    raise exception 'each mapped food must have all eight supported nutrient observations';
  end if;

  if exists (
    select 1 from public.ahuva_foods
    where source_id = 'health-canada-cnf'
      and (
        source_food_source_description is null
        or btrim(source_food_source_description) = ''
        or source_food_name is null
        or btrim(source_food_name) = ''
        or record_status <> 'verified'
        or region_code is distinct from 'CA'
      )
  ) then
    raise exception 'CNF food identity, Canada region or original source provenance is incomplete';
  end if;

  if exists (
    select 1
    from public.ahuva_food_nutrition
    where source_id = 'health-canada-cnf'
      and (
        value is null
        or source_unit is null
        or btrim(source_unit) = ''
        or basis_quantity <> 100
        or lower(basis_unit) <> 'g'
      )
  ) then
    raise exception 'CNF nutrient value, source unit or per-100g basis is incomplete';
  end if;

  if exists (
    select 1
    from public.ahuva_food_nutrition
    where source_id = 'health-canada-cnf'
      and (
        (source_unit = 'Gram' and unit <> 'g')
        or (source_unit = 'Milligram' and unit <> 'mg')
        or (source_unit = 'kilocalorie' and unit <> 'kcal')
      )
  ) then
    raise exception 'CNF source units were not mapped to their equivalent canonical symbols';
  end if;

  if exists (
    select 1 from public.ahuva_food_nutrition
    where source_id = 'health-canada-cnf'
      and confidence_class is distinct from 'unrated'
  ) then
    raise exception 'CNF confidence must remain unrated because the source file supplies no confidence class';
  end if;

  if not exists (
    select 1 from public.ahuva_food_nutrition
    where source_id = 'health-canada-cnf'
      and nutrient_id = 'nutrient:205'
      and availability = 'known'
  ) then
    raise exception 'total carbohydrate observations are missing from the staged catalogue';
  end if;

  if not exists (
    select 1
    from public.ahuva_foods
    where source_id = 'health-canada-cnf'
      and source_record_id = '4523'
      and canonical_name = 'White rice, long-grain'
      and preparation_state = 'cooked'
      and source_food_name = 'Grains, rice, white, long-grain, regular, cooked'
  ) then
    raise exception 'exact reviewed cooked white-rice mapping is missing';
  end if;

  if not exists (
    select 1
    from public.ahuva_nutrition_sources
    where id = 'health-canada-cnf'
      and import_status = 'completed'
      and imported_at is not null
  ) then
    raise exception 'CNF source manifest was not marked completed after staging import';
  end if;

  -- Exercise the exact catalogue fields consumed by the food-search and
  -- meal-intelligence routes so schema drift fails this staging test.
  select count(*) into v_observation_count
  from (
    select
      f.id, f.canonical_name, f.preparation_state, f.source_id,
      f.source_record_id, f.record_status, f.region_code,
      f.source_food_source_description,
      s.provider, s.dataset_name, s.dataset_version, s.jurisdiction,
      s.licence_name, s.attribution_text, s.permitted_storage,
      s.permitted_redistribution, s.review_status, s.import_status,
      n.id as nutrient_definition_id, n.nutrient_code, n.nutrient_name,
      o.food_id, o.nutrient_id, o.source_id as observation_source_id,
      o.value, o.unit, o.source_unit, o.basis_quantity, o.basis_unit,
      o.preparation_state as observation_preparation_state, o.availability,
      o.value_type, o.confidence_class, o.source_code, o.source_description,
      o.observations, o.standard_error, o.last_updated_at
    from public.ahuva_foods f
    join public.ahuva_nutrition_sources s on s.id = f.source_id
    join public.ahuva_food_nutrition o
      on o.food_id = f.id
      and o.source_id = f.source_id
      and o.preparation_state = f.preparation_state
    join public.ahuva_nutrients n on n.id = o.nutrient_id
    where f.source_id = 'health-canada-cnf'
      and f.record_status = 'verified'
      and o.availability = 'known'
      and o.basis_quantity = 100
      and o.basis_unit = 'g'
  ) route_schema_rows;

  if v_observation_count <> 640 then
    raise exception 'route-compatible source-backed observation query should return 640 rows, got %', v_observation_count;
  end if;
end;
$$;

set role authenticated;

do $$
declare
  v_food_count integer;
  v_observation_count integer;
begin
  select count(*) into v_food_count
  from public.ahuva_foods
  where source_id = 'health-canada-cnf'
    and record_status = 'verified';

  if v_food_count <> 80 then
    raise exception 'authenticated user should read all 80 verified CNF food records, got %', v_food_count;
  end if;

  select count(*) into v_observation_count
  from public.ahuva_food_nutrition
  where source_id = 'health-canada-cnf'
    and availability = 'known';

  if v_observation_count <> 640 then
    raise exception 'authenticated user should read all 640 known nutrient observations, got %', v_observation_count;
  end if;
end;
$$;

reset role;
