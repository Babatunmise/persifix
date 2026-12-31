-- Ahuva source-backed food-composition reference catalogue.
-- Additive branch migration only. Do not apply to Production without separate approval.
-- Source manifests are registered with approved reuse terms; imports remain pending.
 
create table if not exists public.ahuva_nutrition_sources (
  id text primary key check (char_length(id) between 3 and 120),
  provider text not null check (char_length(provider) between 1 and 120),
  dataset_name text not null check (char_length(dataset_name) between 1 and 240),
  dataset_version text not null check (char_length(dataset_version) between 1 and 80),
  jurisdiction text,
  licence_name text not null,
  attribution_text text not null,
  terms_url text not null,
  commercial_use_approved boolean not null default false,
  permitted_storage boolean not null default false,
  permitted_redistribution boolean not null default false,
  review_status text not null default 'pending'
    check (review_status in ('pending', 'approved', 'rejected', 'suspended')),
  import_status text not null default 'pending'
    check (import_status in ('pending', 'running', 'completed', 'failed', 'suspended')),
  reviewed_at timestamptz,
  imported_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ahuva_nutrition_source_approval_consistent check (
    review_status <> 'approved'
    or (
      commercial_use_approved
      and permitted_storage
      and permitted_redistribution
      and reviewed_at is not null
    )
  )
);

