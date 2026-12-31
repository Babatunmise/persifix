# Ahuva Food-Composition Foundation — Implementation Plan

**Date:** 31 December 2026  
**Branch:** `release/ahuva-getsanctos-2026-12-31`  
**Status:** Branch implementation and isolated CI validation passed; no dataset import or Production change.

## 1. Decision

Use a small, source-aware reference catalogue with independent adapters. Do not build a single merged “global nutrition table”.

The first commercially reusable sources are:

1. **USDA FoodData Central — Foundation Foods, October 2026.** Public domain / CC0 1.0. USDA requests attribution. The official download page provides CSV and JSON archives; the October 2026 Foundation Foods CSV is approximately 35 MB uncompressed. Its analytical sample metadata should be preserved where present.
2. **Health Canada — Canadian Nutrient File 2026.** Commercial and non-commercial use is permitted without further permission. Health Canada must be attributed, nutrient values must not be modified, and the dataset must not be presented as an official Health Canada product or endorsement. The 2026 release is supplied as linked relational CSV files, including food names, food sources, nutrient amounts, nutrient names, nutrient sources and measure-weight conversions.

Sources:
- USDA download and release formats: https://fdc.nal.usda.gov/download-datasets/
- USDA licence and API documentation: https://fdc.nal.usda.gov/api-guide/
- USDA Foundation Foods evidence model: https://fdc.nal.usda.gov/Foundation_Foods_Documentation/
- CNF 2026 data files and relational structure: https://open.canada.ca/data/en/dataset/1b6139bd-ed7e-4043-bc28-ff00e10f3109
- CNF 2026 guide and use conditions: https://publications.gc.ca/collections/collection_2026/sc-hc/H164-189-1-2026-eng.pdf

**Important:** A source's commercial permission does not make every record a suitable match for every ingredient. Food identity, preparation state, evidence type and jurisdiction remain explicit.

## 2. Catalogue schema added on the release branch

Migration: `supabase/migrations/20261231220000_ahuva_food_composition_catalogue.sql`.

It adds:

- `ahuva_nutrition_sources`: dataset identity, version, jurisdiction, licence, attribution, terms URL, commercial/storage/redistribution permissions, review state and import state.
- `ahuva_foods`: canonical ingredient label linked to an exact source record and explicit preparation state.
- `ahuva_nutrients`: stable nutrient codes and canonical dimensions/units.
- `ahuva_food_nutrition`: source-specific observations with value, original unit, basis, evidence/value type, confidence, source code/description, observations, standard error and last-updated date.

The migration registers USDA Foundation Foods 2026-10 and CNF 2026 as approved source manifests, but leaves both imports **pending**. It seeds only the seven nutrient definitions currently used by the food-search contract. No food records or nutrient observations are fabricated or inserted.

RLS is enabled on all four tables. Authenticated users receive read-only access to source-approved, verified, imported records. Anonymous users receive no access. There are no client write policies. Importing must use a controlled server-side/service-role process and must never expose that credential to the browser.

## 3. Initial nutrient coverage

The current search endpoint asks for these seven nutrient codes:

| Code | Nutrient | Canonical unit |
|---|---|---|
| 203 | Protein | g |
| 204 | Total lipid (fat) | g |
| 208 | Energy | kcal |
| 291 | Dietary fibre | g |
| 306 | Potassium | mg |
| 307 | Sodium | mg |
| 606 | Saturated fatty acids | g |

A record may have fewer than seven values. Missing, not analysed, below-detection and unknown are distinct states; missing values must never be coerced to zero. Search may return a verified ingredient with a clearly disclosed partial nutrient profile, but it must not imply complete coverage.

## 4. Ingestion sequence

### CNF 2026 adapter

1. Download the complete official relational archive and checksum it.
2. Read the published database-structure document; do not infer joins from filenames alone.
3. Join food names, food-source descriptions, nutrient names, nutrient-source descriptions and nutrient-amount rows using the published keys.
4. Retain original food code, nutrient code, source code/description, confidence class, observations, standard error, update date and original nutrient amount/unit.
5. Reuse the existing `adaptCnfNutrientAmount` validation. Unknown source descriptions, unsupported units, invalid dates and malformed values must be rejected to a quarantine report.
6. Preserve nutrient values exactly as published. Do not normalise, round, recompute or overwrite the stored CNF value. Display conversion can occur at the presentation boundary and must not mutate the source observation.
7. Keep Canadian jurisdiction visible in provenance. A CNF match is not automatically preferable to a better-matched regional food.

