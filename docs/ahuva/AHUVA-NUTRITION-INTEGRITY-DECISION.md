# Ahuva Nutrition Integrity — Executive Decision

**Date:** 2026-11-29  
**Workstream:** Blocker B — Nutrition Integrity  
**Status:** Source-adapter spike validated against one pinned USDA release; Blocker B remains OPEN  
**Branch:** `spike/ahuva-nutrition-integrity`  
**Latest verified documentation commit:** `6fc87fea57043c260adca13ff71b87389c4bb4b3`

## Executive decision

**Do not integrate USDA Foundation Foods as Ahuva's sole nutrition source and do not move the spike into production.**

The October 2026 USDA Foundation Foods archive is a useful analytical reference source. Its actual 424-record sample is insufficient to substantiate broad global ingredient coverage, and several important nutrient definitions require deliberate mapping and clinical review. The corrected source adapter now maps the observed archive schema and preserves uncertainty rather than inventing values, but that is a technical validation milestone—not product readiness.

## Verified evidence

- Official October 29, 2026 / Version 16.0 archive downloaded and SHA-256 recorded.
- 424 Foundation records inspected; all 424 mapped by the corrected isolated adapter.
- 10 synthetic guardrail tests passed.
- One real-source calculation smoke test passed using baby spinach, 150 g, 2 servings. The output correctly remained partial where the source lacked target nutrients.
- Energy IDs 1008, 2047 and 2048 are preserved separately. General and specific Atwater values are never added together.
- Sugar IDs 1063 and 2000 are preserved separately; their definitions are not silently conflated.
- 142 zero-valued nutrient observations without LOQ metadata are marked unresolved/incomplete.
- 10 negative carbohydrate-by-difference observations are preserved as invalid/incomplete, not used as nutrition values.
- 291 foods have portion rows; all 394 portion rows include gram weights. This does not establish global household-measure coverage or justify generic conversions.

## Main risks

1. **Coverage:** Foundation Foods is not a global recipe ingredient catalogue. Prepared-food and regional food coverage are incomplete.
2. **Nutrient completeness:** total sugars, fibre and saturated fat are absent from many records; a missing observation cannot be presented as zero.
3. **Energy definition:** Atwater general and specific values differ and overlap. Product/clinical policy must define which to use in each context.
4. **LOQ:** USDA documents LOQ semantics, but the observed nested nutrient records in this archive did not expose an LOQ field. Zero values therefore remain unresolved.
5. **Food identity/state:** raw, dry, cooked, canned, drained and other states must not be treated as interchangeable.
6. **Portion conversion:** food-specific gram weights are useful, but generic cup/bowl/spoon/ladle conversions are not defensible.
7. **Recipe calculations:** cooking yield, moisture changes, edible portions and nutrient retention remain unimplemented and unvalidated.
8. **Licensing:** CC0 applies to USDA FoodData Central data, but each additional national, regional or commercial source requires its own reuse and redistribution review.

## Recommended next work

Keep the nutrition workstream active, but move from adapter coding to **global source coverage and rights validation**:

1. Establish a launch coverage benchmark for the ingredients and food states Ahuva must support. Do not infer this from the founder's location or from one national database.
2. Build a source register covering candidate national/regional composition tables, source release/version, licence and redistribution terms, nutrient definitions, preparation-state coverage, portion data and update cadence.
3. Identify a permitted source path for LOQ and other uncertainty metadata.
4. Obtain clinical/product approval for the initial nutrient set, energy selection policy, sugar definitions, completeness thresholds and user-facing uncertainty language.
5. Build a representative gold-standard meal test set only after the source priorities and rights are clear.
6. Reassess the data model and resolver after these decisions; do not implement household conversions or cooking yield/retention from assumptions.

## Approval gates

| Gate | Requirement | Status |
|---|---|---|
| Source integrity | Pinned archive, checksum, actual JSON schema | Passed for this release |
| Adapter integrity | Real-record mapping, missingness preservation, deterministic smoke test | Passed for this isolated spike |
| Global coverage | Demonstrated coverage for intended launch foods and states | Open |
| Licensing | Per-source storage, transformation and commercial redistribution review | Open |
| Clinical/product policy | Nutrient definitions, uncertainty, energy and sugar policy | Open |
| Calculation integrity | Household measures, yield/retention, gold-standard meal validation | Open |
| Production readiness | Approved architecture, implementation, review and release gates | Not approved |

## Explicit non-authorisations

This report does not authorise production integration, production data ingestion, database changes, migrations, external AI activation, deployment, PR creation/merge, or release. The spike remains isolated and synthetic/sourced-data validation only.

## Primary USDA references

- https://fdc.nal.usda.gov/download-datasets/
- https://fdc.nal.usda.gov/Foundation_Foods_Documentation/
- https://fdc.nal.usda.gov/data-documentation/
- https://fdc.nal.usda.gov/faq/
- https://fdc.nal.usda.gov/portal-data/external/dataDictionary
