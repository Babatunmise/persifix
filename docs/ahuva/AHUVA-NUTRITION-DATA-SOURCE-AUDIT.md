# Ahuva Nutrition Data Source & Coverage Audit

**Status:** Research audit — recommendation only  
**Date:** 2026-11-29  
**Scope:** Blocker B / Nutrition Integrity  
**Repository baseline:** `Babatunmise/persifix` commit `1e7aca003caaf08e12ae472fb81ec2adf6aa711b`  
**Branch:** `docs/ahuva-nutrition-data-audit`

## 1. Executive finding

Ahuva does not yet have a reviewed, versioned food-composition dataset integrated into a deterministic meal-level nutrition engine. The existing `calculateKnownAddedSodium` helper estimates only explicitly measured table salt and packaged-label sodium. The ingredient-variant guides are qualitative guidance, not nutrient records. Household pot-share arithmetic divides a measured pot quantity among people; it does not convert ingredients into nutrient totals.

**Recommendation:** Build a source-neutral, versioned food-composition layer. Use USDA FoodData Central (FDC) Foundation Foods as an initial open-data reference source and cross-check, not as a universal global food catalogue. Add regionally representative national datasets only after source-by-source quality and commercial-use review. Use branded-product label data as a separate, explicitly labelled product-data class. Do not merge datasets into one undifferentiated truth set.

No source is approved for production ingestion by this audit. Licensing and data-quality approval are required per dataset and release.

## 2. Existing implementation: verified state

Reviewed files at the repository baseline:

- `src/lib/ahuva-serving-intelligence.mjs`
  - `calculateKnownAddedSodium` accepts measured teaspoons of fine table salt and packaged-label sodium per serving multiplied by servings used.
  - Its salt estimate uses an approximation of 2,300 mg sodium per level teaspoon; the code itself notes that it is not a complete meal-sodium or clinical assessment.
  - With no measured sodium source, it returns `insufficient_data` and null totals rather than zero.
  - `calculateHouseholdPotShares` divides user-measured ladles, bowls or cups equally across people. It does not infer mass, density or nutrient composition.
- `src/lib/ahuva-ingredient-variants.ts`
  - Contains qualitative ingredient guidance and references for selected ingredient families.
  - It does not provide structured nutrient values or food-composition provenance.

**Conclusion:** Existing helpers are useful bounded components, but they do not satisfy meal-level nutrient calculation acceptance criteria.

## 3. Candidate data-source assessment

| Source | Coverage and strengths | Licence / commercial-use position | Audit recommendation |
|---|---|---|---|
| USDA FoodData Central — Foundation Foods | Analytically derived commodity and minimally processed food samples; sample-level metadata and variability. Updated twice yearly. Strong transparent starting point, but US food supply and sampling are not globally representative. | USDA states FDC data are public domain / CC0 1.0. Attribution is requested. API requires a data.gov key; default limit stated as 1,000 requests/hour/IP. Bulk CSV and JSON downloads are available. | **Candidate baseline.** Prefer Foundation records where appropriate; retain source type and sample metadata. Do not present it as a global coverage solution. |
| USDA FNDDS | Foods and beverages reported in the US What We Eat in America / NHANES survey; includes food descriptions and portion weights; updated on a two-year survey cycle. | Part of FDC's public-domain data offering; verify release-specific documentation when ingesting. | **Secondary prepared-food and portion reference**, not a universal recipe source. |
| USDA SR Legacy | Broad historical reference data; last final release April 2018 and no longer updated. | FDC public-domain / CC0. | **Fallback only** where no better current record exists; visibly retain its older release provenance. |
| USDA Branded Foods | Manufacturer/label-derived branded product records; monthly updates; potentially useful for packaged foods. | FDC describes data as label data collected through a public-private partnership; confirm exact record-level terms and provenance before redistribution. | **Separate branded-label class.** Do not use as the default source for generic raw ingredients. |
| FAO/INFOODS directory and regional/national tables | A discovery catalogue spanning national, regional and international food-composition tables. Examples surfaced include Brazil TACO, Bangladesh, Tanzania, Zambia, Nigeria, Vietnam, China, Australia and others. | The directory is not itself a blanket licence. Many datasets are held by their national publishers or are not held by INFOODS; rights must be checked with each publisher. Inclusion is not FAO endorsement. | **Primary discovery and regional coverage route.** Evaluate each table individually; do not assume reuse rights. |
| UK CoFID 2021 | Consolidated nutrient composition data for the UK food supply, with user guide and separate older-food file. The government page states last update 19 March 2021 and notes some older foods were not reviewed in later updates. | The publication page was verified, but a dataset-specific licence was not conclusively established in this audit. Do not assume a general government open licence applies to every underlying record. | **Regional candidate**, subject to licence confirmation and age/coverage review. |
| Australian Food Composition Database / AUSNUT | Australian foods; AUSNUT supports Australian Health Survey intake estimates. Regional relevance and potentially useful food/portion structures. | FSANZ publishes a CC BY-SA 3.0 Australia-based licence with attribution and share-alike obligations, plus additional terms. This may affect distribution of adapted/derived database content. | **Conditional regional candidate.** Legal review required before integration into a proprietary commercial data layer. |
| New Zealand FOODfiles | FOODfiles has extensive component coverage and a regional food catalogue. | Terms grant worldwide, non-exclusive, non-transferable, royalty-free use but require data to remain unmodified, source acknowledgement and downstream users to be subject to terms. The terms also reserve rights and disclaim accuracy. | **Do not transform or merge into the canonical database** without written clarification/permission. Potentially use as a separately presented, unaltered source only if legal review approves. |
| EuroFIR FoodEXplorer | Access to 40 national food-composition databases through membership; useful for European and cross-country discovery/comparison. | Access is membership / pay-per-view based; the right to access does not by itself establish redistribution or commercial embedding rights for each underlying database. | **Research/access route, not assumed ingestion source.** Obtain quotes and record-level reuse terms before considering. |
| Open Food Facts | Global crowdsourced packaged-product labels, ingredients and barcodes; useful for identifying commercial products. | Database under ODbL 1.0; individual contents under DbCL; images typically CC BY-SA 3.0. Attribution and share-alike obligations apply to database reuse/derivatives. | **Optional separate product lookup layer.** Do not mix into the generic ingredient reference table or import without a deliberate ODbL compliance decision. Label data may be incomplete or user-contributed. |