### USDA Foundation Foods adapter

1. Download the dated Foundation Foods CSV archive, not the 3.1 GB all-data archive.
2. Preserve FDC ID, food description, data type, publication/retrieval version, nutrient ID/name/amount/unit, analytical method and sample metadata available in the release.
3. Distinguish analytical observations/means from imputed, calculated or other values. Never label all Foundation Foods values as equally analytical.
4. Use the existing canonical nutrient code mapping only after validating the official field descriptions.
5. Quarantine unsupported, missing, duplicate or ambiguous values rather than silently converting them.

### Shared import controls

- Import into staging first; validate row counts, key uniqueness, units, nutrient codes, source metadata and referential integrity.
- Produce a deterministic import report: source version, checksum, rows read/accepted/rejected, rejection reasons, duplicate keys and nutrient coverage.
- Do not mark a source `import_status='completed'` until the complete intended import and post-import checks pass.
- Mark a food `record_status='verified'` only after a specific canonical mapping and preparation state have been reviewed.
- Use stable IDs derived from source ID + source record ID + preparation state. Re-imports must be idempotent.
- Never infer cooked values from raw values. Never map a broad user phrase to a specific cultivar, cut, brand or preparation without evidence.
- Preserve source rows separately; do not average or merge conflicting source values into one synthetic “best” value.

## 5. Initial ingredient coverage

The first useful catalogue should follow the ingredients the launch experience is likely to encounter, not the full dataset size. Prioritise:

- staple grains and starches (e.g. rice, oats, wheat products, potatoes);
- legumes (e.g. beans, lentils, peas);
- common vegetables and fruits;
- eggs, poultry, fish and common meat cuts;
- dairy and common alternatives;
- oils, salt, stock/bouillon, sauces and seasonings.

This is a coverage plan, not a licence to substitute. Each candidate needs a specific source record, region and preparation-state match. Composite products such as stock cubes, seasoning blends and branded sauces should not be represented by a generic single-ingredient record.

## 6. African coverage

The HealthyDiets4Africa 2025 dataset is CC0 1.0 and contains 196 foods, primarily vegetables, fruits, seeds/nuts and roots/tubers, across eight African countries. It is a promising supplement, not a complete African food database. Before adding it:

- inspect the workbook's source citations and per-food provenance;
- confirm country coverage and exact food identity;
- preserve each record's original source and preparation basis;
- do not extrapolate values to countries or varieties not represented.

FAO/INFOODS Western Africa 2019 remains excluded from commercial ingestion unless the required commercial permission is obtained. Nigeria Food Composition Table 2023 remains excluded until its commercial reuse terms are verified.

## 7. Validation gates before any Production use

- Unit and source adapter tests pass.
- Import is deterministic and idempotent.
- No source record is accepted without a licence manifest.
- No food is searchable before verification and completed import.
- No value is shown as a consumed amount or actual meal total without quantities and a valid calculation.
- RLS tests prove authenticated read-only access and deny anonymous access and client writes.
- Two-source conflicting records remain separately attributable.
- Missing/unknown nutrient values remain missing, not zero.
- The live search route is tested against the actual catalogue migration and seeded test records.
- Dataset attribution and jurisdiction appear in the relevant product detail/provenance UI.

## 8. Implementation and validation record

