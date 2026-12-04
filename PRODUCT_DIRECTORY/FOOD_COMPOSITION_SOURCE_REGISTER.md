# Sanctos Food Composition Source Register

**Owner:** Argus oversight / Hephaestus implementation  
**Last reviewed:** 4 December 2026  
**Status:** Source candidates assessed; no dataset ingested or deployed  
**Purpose:** Establish lawful, traceable, globally extensible food-composition data for Ahuva. This register does not authorise database writes, production ingestion or nutrition claims.

---

## 1. Current source decision

Use a **versioned, multi-source food-composition registry**, not one database presented as globally complete.

The initial source candidates are:

1. **Canadian Nutrient File (CNF) 2026** — commercially reusable regional source for foods commonly consumed in Canada.
2. **USDA FoodData Central (FDC)** — public-domain source with distinct data types; evaluate Foundation Foods and FNDDS first, with SR Legacy as a supplementary historical source.
3. **FAO/INFOODS national and regional tables** — source-discovery catalogue only. Each table must be assessed individually for quality, coverage, update status and licence before use.

No source is globally exhaustive. Food identity, regional naming, preparation state, nutrient coverage and data quality must remain visible.

## 2. CNF 2026 — licence verified, coverage still to profile

**Source:** Health Canada, Canadian Nutrient File 2026  
**Official data record:** https://open.canada.ca/data/en/dataset/1b6139bd-ed7e-4043-bc28-ff00e10f3109  
**Dataset version:** 2026 (record modified 4 October 2026)  
**Coverage:** Canada; foods commonly consumed in Canada  
**Size:** 5,993 foods; up to 173 nutrients  
**Languages:** English and French, including alternate descriptions  
**Format:** Nine related CSV tables plus documentation  
**Licence:** Open Government Licence — Canada, with CNF-specific copyright guidance

### Reuse conditions

Health Canada's 2026 CNF copyright guidance permits commercial and non-commercial use without further permission. It requires due diligence, source attribution as “Canadian Nutrient File, Health Canada, 2026”, prohibits modifying the published nutrient values, and states the data are provided as-is and are not medical advice. The source must not be presented as an official Health Canada product or endorsement.

**Permitted product use:** Preserve the source value exactly and calculate a quantity for a user-entered edible mass or serving using the documented per-100g basis. Store derived meal/portion calculations separately from the original source record. Do not overwrite, round back into, or silently replace the source nutrient value.

### Data structure and quality fields

The 2026 files expose:
- Food code and English/French food descriptions.
- Alternate descriptions in English and French.
- Food source and food-group codes.
- Nutrient code, unit, INFOODS tagname and decimal display information.
- Nutrient amount per 100g edible portion.
- Standard error, number of observations, nutrient-source code and nutrient last-updated date.
- Food-specific measure weights, refuse and yield information.

The CNF 2026 nutrient-source lookup contains **21 distinct detailed descriptions**. Ahuva maps them into canonical provenance classes while retaining the exact original description and source code:

- **Analytical:** Canadian government-lab analysis; documented non-government Canadian product analysis.
- **Imputed:** imputed from a similar USDA food; imputed from other data.
- **Calculated:** calculated from USDA data, other data, analytical Canadian data, or a calculated field.
- **Assumed zero:** the source explicitly states that zero is an assumption.
- **Calculated from recipe:** calculated using a recipe.
- **Provisional:** source sampling or analytical-method questions remain unresolved.
- **External reference:** no change from USDA; Danish, Finnish/Fineli or other international database.
- **Label declared:** value from a product label declaration.
- **Industry unverified:** Canadian industry-supplied value with incomplete documentation.
- **Survey legacy:** Nutrition Canada Survey legacy value or literature calculation intended for surveys only.
- **Regulatory adjusted:** value changed to meet Canadian regulations.
- **Literature derived:** value derived from scientific literature.

The detailed source descriptions are not interchangeable. The original description, code, observations, standard error and last-updated date must be preserved. Current Pot Math blocks exact totals for assumed-zero, provisional, industry-undocumented and survey-only values. External-reference values are labelled `external_reference`; label-declared, literature-derived and regulatory-adjusted values are labelled `derived_or_estimated`.

