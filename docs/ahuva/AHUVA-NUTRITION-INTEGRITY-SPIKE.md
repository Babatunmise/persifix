# Ahuva Nutrition Integrity Spike

**Status:** Isolated technical spike — synthetic fixtures only  
**Approved scope:** Blocker B / Nutrition Integrity  
**Branch:** `spike/ahuva-nutrition-integrity`  
**Baseline:** `docs/ahuva-nutrition-data-audit` at `b6d812d1f77cc2379acd0e4a26679e4c74694c9b`  
**Data source candidate:** USDA FoodData Central Foundation Foods  
**Pinned candidate release:** October 29, 2026 (FoodData Central Version 16.0)  
**Production status:** Not approved; no production data or runtime integration

## 1. Purpose

Test the smallest viable deterministic nutrition calculation boundary before committing to dataset ingestion or a production food-composition architecture.

This spike tests:
- Mapping a Foundation Foods-shaped record into a source-neutral record.
- Explicit source and release provenance.
- Per-100 g edible-portion nutrient observations.
- Deterministic calculations from already-known edible grams.
- Food-state matching.
- Missing nutrient handling that never silently converts missing values to zero.
- Reproducible outputs carrying dataset and calculation versions.

It does not attempt to build the complete Ahuva nutrition system.

## 2. Files added

- `src/lib/ahuva-nutrition-integrity.mjs` — pure mapping and calculation functions.
- `tests/ahuva-nutrition-integrity.test.mjs` — synthetic-only tests.
- This document — scope, limitations and review record.

No existing Ahuva route, UI, provider call, database schema, migration or production configuration was changed.

## 3. Source snapshot status

The USDA download catalogue lists the October 29, 2026 Foundation Foods release (FoodData Central Version 16.0), with JSON and CSV downloads. USDA describes Foundation Foods as analytical data for individual commodity and minimally processed food samples, updated twice yearly. USDA states FoodData Central data are public domain under CC0 1.0 and requests source attribution.

References:
- https://fdc.nal.usda.gov/download-datasets/
- https://fdc.nal.usda.gov/data-documentation/
- https://fdc.nal.usda.gov/

**Important:** This spike pins the adapter's candidate release identifier to `2026-10-29`, but it does not contain or import USDA food observations. The test records are clearly labelled synthetic and are not represented as USDA data. The source archive must be separately downloaded, checksummed, its internal metadata verified, and a small set of real records reviewed before any ingestion experiment can claim source-data validation.

The October 2026 download page reports the Foundation Foods archive at approximately 681 KB zipped / 9 MB unzipped (JSON). No API key or live runtime dependency is introduced by this spike.

## 4. Calculation boundary

The spike accepts only a positive `edibleGrams` value for each ingredient. It computes each known nutrient contribution as:

`nutrient per 100 g × edible grams ÷ 100`

Recipe totals are divided by the confirmed serving count. Values are rounded to two decimal places for this technical test only; display precision and rounding policy require product/clinical review.

The calculation does not:
- Convert cups, bowls, ladles, pieces or spoons into grams.
- Infer edible mass or density.
- Apply cooking yield, water-loss or nutrient-retention factors.
- Combine raw and cooked food records.
- Infer a missing nutrient value or convert it to zero.
- Claim laboratory precision or provide clinical risk interpretation.

If a nutrient is absent or has a missingness state, its total is returned as `incomplete` with `value: null`. A known subtotal may be returned for internal transparency, but it is not represented as the complete nutrient total. A reported numeric zero remains a valid observed value.

## 5. Initial nutrient set

The adapter maps the initial candidate set by USDA nutrient identifier:

| Nutrient | FDC ID | Unit |
|---|---:|---|
| Energy | 1008 | kcal |
| Protein | 1003 | g |
| Carbohydrate | 1005 | g |
| Total sugars | 2000 | g |
| Dietary fibre | 1079 | g |
| Total fat | 1004 | g |
| Saturated fat | 1258 | g |
| Sodium | 1093 | mg |
| Potassium | 1092 | mg |

The mapping must be checked against the exact pinned release's field descriptions and real source records before an ingestion adapter is accepted. Unsupported nutrient IDs are ignored rather than silently coerced.

## 6. Synthetic test coverage

The test file covers:
1. Foundation-shaped record mapping and pinned provenance.
2. Rejection of non-Foundation source types.
3. Deterministic meal totals and per-serving calculations.
4. Missing nutrient values remaining incomplete, not zero.
5. A reported zero remaining a valid observation.
6. Raw/cooked state mismatch rejection.
7. Household-volume input rejection.
8. Required release and serving-count validation.

Run locally with:

`node --test tests/ahuva-nutrition-integrity.test.mjs`