create table if not exists public.ahuva_foods (
  id text primary key check (char_length(id) between 3 and 180),
  canonical_name text not null check (char_length(canonical_name) between 1 and 240),
  source_id text not null references public.ahuva_nutrition_sources(id) on delete restrict,
  source_record_id text not null,
  source_food_name text not null,
  source_language text not null default 'en',
  source_food_source_description text not null,
  region_code text,
  preparation_state text not null
    check (preparation_state in ('raw', 'cooked', 'processed', 'prepared')),
  record_status text not null default 'pending'
    check (record_status in ('pending', 'verified', 'rejected', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source_id, source_record_id, preparation_state),
  unique (id, source_id, source_record_id, preparation_state)
);

create index if not exists ahuva_foods_verified_name_idx
  on public.ahuva_foods (canonical_name)
  where record_status = 'verified';

create index if not exists ahuva_foods_source_idx
  on public.ahuva_foods (source_id, source_record_id);

create table if not exists public.ahuva_nutrients (
  id text primary key check (char_length(id) between 3 and 120),
  nutrient_code text not null,
  nutrient_name text not null,
  dimension text not null check (dimension in ('mass', 'energy')),
  canonical_unit text not null,
  created_at timestamptz not null default now(),
  unique (nutrient_code)
);

create table if not exists public.ahuva_food_nutrition (
  food_id text not null references public.ahuva_foods(id) on delete cascade,
  nutrient_id text not null references public.ahuva_nutrients(id) on delete restrict,
  source_id text not null references public.ahuva_nutrition_sources(id) on delete restrict,
  source_record_id text not null,
  preparation_state text not null
    check (preparation_state in ('raw', 'cooked', 'processed', 'prepared')),
  availability text not null default 'known'
    check (availability in ('known', 'not_reported', 'not_analysed', 'below_detection', 'unknown')),
  value numeric,
  unit text not null,
  source_unit text not null,
  basis_quantity numeric not null check (basis_quantity > 0),
  basis_unit text not null,
  value_type text not null
    check (value_type in (
      'analytical', 'imputed', 'calculated', 'assumed_zero',
      'calculated_from_recipe', 'provisional', 'estimated',
      'external_reference', 'label_declared', 'industry_unverified',
      'survey_legacy', 'regulatory_adjusted', 'literature_derived'
    )),
  confidence_class text
    check (confidence_class in ('high', 'moderate', 'limited', 'unrated')),
  source_code text,
  source_description text,
  observations integer check (observations is null or observations >= 0),
  standard_error numeric check (standard_error is null or standard_error >= 0),
  last_updated_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (food_id, nutrient_id, source_id, preparation_state),
  constraint ahuva_food_nutrition_food_source_fk
    foreign key (food_id, source_id, source_record_id, preparation_state)
    references public.ahuva_foods (id, source_id, source_record_id, preparation_state)
    on delete cascade,
  constraint ahuva_food_nutrition_value_state check (
    (availability = 'known' and value is not null and value >= 0)
    or (availability <> 'known' and value is null)
  ),
  constraint ahuva_food_nutrition_assumed_zero check (
    value_type <> 'assumed_zero' or value = 0
  ),
  constraint ahuva_food_nutrition_basis_100g check (
    basis_quantity = 100 and lower(basis_unit) = 'g'
  )
);

create index if not exists ahuva_food_nutrition_lookup_idx
  on public.ahuva_food_nutrition (food_id, source_id, preparation_state, nutrient_id)
  where availability = 'known';

alter table public.ahuva_nutrition_sources enable row level security;
alter table public.ahuva_foods enable row level security;
alter table public.ahuva_nutrients enable row level security;
alter table public.ahuva_food_nutrition enable row level security;

drop policy if exists "Authenticated users can read approved Ahuva nutrition sources"
  on public.ahuva_nutrition_sources;
create policy "Authenticated users can read approved Ahuva nutrition sources"
  on public.ahuva_nutrition_sources
  for select to authenticated
  using (
    review_status = 'approved'
    and commercial_use_approved
    and permitted_storage
    and permitted_redistribution
  );

drop policy if exists "Authenticated users can read verified Ahuva foods"
  on public.ahuva_foods;
create policy "Authenticated users can read verified Ahuva foods"
  on public.ahuva_foods
  for select to authenticated
  using (
    record_status = 'verified'
    and exists (
      select 1 from public.ahuva_nutrition_sources s
      where s.id = ahuva_foods.source_id
        and s.review_status = 'approved'
        and s.commercial_use_approved
        and s.permitted_storage
        and s.permitted_redistribution
        and s.import_status = 'completed'
    )
  );

drop policy if exists "Authenticated users can read Ahuva nutrient definitions"
  on public.ahuva_nutrients;
create policy "Authenticated users can read Ahuva nutrient definitions"
  on public.ahuva_nutrients
  for select to authenticated
  using (true);

drop policy if exists "Authenticated users can read known Ahuva nutrient observations"
  on public.ahuva_food_nutrition;
create policy "Authenticated users can read known Ahuva nutrient observations"
  on public.ahuva_food_nutrition
  for select to authenticated
  using (
    availability = 'known'
    and exists (
      select 1
      from public.ahuva_foods f
      join public.ahuva_nutrition_sources s on s.id = f.source_id
      where f.id = ahuva_food_nutrition.food_id
        and f.source_id = ahuva_food_nutrition.source_id
        and f.record_status = 'verified'
        and f.preparation_state = ahuva_food_nutrition.preparation_state
        and s.review_status = 'approved'
        and s.commercial_use_approved
        and s.permitted_storage
        and s.permitted_redistribution
        and s.import_status = 'completed'
    )
  );

revoke all on public.ahuva_nutrition_sources, public.ahuva_foods,
  public.ahuva_nutrients, public.ahuva_food_nutrition from anon, authenticated;
grant select on public.ahuva_nutrition_sources, public.ahuva_foods,
  public.ahuva_nutrients, public.ahuva_food_nutrition to authenticated;

-- USDA FoodData Central: CC0 1.0, public-domain data. Initial manifest is
-- approved for commercial use; records remain invisible until reviewed/imported.
insert into public.ahuva_nutrition_sources (
  id, provider, dataset_name, dataset_version, jurisdiction, licence_name,
  attribution_text, terms_url, commercial_use_approved, permitted_storage,
  permitted_redistribution, review_status, import_status, reviewed_at
) values (
  'usda-fdc-foundation',
  'USDA Agricultural Research Service',
  'FoodData Central — Foundation Foods',
  '2026-10',
  'United States; international reference with U.S. food-supply bias',
  'CC0 1.0 Universal',
  'U.S. Department of Agriculture, Agricultural Research Service. FoodData Central.',
  'https://fdc.nal.usda.gov/',
  true, true, true, 'approved', 'pending', now()
)
on conflict (id) do nothing;

-- Health Canada CNF 2026 permits commercial and non-commercial use without
-- further permission, requires Health Canada attribution, and prohibits
-- modification of nutrient values. The importer must preserve source values.
insert into public.ahuva_nutrition_sources (
  id, provider, dataset_name, dataset_version, jurisdiction, licence_name,
  attribution_text, terms_url, commercial_use_approved, permitted_storage,
  permitted_redistribution, review_status, import_status, reviewed_at
) values (
  'health-canada-cnf',
  'Health Canada',
  'Canadian Nutrient File',
  '2026',
  'Canada',
  'Health Canada CNF 2026 copyright guidelines',
  'Canadian Nutrient File, Health Canada, 2026.',
  'https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/nutrient-data/canadian-nutrient-file-about-us.html',
  true, true, true, 'approved', 'pending', now()
)
on conflict (id) do nothing;

-- Standard nutrient definitions used by the current Ahuva search contract.
insert into public.ahuva_nutrients (id, nutrient_code, nutrient_name, dimension, canonical_unit)
values
  ('nutrient:203', '203', 'Protein', 'mass', 'g'),
  ('nutrient:204', '204', 'Total lipid (fat)', 'mass', 'g'),
  ('nutrient:205', '205', 'Carbohydrate, total (by difference)', 'mass', 'g'),
  ('nutrient:208', '208', 'Energy', 'energy', 'kcal'),
  ('nutrient:291', '291', 'Dietary fibre', 'mass', 'g'),
  ('nutrient:306', '306', 'Potassium', 'mass', 'mg'),
  ('nutrient:307', '307', 'Sodium', 'mass', 'mg'),
  ('nutrient:606', '606', 'Fatty acids, total saturated', 'mass', 'g')
on conflict (nutrient_code) do nothing;