Missing nutrient values mean **no value is available**, not zero. The database provides average values, not the exact composition of an individual apple, packaged product or local cultivar. CNF is a Canadian reference and cannot be represented as a global food catalogue.

### Cooking-state restriction

CNF nutrient values are per 100g of the edible portion. Its guide explains that yield factors account for refuse and cooking/moisture losses, but warns that yield alone must not be applied to convert a raw food's nutrient values into a cooked-food profile because nutrient retention and moisture changes also matter.

Therefore:
- Match the food record to the ingredient's explicit raw/cooked/processed/prepared state.
- Do not infer cooked nutrient values from raw values using yield alone.
- Use a matching cooked record or a separately validated recipe/retention method.
- Do not treat assumed-zero or provisional values as verified exact contributions.



## 2A. Initial CNF 2026 profile — 4 December 2026

The official bulk archive was downloaded and profiled read-only through GitHub Actions run #6. Full results and methodology are recorded at `PRODUCT_DIRECTORY/CNF_2026_COVERAGE_PROFILE_2026-12-04.md`.

- 5,993 foods; 173 nutrient definitions; 565,409 nutrient amount rows; 29,868 measure-weight rows; 23 food groups; 16 food-source descriptions.
- All nine CSV tables were detected and profiled, including Measure Type and Measure Name.
- 21 nutrient-source descriptions mapped; zero unknown source rows.
- 4,798 food records contain a USDA NDB code (4,622 distinct codes); 3,505 of the 3,529 USDA-no-change food records have an NDB code, enabling a potential SR Legacy lineage match.
- Nutrient record update dates range from 1997-05-01 to 2026-02-11.
- “No change from USDA” accounts for 313,311 nutrient rows (55.43%); assumed-zero values account for 65,887 rows (11.65%).
- Coverage with any non-empty value: sodium 99.28%, potassium 97.36%, total fat 100%, saturated fat 96.23%, dietary fibre 96.35%, energy 100%, protein 100%.
- Coverage excluding assumed-zero, provisional, industry-undocumented and survey-only source classes: sodium 97.26%, potassium 95.46%, total fat 97.68%, saturated fat 91.57%, dietary fibre 70.23%, energy 98.83%, protein 97.83%.

The nonblocked-source measure still includes external references, label declarations, literature-derived and regulatory-adjusted values. It is a screening measure, not clinical acceptance. Dietary fibre is a material gap; CNF 2026 cannot be the sole nutrition source. The large “No change from USDA” share requires underlying USDA source/version lineage review; the NDB codes provide a practical matching route.

**Profile provenance:** archive SHA-256 `f5faad8977ee6bbdd9d69c8649077cacd87d8658ad200509a4047db1e29edcdd`. The archive was not committed or imported. No database migration or production data write occurred.

## 3. USDA FoodData Central — candidate supplementary source

**Source:** https://fdc.nal.usda.gov/  
**Licence:** USDA states FDC data are public domain and published under CC0 1.0 Universal; attribution as FoodData Central is requested.

FDC contains several distinct data types with different provenance and update patterns:
- **Foundation Foods:** analytical data and metadata on commodity/minimally processed foods; updated twice yearly.
- **FNDDS:** foods/beverages reported in What We Eat in America/NHANES; updated on a survey cycle.
- **SR Legacy:** historical data; final update was 2018.
- **Branded Foods:** commercial brand label data with different collection and update arrangements.

The API requires a data.gov key and has a published default limit of 1,000 requests/hour/IP. Bulk downloads are preferable for a versioned nutrition engine; runtime API calls should not be a dependency for calculating a user's meal.

**Foundation Foods profile:** The April 2026 archive contains 87,990 mixed records but only 469 core `foundation_food` records. Coverage within those 469 core records: sodium 85.93%, potassium 93.60%, total fat 88.06%, saturated fat 32.41%, dietary fibre 51.39%, energy 28.78%, protein 90.62%. Sample and sub-sample records are analytical evidence, not separate user-facing foods. Foundation Foods is a useful supplementary analytical source, not a broad primary catalogue. Full profile: `PRODUCT_DIRECTORY/FDC_FOUNDATION_FOODS_2026_PROFILE_2026-12-04.md`.