The test file is not yet wired into the main build script. That should happen only after the spike is reviewed and its boundary accepted.


## 7. Real-source review (metadata and catalogue coverage)

The October 29, 2026 release is confirmed by USDA's official download catalogue and update log. The official catalogue lists the Foundation Foods JSON archive as 681 KB compressed / 9 MB uncompressed and the CSV archive as 4.1 MB compressed / 35 MB uncompressed. The October 29 update log identifies the release as FoodData Central Version 16.0.

A direct archive download was attempted in this environment but could not be completed. Therefore, the archive checksum, complete record count, real JSON payload shape, and full-dataset nutrient coverage have **not** been verified. No source records have been copied into the repository.

Official USDA food-search results provide a limited, useful coverage check:
- Searching Foundation Foods for chickpeas returns two entries: dry chickpeas and canned chickpeas (sodium added, drained and rinsed). The result does not show a cooked-from-dry chickpea entry in Foundation Foods.
- The same USDA search result reports additional chickpea matches in SR Legacy and FNDDS. These are distinct dataset types and must not be silently merged with Foundation Foods.
- A Foundation Foods search for beans returns 34 results, including dry and canned entries, but this is a query result, not a complete catalogue coverage metric.

This supports a practical limitation: Foundation Foods is not, by itself, a ready-made global recipe database or a comprehensive source of cooked forms and mixed dishes. Ahuva will need a governed multi-source strategy, with each source type, preparation state, licence, nutrient derivation and uncertainty kept visible.

USDA's Foundation Foods documentation explicitly warns that newly added foods may not have all nutrients. It also describes sample-level data points and metadata such as sample count, acquisition location/date and analytical methods. A production ingestion adapter must preserve those distinctions; it must not treat a single mean value as a fully characterised, universally representative food.

**Real-source verification achieved:** release identity, published archive sizes, food-search catalogue examples, and documented source limitations.

**Real-source verification not achieved:** archive integrity/hash, record count, real-record JSON mapping, per-nutrient completeness percentages, sample-level variability review, and calculation output against imported source observations.


## 8. Automated test execution

An isolated GitHub Actions workflow was added for this spike. It runs only the synthetic test file on pushes to this spike branch; it does not install application dependencies, build the product, deploy the application or access secrets.

- Workflow run: https://github.com/Babatunmise/persifix/actions/runs/46241662283
- Run result: success
- Runner: Node.js 22.23.5
- Tests: 8 passed, 0 failed
- Runtime: approximately 73 ms
- Tested commit: `6348464dec8778a2c3c180f13ef165dfb5085215`

This verifies the current synthetic calculation and guardrail tests only. It does not validate the mapper against a downloaded USDA record or establish full application build/test health.

## 9. Findings and limits

The initial architecture is viable as a pure calculation boundary, but the source review reinforces that Foundation Foods alone does not establish adequate food coverage for Ahuva's intended global use. Foundation Foods is a US analytical sampling source, not a global food catalogue. A real-record sample must test food identity, raw/cooked distinctions, nutrient completeness, units, sample metadata and record-level provenance.

The current implementation also intentionally has no food resolver, household conversion table, regional source ranking, recipe yield/retention model, nutrient uncertainty model, database persistence or UI integration. The adapter still needs a source-archive-backed schema review before it can be accepted: it does not yet retain Foundation Foods sample-level variability, acquisition metadata, analytical method/derivation metadata or food-portion records.

## 10. Acceptance decision still required

This spike is a technical proposal, not production approval. Before expanding it, review:

- Whether the source-neutral record boundary is acceptable.
- Whether the initial nutrient set is appropriate for Ahuva's first release.
- Whether the real-record sample and source metadata are adequate.
- Which regional food datasets should be prioritised and under what reuse terms.
- What uncertainty language and completeness thresholds should appear to users.

## 11. Explicit non-actions

- No USDA archive imported or redistributed.
- No real user data used.
- No production code path calls this module.
- No database schema or migration changed.
- No external AI provider enabled.
- No PR opened, merged or deployed.
- No production readiness claim made.

**Current conclusion:** The deterministic calculation boundary is prototyped against synthetic fixtures and a limited official catalogue review has confirmed important coverage gaps. Blocker B remains open pending archive acquisition and checksum, real-record schema validation, measured nutrient-coverage analysis, clinical/product acceptance and a separate decision on implementation scope.


## 12. USDA field-semantics finding: limits of quantification

The official USDA Foundation Foods documentation explains that values below a laboratory's limit of quantification (LOQ) may be represented as a numeric nutrient amount of zero with a separate LOQ field. Therefore, a numeric zero is not always equivalent to a confirmed absence or a true measured zero.