### Important source-quality distinction

A data source being downloadable or searchable does not make it suitable for unrestricted commercial redistribution. Access, API use, storage, transformation, redistribution and derivative-database rights are separate questions. Record and approve each one independently.

## 4. Recommended source strategy

### Phase 1 — lawful, bounded baseline

1. Start with a controlled FDC Foundation Foods snapshot as the initial candidate for generic ingredient records.
2. Use FNDDS only where its prepared-food descriptions or portion weights are relevant and their US survey context is made explicit.
3. Keep SR Legacy records lower in source priority and expose their release date.
4. Treat branded foods as label-derived records, not analytically equivalent to generic food-composition records.
5. Do not ingest Open Food Facts, FOODfiles, AUSNUT or national datasets until their licence implications and intended distribution model are approved.

### Phase 2 — regional coverage expansion

Use the FAO/INFOODS directory to build a country/region coverage register. Prioritise datasets based on real food coverage, not a country-count target. Candidate examples for evaluation include Brazil TACO, Bangladesh Food Composition Table, Tanzania Food Composition Tables, Zambia Food Composition Tables, Nigerian Food Composition Table, Vietnamese Food Composition Tables and China's Food Composition Table. These are candidates for evaluation only; no assumption is made about their licensing, completeness or currentness.

For every candidate, record:

- Publisher, edition, publication date and update history.
- Foods and food forms represented, including local names and synonyms.
- Analytical versus calculated/imputed values.
- Nutrient/component coverage and units.
- Sampling frame, geographic and seasonal representation.
- Preparation states, edible portion definitions and cooking yield/retention support.
- Commercial-use, modification, storage, redistribution and derivative-work rights.
- Known gaps, caveats and confidence classification.

### Phase 3 — packaged foods

Use manufacturer labels or an approved product database as a separate source class. Store the label's serving basis, country/market, product identity, capture date and source. Never infer that a product sold in one market has the same formulation in another.

## 5. Required canonical data model

The canonical model must preserve source truth and avoid destructive normalisation.

### Food record

- Stable internal food ID.
- Original source ID and source record type.
- Canonical name, original name, language and searchable synonyms.
- Food group/category and food-state descriptors.
- Species/cultivar/variety where known.
- Raw/cooked/dried/canned/frozen/fermented and preparation state.
- Edible portion definition.
- Country/region applicability and provenance.
- Source dataset, release/version, record URL/reference and retrieval date.
- Analytical, calculated, imputed, label-derived or borrowed value classification.
- Quality/coverage flags and review status.

