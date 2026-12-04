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

CNF nutrient-source classifications include:
- **Analytical** — chemical analysis of representative samples.
- **Imputed** — compiler assumptions informed by scientific experts or literature.
- **Calculated** — calculated rather than directly analysed.
- **Assumed as zero** — value is zero because the compiler made an assumption.
- **Calculated from a recipe** — ingredient proportions with retention and moisture-loss factors.
- **Provisional** — sampling or analytical-method questions remain unresolved.

Missing nutrient values mean **no value is available**, not zero. The database provides average values, not the exact composition of an individual apple, packaged product or local cultivar. CNF is a Canadian reference and cannot be represented as a global food catalogue.

### Cooking-state restriction

CNF nutrient values are per 100g of the edible portion. Its guide explains that yield factors account for refuse and cooking/moisture losses, but warns that yield alone must not be applied to convert a raw food's nutrient values into a cooked-food profile because nutrient retention and moisture changes also matter.

Therefore:
- Match the food record to the ingredient's explicit raw/cooked/processed/prepared state.
- Do not infer cooked nutrient values from raw values using yield alone.
- Use a matching cooked record or a separately validated recipe/retention method.
- Do not treat assumed-zero or provisional values as verified exact contributions.

## 3. USDA FoodData Central — candidate supplementary source

**Source:** https://fdc.nal.usda.gov/  
**Licence:** USDA states FDC data are public domain and published under CC0 1.0 Universal; attribution as FoodData Central is requested.

FDC contains several distinct data types with different provenance and update patterns:
- **Foundation Foods:** analytical data and metadata on commodity/minimally processed foods; updated twice yearly.
- **FNDDS:** foods/beverages reported in What We Eat in America/NHANES; updated on a survey cycle.
- **SR Legacy:** historical data; final update was 2018.
- **Branded Foods:** commercial brand label data with different collection and update arrangements.

The API requires a data.gov key and has a published default limit of 1,000 requests/hour/IP. Bulk downloads are preferable for a versioned nutrition engine; runtime API calls should not be a dependency for calculating a user's meal.

**Initial evaluation direction:** Prioritise Foundation Foods and FNDDS for review. Use SR Legacy only with its historical status visible. Defer Branded Foods until its provenance, data freshness and intended use are separately assessed. CC0 status does not remove the need to preserve source type and data quality.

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