This is a critical distinction for deterministic calculations. Any accepted source adapter must preserve the amount and LOQ fields independently and represent an LOQ-qualified zero as a censored/below-quantification observation, not as an ordinary numeric zero. The calculation engine must not silently treat it as a precise zero. The product/clinical layer must decide how to communicate or aggregate such observations; this spike does not prescribe a clinical interpretation.

The official USDA download field dictionary also documents food_nutrient fields including data_points, derivation_id, standard_error, min, max, median, and min_year_acquired; food_portion includes amount, measure_unit_id, portion_description, modifier, gram_weight, data_points, and min_year_acquired. Foundation source/acquisition relationships and subsample tables are separate entities. The JSON adapter must be verified against the actual archive and its precise object nesting rather than assuming that all sample-level observations are embedded in one foodNutrients item.

References:
- https://fdc.nal.usda.gov/Foundation_Foods_Documentation/
- https://fdc.nal.usda.gov/portal-data/external/dataDictionary

## 13. Real archive audit automation

Added:
- scripts/audit-fdc-foundation.mjs — produces a reproducible record-level coverage and missingness report from the downloaded Foundation Foods JSON.
- .github/workflows/ahuva-fdc-foundation-audit.yml — downloads the pinned October 29, 2026 USDA archive in GitHub Actions, records its SHA-256 checksum, inspects the JSON and uploads a short-lived report artifact.

The audit now counts nutrient records with numeric values, missing records, repeated observations, LOQ-annotated values, zero values with and without LOQ, data-point counts, standard errors, min/max/median availability, derivation codes, units and gram-weighted household portions. It includes representative food records for manual review.

**Execution status:** The workflow definition and audit script are committed, but a successful real-archive run and its artifact have not yet been independently verified. The local environment also cannot resolve the USDA download host. Therefore, no checksum, real record count or quantitative nutrient-coverage result is claimed.

The report is deliberately exploratory: description-derived food-state labels are not a validated classifier, record-level presence is not proof of clinical suitability, and food-portion availability does not automatically validate household conversions. The source archive and actual JSON schema must be inspected before changing the production adapter.


## 14. Actual October 2026 archive audit — verified results

The official October 29, 2026 Foundation Foods JSON archive was successfully downloaded and inspected by GitHub Actions. The archive was not committed to the repository; only the compact audit report and checksum were retained as a short-lived workflow artifact.

- Workflow run: https://github.com/Babatunmise/persifix/actions/runs/46243257857
- Result: success
- Commit audited: `ff472e0593efdaaf82b86cb77f97493bd6430ddb`
- Foundation food records: 424
- Data type in all 424 records: Foundation
- Archive SHA-256: `dd414cc9f1a132626bad354ef6655972c78b44aff14f16114dc899708663c579`
- Artifact: `ahuva-usda-foundation-audit` (expires 14 days after upload)

### Record-level nutrient presence

Percentages are the share of the 424 Foundation food records with at least one numeric observation for the specified nutrient ID. They are not measures of food-market coverage, clinical quality, or confidence.

| Nutrient / exact USDA definition | FDC ID | Records | Coverage |
|---|---:|---:|---:|
| Energy (legacy) | 1008 | 95 | 22.41% |
| Energy (Atwater General Factors) | 2047 | 279 | 65.80% |
| Energy (Atwater Specific Factors) | 2048 | 200 | 47.17% |
| Protein | 1003 | 407 | 95.99% |
| Carbohydrate by difference | 1005 | 374 | 88.21% |
| Sugars, Total | 1063 | 161 | 37.97% |
| Total Sugars (NLEA) | 2000 | 5 | 1.18% |
| Dietary fibre | 1079 | 234 | 55.19% |
| Total fat | 1004 | 393 | 92.69% |
| Saturated fat | 1258 | 174 | 41.04% |
| Sodium | 1093 | 378 | 89.15% |
| Potassium | 1092 | 396 | 93.40% |

The Atwater general and specific energy sets overlap: 200 records have both; 279 have at least one of the two; 145 have neither. Do not add general and specific energy values together. The product/clinical source-selection policy must choose the appropriate energy value or preserve both with a documented selection rule.

The initial prototype maps Foundation energy using ID 1008. USDA's documentation says ID 1008 ceased to be displayed for Foundation Foods after October 2020; Foundation uses ID 2047 for Atwater general factors and ID 2048 for Atwater specific factors. Therefore the current prototype's energy mapping is not acceptable for this 2026 Foundation release and must not be treated as ingestion-ready.