### Nutrient observation

- Food ID and nutrient/component ID.
- Numeric value with explicit unit and basis (normally per 100 g edible portion).
- Detection/quantification status where available.
- Original source value and unit, plus normalised value.
- Analytical method, sample count/range and uncertainty metadata where supplied.
- Missingness state: not reported, not analysed, below detection, not applicable, or unknown.
- Source and release provenance at observation level.

### Portion and conversion

- Food-specific household measure (e.g. cup, spoon, piece, ladle) only where a source-backed or validated conversion exists.
- Gram weight, edible portion and preparation state.
- Conversion source, method, applicability and confidence.
- User-entered measured mass kept distinct from generic household estimates.

A generic “one cup = X grams” conversion must never be applied across foods. Household volume depends on food density, cut size, packing and preparation state.

### Recipe / meal calculation

- Ingredient identity, quantity, unit and preparation state.
- Ingredient-level nutrient observations and source references.
- Yield and nutrient-retention factors only where validated and applicable.
- Added salt, stock, sauces, seasonings and packaged products represented as separate ingredients.
- Recipe total, serving count and per-serving result.
- Calculation-engine version, dataset snapshot/version and calculation timestamp.
- Explicit estimate/uncertainty state and unresolved ingredients.

## 6. Deterministic calculation requirements

1. Convert an ingredient quantity to edible mass only through a validated, food-specific conversion or a user-entered measured mass.
2. Select nutrient observations using explicit, documented source-priority rules. Never silently combine incompatible food states or units.
3. Calculate nutrient contribution as: nutrient per 100 g × edible grams / 100, with unit conversion handled explicitly.
4. Apply yield/retention factors only when the factor matches the food, nutrient, cooking method and source context. Otherwise show the limitation rather than invent a correction.
5. Sum ingredient contributions only when the required inputs are sufficiently known.
6. Divide recipe totals by the confirmed serving count; distinguish equal mathematical portions from the amount a person actually eats.
7. Keep naturally occurring sodium, added salt and label-derived sodium traceable as separate components where data permits.
8. Missing nutrient data must remain missing. Do not replace null with zero, borrow a value without recording the source, or use an AI-generated nutrient value.
9. Show the user the basis, assumptions and limitations. The UI must not imply laboratory precision.
10. Store the exact data release and engine version used so a prior calculation can be reproduced.

## 7. Nutrient coverage required for initial release

Minimum practical set for a heart-health cooking companion:

- Energy (kcal and/or kJ).
- Protein.
- Total carbohydrate.
- Total sugars.
- Dietary fibre.
- Total fat.
- Saturated fat.
- Sodium.
- Potassium.

Useful secondary set where source quality supports it:

- Monounsaturated and polyunsaturated fat.
- Cholesterol.
- Calcium, magnesium and phosphorus.
- Iron, zinc and selected vitamins.

Do not imply that a food has zero potassium, fibre or sodium merely because a dataset omitted that component. Display “not available” or an equivalent clear state. Nutrient reference values and clinical targets are a separate clinical-governance decision and are not part of this data audit.

## 8. Quality and validation framework

Score every candidate dataset and every ingested record using evidence, not brand reputation alone:

- Sampling plan and geographic/seasonal representation.
- Number of independent samples.
- Sample handling and edible-portion definition.
- Analytical method and laboratory quality control.
- Whether values are measured, calculated, imputed or borrowed.
- Nutrient coverage, missingness and units.
- Food identity, synonyms and preparation-state specificity.
- Publication date and update history.
- Source traceability and reproducibility.

For the calculation engine, create a gold-standard test set covering:
- Raw and cooked forms of the same ingredient.
- High-moisture and dry foods.
- Oils, salt, sauces and concentrated seasonings.
- Mixed dishes with ingredient-level data.
- Household measures with validated food-specific weights.
- Recipe yield and serving-count changes.
- Missing nutrients and unavailable conversions.
- Packaged foods with label-based values.

Each expected result must be independently calculated/reviewed and carry a tolerance justified by input precision and source variability. Tests must assert that missing values stay missing and that no unsupported estimate is emitted.

## 9. Risks and constraints