**Completed on the release branch:**
- Added the four-table source-aware catalogue migration and source registry manifests for USDA Foundation Foods 2026-10 and CNF 2026.
- Seeded eight nutrient definitions required by the current Ahuva composition view: protein, total fat, total carbohydrate, energy, fibre, potassium, sodium and saturated fat.
- Added exact source-record and preparation-state consistency constraints for nutrient observations.
- Added RLS and read-only authenticated policies; anonymous reads and client-side writes are denied.
- Added a deterministic CNF 2026 five-file relational CSV parser/import-preparation module. It uses the official field names and joins, preserves nutrient values and source metadata, requires an explicit reviewed food identity/preparation mapping, and rejects unsupported source descriptions, malformed rows, missing joins and duplicate nutrient codes.
- Added exact CNF source-unit preservation. Official labels such as `Gram`, `Milligram` and `kilocalorie` are mapped to equivalent canonical symbols while the original source label is retained. Nutrient values are not converted, rounded or otherwise changed.
- CNF does not publish a confidence-class field. Imported observations are explicitly classified as `unrated`; the UI may show them with a visible “not rated” label and does not promote them to high/moderate.
- Added `data/ahuva/cnf-2026-launch-mappings.json` with 27 reviewed food-code, exact-description, canonical-identity and preparation-state mappings.
- Added `scripts/ahuva/import-cnf-staging.mjs`, which verifies every mapping against the exact published CNF English description, prepares an idempotent SQL seed and writes an import report.
- Updated CI to download the official CNF archive, record and verify its SHA-256 checksum, and import the reviewed records into an isolated PostgreSQL service. This is a disposable CI database, not a persistent Supabase environment.
- Preserved original food-source descriptions separately from geographic region and source-unit labels separately from canonical unit symbols.
- Aligned the meal-intelligence API with the actual catalogue schema; removed the unused food-portions table dependency from the current no-quantity Ahuva flow.
- Updated food matching so explicit preparation words are separated from canonical ingredient names. If preparation is not supplied, only a unique source match is accepted; ambiguous variants remain unmatched rather than being guessed.
- Added carbohydrate to ingredient and whole-meal reference presentation. Ingredient references display original food-source provenance and transparently label unrated observations.

**Actual CNF 2026 archive inspected:**
- 5,993 food records.
- 565,409 nutrient observations.
- 173 nutrient definitions.
- 21 nutrient-source descriptions.
- 29,868 food-specific measure-weight conversions.
- Archive SHA-256: `f5faad8977ee6bbdd9d69c8649077cacd87d8658ad200509a4047db1e29edcdd`.

**Actual staging import result:**
- 27 mapped food records prepared and inserted.
- 216 nutrient observations inserted (eight supported nutrients for each of 27 foods).
- Zero rejected nutrient rows.
- Zero failed food mappings.
- All 27 food records retained the exact source food description, underlying food-source description, source code and preparation state.
- All observations remain per 100 g edible portion; nutrient values are copied without conversion or rounding.
- The isolated PostgreSQL integration test verified source completion state, per-100g edible basis, original unit labels, canonical unit equivalents, the exact query fields consumed by food-search/meal-intelligence and authenticated read-only access.

The 27 records cover white and brown rice; kidney, black and yardlong beans/cowpeas; chicken breast and thigh; tomatoes, onions and garlic; palm, canola and olive oils; table salt; black pepper and cayenne pepper. Raw/dry and cooked variants remain separate records where the source distinguishes them. Oils and seasonings remain explicitly named types, not generic substitutes.

**Verified on code head `b686b3886ed937274ac09d94f873e6d3f89e8cca`:**
- Ahuva unit tests: **303 passed**.
- Focused CNF importer tests: **10 passed**.
- ESLint: **passed**.
- TypeScript check: **passed**.
- Next.js production build: **passed**.
- High-severity dependency audit: **passed**.
- Isolated PostgreSQL assessment/trial/RLS tests: **passed**.
- Isolated PostgreSQL food-composition migration and permission tests: **passed**.
- Actual CNF archive download, checksum verification, staging seed generation and import: **passed**.
- Actual 27-food/216-observation staging integration, route-query schema contract and RLS tests: **passed**.
- Ahuva Production Release Candidate Validation run #150: **success**.
- HEP-002 validation run #313: **success**.

These results validate code and a disposable isolated PostgreSQL environment. They do not validate a persistent non-Production Supabase project, the live food-search API, a live Production schema or the live site.

**Still outstanding:**
- Verify the actual food-search and meal-intelligence HTTP routes end to end against a persistent non-Production Supabase/PostgREST environment.
- Implement and test the USDA Foundation Foods adapter.
- Inspect HealthyDiets4Africa 2025 workbook provenance and country coverage before adding any African supplement.
- Review ingredient matching and reference presentation in the actual Ahuva experience before treating this data coverage as launch-complete.

**Not approved:** applying this migration to Production, importing data to Production, changing Production credentials/settings, enabling AI, merging PR #22 or deploying.

The next engineering task is an HTTP-level integration test in a persistent non-Production Supabase environment. Do not use Production as a substitute. CNF remains a Canadian reference containing substantial USDA-sourced data; it must not be presented as universally representative of all global varieties.
