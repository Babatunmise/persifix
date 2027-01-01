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
- Seeded eight nutrient definitions: protein, total fat, total carbohydrate, energy, fibre, potassium, sodium and saturated fat.
- Added exact source-record/preparation-state consistency constraints and authenticated read-only RLS. Anonymous reads and client writes are denied.
- Added a deterministic CNF 2026 five-file relational CSV importer. It preserves original values and provenance, requires reviewed canonical identity/preparation mappings, and rejects malformed rows, missing joins, unsupported nutrient-source descriptions and duplicate nutrient codes.
- Added source-unit preservation: official labels map to canonical unit symbols without changing nutrient values.
- CNF does not publish confidence classes. Imported observations are marked `unrated` and the UI shows “not rated”.
- Added 27 reviewed CNF food-code, exact-description, canonical-identity and preparation-state mappings.
- Added an idempotent seed generator and checksum-verified archive discovery/import workflow.
- Aligned the meal-intelligence API with the actual catalogue schema and removed the unused food-portions dependency from the no-quantity experience.
- Added preparation-aware food matching. Explicit preparation words are removed from canonical-name search and used to filter records. Raw/cooked records are not auto-matched without a known preparation state; generic/ambiguous ingredients remain unresolved. Specific inherently processed ingredients may match when the source identity is exact.
- Added carbohydrate and original food-source provenance to ingredient and whole-meal reference presentation.

**Production migration-history recovery:**
- Read the existing Production `supabase_migrations.schema_migrations` records without changing the project.
- Recovered the exact SQL statements for the eight missing historical HEP-002 migrations.
- Restored all nine HEP-002 migrations to the repository in their original version order, followed by the three Ahuva migrations.
- Added `supabase/config.jsonc` for local development and a clearly marked CI-only minimal Sanctos core-schema fixture. The fixture is not a Production schema dump and must never be applied to a hosted project.
- The existing `ahuva-gate-b-disposable` hosted project was not repurposed because it contains legacy schema and existing assessment records. No new hosted staging project was created.

**Actual CNF 2026 archive inspected:**
- 5,993 food records.
- 565,409 nutrient observations.
- 173 nutrient definitions.
- 21 nutrient-source descriptions.
- 29,868 food-specific measure-weight conversions.
- Archive SHA-256: `f5faad8977ee6bbdd9d69c8649077cacd87d8658ad200509a4047db1e29edcdd`.

**Actual staging import result:**
- 27 mapped food records inserted.
- 216 nutrient observations inserted (eight supported nutrients per food).
- Zero rejected nutrient rows and zero failed mappings.
- All food records retain exact source food description, underlying food-source description, source code and preparation state.
- Values remain per 100 g edible portion and are copied without conversion or rounding.
- Isolated PostgreSQL tests verify source status, provenance, unit handling, exact route-query columns and authenticated read-only access.

The 27 records cover white and brown rice; kidney, black and yardlong beans/cowpeas; chicken breast and thigh; tomatoes, onions and garlic; palm, canola and olive oils; table salt; black pepper and cayenne pepper. Raw/dry and cooked variants remain separate where the source distinguishes them.

**Local Supabase HTTP integration:**
- Supabase CLI 3.8.0 started a disposable local Auth, PostgREST and PostgreSQL stack in GitHub Actions.
- The restored HEP and Ahuva migrations applied successfully after the local-only core-schema fixture.
- The checksum-verified CNF seed imported successfully.
- The Ahuva app started against local Supabase.
- Anonymous sign-in and authenticated HTTP requests to food-search and meal-intelligence passed.
- Explicit “white rice cooked” resolved to the correct source record; generic “rice” remained ambiguous; exact “table salt” resolved.
- The meal-intelligence response returned eight source-backed nutrient references, source provenance and unrated confidence.
- With unknown quantities, the response remained incomplete and produced no meal totals.

**Verified on code head `b943286f479bf68eecd483f1efcba0990d96f2cf`:**
- Ahuva unit tests: **306 passed**.
- Focused CNF importer tests: **10 passed**.
- ESLint, TypeScript and Next.js production build: **passed**.
- High-severity dependency audit: **passed**.
- Isolated PostgreSQL Ahuva trial/history/RLS and food-catalogue tests: **passed**.
- CNF archive download, checksum, mapping, seed and staging import: **passed**.
- Local Supabase Auth/PostgREST route integration: **passed**.
- Ahuva Production Release Candidate Validation run #200: **success**.
- HEP-002 validation run #334: **success**.

These checks validate the branch code and a disposable local/CI environment. They do not constitute Production acceptance or prove browser-level founder acceptance of the complete experience.

**Still outstanding:**
- Founder-facing end-to-end product acceptance and browser-level review of the complete Ahuva experience.
- Production Supabase migration/auth/email configuration and security review.
- Production AI provider approval and credentials.
- Canonical domain correction, payment readiness and deployment approval.
- Optional later expansion through the USDA Foundation Foods adapter and an African food-composition supplement. Do not expand data scope before validating the current lean experience.

**Not approved:** applying migrations or importing data to Production, changing Production credentials/settings, enabling AI, activating payments, changing domain routing, merging PR #22 or deploying.

The next priority is acceptance of the actual Ahuva experience and closure of the existing Production release gates—not adding more features or importing entire datasets. CNF remains a Canadian reference with substantial USDA-sourced content; it must not be presented as universally representative of all global food varieties.