| Risk | Consequence | Required control |
|---|---|---|
| US-centric baseline treated as global | Misrepresentation of local foods and recipes | Regional coverage register; source-specific applicability |
| Share-alike or restrictive terms | Unintended obligations on proprietary datasets or service | Legal review before ingestion; isolate source layers |
| Stale or unreviewed records | Inaccurate nutrient estimates | Version pinning, update cadence and age flags |
| Mixed raw/cooked records | Material calculation errors | Explicit food-state matching |
| Household-volume guessing | False precision | Food-specific validated conversions or measured grams |
| Missing values treated as zero | Understated nutrient totals | Typed missingness; fail closed |
| Unvalidated cooking factors | Incorrect meal totals | Use only matched, sourced yield/retention data |
| Crowdsourced label errors | Incorrect packaged-food values | Source class, label date, plausibility checks and user-visible caveat |
| Runtime dependency on external APIs | Latency, rate limits and availability failures | Prefer approved versioned snapshots for deterministic calculations |

## 10. Proposed implementation architecture (not authorised by this audit)

- **Ingestion adapters:** one adapter per approved source, retaining raw source payloads and source identifiers.
- **Immutable source snapshots:** versioned import artifacts with checksums and licence metadata.
- **Canonical food/nutrient layer:** normalised records without erasing original values or provenance.
- **Resolver:** deterministic matching by food identity, state, region and source-priority rules; ambiguous matches require clarification.
- **Conversion service:** food-specific mass/edible-portion conversions with source and confidence.
- **Calculation engine:** pure deterministic functions, independent of LLM output.
- **Result/provenance record:** reproducible totals, per-ingredient contributions, source versions and missingness.
- **Clinical guard and presentation:** explain uncertainty; never convert nutrition estimates into diagnosis or personalised clinical targets without separate governance.

No live API call should be required to recalculate a saved meal. A versioned, reviewed data snapshot is preferable for predictable operation and reproducibility.

## 11. Cost and operational implications

- FDC offers bulk CSV/JSON downloads and a public API with a stated default rate limit. A curated snapshot is likely simpler and more predictable than per-ingredient live lookups.
- Regional sources may require membership, paid access, written permission or restrictive downstream terms. EuroFIR membership and dataset-by-dataset permissions must be priced before adoption.
- ODbL and CC BY-SA datasets may introduce attribution and share-alike obligations; they should not be mixed casually into proprietary core data.
- Data curation, food matching, unit conversion, quality review and clinical validation are likely to cost more than the initial calculation code.
- Exact hosting/storage and ongoing curation costs cannot be estimated responsibly until the approved dataset scope and update cadence are chosen.

## 12. Decisions required before implementation

1. Legal review confirms which sources may be stored, transformed, used commercially and redistributed in the intended Sanctos architecture.
2. Product/clinical reviewers approve the initial nutrient set, display language and uncertainty rules.
3. Founder approves the initial regional coverage priorities and any paid data access.
4. Engineering proposes a source-priority policy and import/versioning plan.
5. A small representative dataset and gold-standard meals pass validation before expanding ingestion.

## 13. Audit conclusion and recommendation

**Recommended next step:** approve a narrowly scoped technical spike using a small, version-pinned FDC Foundation Foods sample, strictly for synthetic validation. In parallel, create the regional source/rights register from FAO/INFOODS and request clarification where licences are ambiguous.

Do not begin full-dataset ingestion, build a production nutrition engine, activate third-party AI, or deploy nutrition figures to real users until the source rights, coverage, deterministic calculations and clinical review gates are satisfied.

**Blocker B remains OPEN.** This document is an evidence-based research recommendation, not a clinical sign-off, legal opinion or implementation approval.

## 14. Primary references

1. USDA FoodData Central API guide and licence: https://fdc.nal.usda.gov/api-guide/
2. USDA FoodData Central data-type documentation: https://fdc.nal.usda.gov/data-documentation/
3. USDA FoodData Central downloads: https://fdc.nal.usda.gov/download-datasets/
4. FAO/INFOODS food-composition directory: https://www.fao.org/food-composition/tables-and-databases/
5. FAO/INFOODS food-composition framework: https://www.fao.org/food-composition/en
6. UK CoFID 2021 publication and user guide: https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid
7. FSANZ Australian Food Composition data licence: https://www.foodstandards.gov.au/science-data/monitoringnutrients/afcd/datauserlicenceagreement
8. New Zealand FOODfiles terms: https://www.foodcomposition.co.nz/terms/
9. EuroFIR database access: https://www.eurofir.org/food-information/how-to-access-fcdbs/
10. Open Food Facts licence guidance: https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/tutorials/license-be-on-the-legal-side/

---
**Prepared for:** Sanctos Executive Office / Hephaestus engineering review  
**Approval status:** Pending founder review