**Initial evaluation direction:** Use Foundation Foods as a supplementary analytical source for matched foods. Use SR Legacy as a historical lineage reference and possible supplement only with its 2018 final-release status visible. FNDDS may be assessed for prepared/survey foods if needed. Defer Branded Foods until its provenance, data freshness and intended use are separately assessed. CC0 status does not remove the need to preserve source type and data quality.

**CNF lineage profile:** A read-only comparison matched 4,448 distinct normalized CNF NDB codes to SR Legacy, covering 4,615 CNF food records. Potential missing/blocked CNF nutrient matches include 1,067 dietary-fibre values and 137 saturated-fat values. These are candidates only; they require food identity, form, preparation-state and provenance validation before any use. Full results: `PRODUCT_DIRECTORY/CNF_USDA_SR_LEGACY_LINEAGE_PROFILE_2026-12-04.md`.

## 4. FAO/INFOODS — regional source discovery

**Directory:** https://www.fao.org/food-composition/tables-and-databases/2/en

FAO/INFOODS maintains a catalogue of published national, regional and international food-composition tables. Inclusion in the directory is not an endorsement or recommendation. FAO encourages users to assess candidate tables using its food-composition evaluation framework.

The directory is **not a blanket licence** for all listed datasets. Every regional table must have its own:
- Licence and commercial reuse decision.
- Country/region and food coverage.
- Nutrient coverage and missing-value semantics.
- Analytical, imputed, calculated and provisional provenance.
- Preparation-state, edible-portion and unit definitions.
- Publication/update date and quality review.

This is how Sanctos can expand global coverage without treating one country's database as universal.

## 5. Canonical data contract requirements

Every ingested source record must preserve:
- Source ID, publisher, dataset version, licence, attribution and commercial-use approval.
- Source food ID, original food name, language, region, source food group and source food-origin metadata where available.
- Canonical food identity, alternate descriptions and explicit preparation state.
- Nutrient ID, exact source value, unit, per-100g-edible basis, source type/code/description, observations, standard error and source update date.
- Import timestamp, source file checksum and transformation/mapping version.

The current Ahuva contract and Pot Math foundations now:
- Preserve CNF source classifications and quality metadata.
- Map all six published CNF nutrient-source types without guessing unknown types.
- Keep missing nutrients distinct from zero.
- Refuse exact totals when a contribution is provisional or assumed-zero.
- Preserve imputed/calculated provenance in derived totals.
- Require explicit food preparation-state matching and edible gram quantities.
- Avoid volume-to-mass guesses.

These are code foundations, not proof that CNF data have been imported or coverage has been verified.

## 6. Required coverage and quality profile before ingestion acceptance

Profile each candidate source by:
1. Total food records and distinct food groups.
2. Food coverage for common ingredients and culturally important regional staples.
3. Completeness for sodium, potassium, saturated fat, total fat, dietary fibre, energy and protein.
4. Completeness by preparation state (raw, cooked, processed, prepared).
5. Nutrient-source distribution: analytical, imputed, calculated, assumed-zero, calculated-from-recipe and provisional.
6. Unit consistency, edible-portion basis, measure-weight quality and source update recency.
7. Alias coverage, multilingual names, alternate descriptions and ambiguous food identity rates.
8. Licence, attribution, source update and data deletion/supersession requirements.

Do not reuse historical CNF 2015 coverage percentages as evidence for CNF 2026. Recalculate all coverage from the actual 2026 files.

## 7. Next work

1. Obtain and checksum the official CNF 2026 bulk CSV snapshot.
2. Profile the required nutrient coverage and source-quality distribution; record actual results.
3. Build a deterministic, tested importer that joins the nine relational files by published keys and preserves original source values.
4. Compare FDC Foundation/FNDDS and selected regional INFOODS candidates against the same coverage and quality matrix.
5. Present the source manifest, coverage evidence and ingestion plan for approval before any database migration or production ingestion.

**Current status:** CNF 2026 commercial reuse conditions are verified. CNF 2026 nutrient coverage, regional fit and ingestion have not yet been verified. No data import, migration or production change has occurred.
