# Ahuva — Pot Math Foundation Contract

**Status:** Implemented, tested and build-verified on the isolated feature branch (1 December 2026).  
**Scope:** Source-agnostic data contract and nutrient arithmetic only.  
**Authority:** Ahuva delivery roadmap, Batch 1 and shared foundations.  
**Not authorised by this document:** Dataset ingestion, database changes, clinical rules, user-facing nutrition Guidance, production writes, or release.

## 1. Purpose

Pot Math is the deterministic calculation layer between verified food-composition records and later user-facing meal understanding. It must produce reproducible arithmetic and preserve uncertainty. It must never identify foods, invent quantities, infer nutrient values, or decide whether a meal is clinically appropriate.

## 2. Food-composition record contract

The current validator requires:
- A stable food identifier and food name.
- An explicit preparation state: raw, cooked, processed, or prepared.
- Source ID, name, version, licence, and attribution.
- An explicit commercial-use approval status.
- Nutrient identifier, non-negative finite value, unit, reporting basis, and value type.

Nutrient values accepted by the calculation engine must be reported per 100 g edible portion. Value type is preserved as analytical, calculated, or estimated. The engine does not conceal estimated values.

The eventual source adapter must additionally preserve source food IDs, original language and description, food group/classification, regional coverage, analytical method, sample metadata, import/version history, quality flags, and mapping/transformation history. These are required for production-grade ingestion and are not yet implemented.

## 3. Calculation contract

For an explicitly identified food record and a known edible mass in grams:

`nutrient amount = (nutrient value per 100 g edible portion × edible mass in grams) / 100`

The meal result is the sum of the independently calculated ingredient-use contributions for a requested nutrient, provided every ingredient has a valid value expressed in the same canonical unit.

Ingredient uses remain independent, including when the same ingredient is used in multiple preparations. Each use requires its own known edible mass and explicit preparation state.

## 4. Hard safeguards

- No edible mass: block calculation. Do not infer mass from volume, household measures, servings, or a recipe name.
- Preparation-state mismatch: block calculation. Do not substitute raw values for cooked food or vice versa.
- Source commercial-use approval absent or false: block calculation.
- Nutrient absent for any ingredient: mark the nutrient result incomplete; do not present a meal total or treat missing data as zero.
- If some contributions exist while others are missing, any known subtotal is explicitly marked partial and is not a meal total.
- Mixed units: mark incomplete; no addition until a reviewed source adapter normalises units.
- Preserve per-ingredient source ID, source version, licence, value type, mass, and contribution.
- Do not silently reconcile conflicting sources or impute missing nutrients.

## 5. Explicit non-goals

This module does not:
- Import USDA, FAO/INFOODS, CIQUAL, EuroFIR, Open Food Facts, or any other dataset.
- Select or approve a food-composition provider.
- Perform volume-to-weight, household-measure, edible-yield, cooking-retention, or recipe transformations.
- Calculate clinical risk or issue sodium, potassium, fat, or other cardiovascular recommendations.
- Generate “Understand my meal” or “How can I make it better?” guidance.
- Persist user or food data to Supabase or any production database.

## 6. Validation coverage

The automated tests cover:
- Source and record validation.
- Reproducible arithmetic using known gram weights.
- Missing nutrient values and partial-data handling.
- Fully missing nutrient values remaining unknown.
- Mixed-unit rejection.
- Commercial-use approval gate.
- Missing, zero, negative, and invalid mass rejection.
- Preparation-state mismatch.
- Estimated-value provenance.
- Duplicate nutrient and invalid input rejection.

The validation workflow includes the food-composition, Pot Math and nutrient-unit modules in ESLint, alongside the Ahuva test suite, TypeScript check and application build. GitHub Actions run `46718612986` passed all 54 Ahuva tests, ESLint, TypeScript and the full application build. npm audit reported zero vulnerabilities after compatible dependency updates.

## 7. Remaining dependencies

1. Founder decision on the proposed limited USDA FoodData Central CC0 pilot. No ingestion occurs before that decision.
2. Written commercial rights and coverage review for additional regional/global sources.
3. Source adapters, nutrient-ID mapping, canonical unit mapping, and full provenance metadata.
4. Nutrition/clinical review of nutrient interpretation, data quality and display.
5. Integration with Short-term Cooking and a separately approved Guidance layer.
6. Representative global-food test fixtures sourced only from appropriately licensed, reviewed data.

## 8. Explicit unit normalisation

The calculation layer now normalises only when a nutrient's dimension is explicit:
- Mass units `g`, `mg`, `µg`, and `mcg` are converted to canonical `mg`.
- Energy units `kJ` and `kcal` are converted to canonical `kcal` using 1 kcal = 4.184 kJ.
- Volume units (for example mL or cups), unknown units, and unknown dimensions are rejected. No volume-to-mass conversion is attempted.
- The source value and source unit are retained alongside the normalised value and canonical unit for auditability.

This unit helper does not resolve nutrient identity or decide whether two source nutrient identifiers represent the same nutrient. Those mappings remain a reviewed adapter responsibility.