The audit also shows that ID 2000 (Total Sugars, NLEA) is not interchangeable with ID 1063 (Sugars, Total). The current prototype maps ID 2000 only; it would miss the ID 1063 observations. A clinically reviewed definition and mapping policy is required before implementation.

### Portions and metadata

- 291 of 424 foods (68.63%) have at least one food-portion row.
- All 394 portion rows include a positive gram weight (100% of rows).
- Food-portion weights are food/measure-specific; this does not justify generic cup, bowl, spoon or ladle conversions.
- The downloaded JSON exposes `dataPoints`, `min`, `max`, `median`, and derivation metadata on nutrient observations. It does not expose a `standardError` or `loq` key in the observed `foodNutrients` objects.
- USDA documentation describes LOQ as a separate field and warns that unavailable LOQ values may be reported as zero. The downloaded archive schema observed here does not provide that field on the nested nutrient observations. This is an unresolved source-ingestion limitation: do not infer that zero means a true absence, and do not claim LOQ semantics have been preserved by this archive adapter.

### Decision impact

This audit is enough to reject a Foundation-only, one-record-per-food assumption for Ahuva's global meal calculations. It also identifies two concrete mapping defects in the initial prototype (energy ID and sugar ID semantics). The current calculation boundary remains synthetic-only and must be corrected and revalidated before any source-backed technical spike can be accepted.

Foundation Foods remains a useful analytical reference source, not a complete global ingredient catalogue. Regional coverage, prepared-food coverage, clinical acceptance, licensing interpretation, source ranking, LOQ handling, and food identity/state resolution remain open. No production integration is authorised by these findings.


## 15. Source-backed mapper correction and validation

The source-backed validation exposed two mapping defects in the first prototype. The mapper was corrected in the isolated spike to:

- Keep legacy Energy (1008), Atwater general energy (2047), and Atwater specific energy (2048) as separate observations. It never adds these values together.
- Keep Sugars, Total (1063) and Total Sugars (NLEA, 2000) as separate definitions.
- Preserve the USDA nutrient ID/number/name, unit, derivation code/description, data-point count, minimum, maximum, median and LOQ field if supplied.
- Treat a source-reported zero without LOQ metadata as unresolved/incomplete, preserving the raw zero but not calculating it as a confirmed zero.
- Treat a zero with a positive LOQ as below-quantification/incomplete.
- Preserve negative or otherwise invalid source values as incomplete with the original raw value, rather than silently coercing them or rejecting the entire food record.

**Real-source validation:**
- Workflow run: https://github.com/Babatunmise/persifix/actions/runs/46243483042
- Result: success
- Source records inspected: 424
- Records mapped: 424
- Mapping failures: 0
- Synthetic guardrail tests: 10 passed, 0 failed
- Mapped observation counts match the coverage audit for each nutrient ID.
- Source-reported zero observations without LOQ: 142 preserved as unresolved/incomplete.
- LOQ-qualified observations: 0 in the downloaded nested nutrient records.
- Invalid source values: 10 preserved as incomplete. All 10 are negative carbohydrate-by-difference observations in meat/fish records (for example raw chicken, lamb, pork and frozen fish); the raw values remain visible in the validation report and are not used in calculations.

The final audit artifact also includes up to 20 examples of unresolved zeros and invalid source values. The archive's observed nested nutrient schema still has no `loq` field, so the adapter can preserve LOQ only if a future approved source endpoint supplies it. Until then, zero semantics remain unresolved and the calculation engine must not treat those values as confirmed zero.

**Current technical conclusion:** the isolated mapper now handles the actual 2026 Foundation Foods record shape and its observed nutrient definitions without rejecting the 424-record source sample. This is a source-adapter validation milestone only. It does not validate global food coverage, household measures, cooked/raw equivalence, recipe yield or retention, clinical nutrient targets, or the adequacy of the dataset for Ahuva's first release.


## 16. Real-record calculation smoke test

The adapter validation workflow now also maps the real Foundation Foods record `Spinach, baby` (FDC ID `1999632`) and passes its mapped record through the deterministic calculation function using a test quantity of 150 g and 2 servings.

- Workflow run: https://github.com/Babatunmise/persifix/actions/runs/46243550548
- Result: success
- Synthetic unit tests: 10 passed, 0 failed
- All 424 real source records mapped without a mapping failure.
- The 150 g / 2-serving calculation matched the mapped source observations for Atwater general energy, Atwater specific energy, protein, sodium and potassium.
- The result correctly remained `partial` because the source record lacks some target nutrients; missing values were not converted to zero.

This is a narrow calculation smoke test, not a validated recipe, meal, household conversion, clinical estimate or user-facing nutrition result. It demonstrates that the corrected mapper and deterministic arithmetic agree for one real source record while retaining incomplete nutrient status.
