# Ahuva — Food Composition Data Source Review

**Date:** 1 December 2026  
**Status:** Research completed; no source selected or approved for ingestion  
**Scope:** Short-term Cooking ingredient understanding and future deterministic nutrition estimates  
**Owner:** Executive Office / Argus  
**Decision authority:** Founder, with appropriate clinical and legal review

## 1. Executive finding

There is no single source reviewed here that can responsibly be treated as a complete, globally representative, commercially reusable food-composition database for Ahuva.

The practical direction is a source-agnostic food-composition layer that can combine independently licensed datasets. Each source must retain its own provenance, version, food identity, preparation state, nutrient coverage, method and reuse terms. Missing values must remain missing.

This is a research recommendation, not approval to ingest data, publish estimates, or activate nutrition guidance.

## 2. Evaluation criteria

Any candidate must be assessed for:

1. Geographic, cuisine and food-environment coverage.
2. Food identity and variant resolution, including raw, cooked and processed states.
3. Nutrient coverage relevant to cardiovascular health (especially sodium, potassium, fibre, saturated fat, unsaturated fats and energy).
4. Analytical quality, documentation, sampling, methods and missing-value treatment.
5. Portion, edible-yield and preparation metadata where available.
6. Explicit rights for commercial use, transformation, storage, display and redistribution in a paid product.
7. Stable identifiers, versioning, update cadence, bulk download/API access and operational cost.
8. Clear source attribution and ability to preserve record-level provenance.

## 3. Candidate assessment

### USDA FoodData Central

- Official documentation states that FDC data are public domain under CC0 1.0 and requests source attribution.
- It provides search and food-detail APIs; a data.gov API key is required. The documented default rate limit is 1,000 requests per hour per IP.
- It contains multiple data types, including Foundation Foods, FNDDS, SR Legacy and Branded Foods.
- Strength: clear reuse rights and practical API access make it a strong initial technical candidate.
- Limitation: it is a United States source and must not be treated as globally representative. FDC branded-food records also do not replace a generic food-composition dataset.
- Assessment: **Strong candidate for a limited generic-food pilot**, subject to a defined coverage boundary and clinical/nutrition review.

Official sources:
- https://fdc.nal.usda.gov/api-guide/
- https://fdc.nal.usda.gov/

### FAO/INFOODS global and regional datasets

- FAO/INFOODS AnFooD2.0 is described as a global compendium of scrutinised analytical data for commonly consumed foods, without additional estimations, imputation or calculation of missing values. It is intended to support food-composition database compilers.
- FAO/INFOODS also publishes specialised global datasets, including food biodiversity, pulses, fish and shellfish, plus regional food-composition tables.
- The Western Africa Food Composition Table 2019 is a materially improved regional resource, with more food entries and components than its 2012 predecessor and greater use of analytical data from Africa.
- Strength: important global analytical reference material and regional food coverage that can help prevent a US-only model.
- Limitation: FAO's general website terms distinguish non-commercial reuse from commercial use and direct commercial-use requests to FAO. Third-party components may carry separate rights. The public database page alone does not establish a blanket commercial redistribution licence for every downloadable dataset.
- Assessment: **High scientific and coverage value; commercial ingestion is blocked pending written dataset-specific rights clarification.** Do not assume that free download means permission for commercial redistribution.

Official sources:
- https://www.fao.org/infoods/infoods/tables-and-databases/faoinfoods-databases/en/
- https://www.fao.org/contact-us/terms/en/

### ANSES-CIQUAL

- ANSES states that its food-composition data may be downloaded free of charge and reused under the Open Licence, with source and version attribution. Its legal notice also requires that reuse not misrepresent the data or imply ANSES endorsement.
- Strength: a documented national food-composition table with explicit open-licence terms and version attribution.
- Limitation: French food coverage and naming conventions cannot stand in for global food environments. The exact licence version and any dataset-specific notices should be retained with the downloaded release.
- Assessment: **Promising candidate for a France-specific adapter**, not a global default. Confirm the applicable Open Licence text and attribution requirements before commercial ingestion.

Official source:
- https://ciqual.anses.fr/cms/en/legal-information

### EuroFIR FoodEXplorer and national databases

- EuroFIR describes FoodEXplorer as a harmonised interface for comparing national food-composition databases, including a growing number of countries outside Europe.
- EuroFIR states that publication in online databases is subject to written approval and specific national licence agreements.
- Its current membership information lists an ordinary individual membership at €120/year for non-commercial activities and research; organisational membership is also described as non-commercial research access. Temporary access is available for a fee.
- Strength: useful discovery, harmonisation and quality-assessment route across national databases.
- Limitation: access is not a blanket commercial redistribution licence. National rights differ and publication permissions are required.
- Assessment: **Useful research and partnership route; not a low-cost, pre-cleared commercial data source.**

Official sources:
- https://www.eurofir.org/our-tools/foodexplorer/
- https://www.eurofir.org/food-information/how-to-access-fcdbs/
- https://eurofir.glueup.com/org/eurofir/memberships/

### Open Food Facts

- Open Food Facts database content is distributed under ODbL 1.0, with attribution and share-alike obligations; product images have separate licensing.
- Strength: potentially useful for branded packaged-food and barcode identification.
- Limitation: user-contributed product data and share-alike obligations create a separate legal and quality assessment. It should not be treated as the authoritative composition source for generic ingredients or unbranded cooked meals.
- Assessment: **Possible later branded-product adapter only**, after legal review of database, derivative database and image obligations.

Official source:
- https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/tutorials/license-be-on-the-legal-side/

## 4. Proposed technical direction — not approved for implementation

Build a provider-agnostic food-composition layer rather than coupling Ahuva directly to one provider.

Each imported food record should preserve, at minimum:

- Stable internal food ID and source food ID.
- Original food name, language and source description.
- Food group and controlled identity/classification terms.
- Country/region or source coverage where known.
- Raw, cooked, processed or prepared state.
- Nutrient/component identifier, value, unit and reporting basis.
- Whether the value is analytical, calculated, borrowed, estimated or missing.
- Analytical method, sample year and other quality metadata when supplied.
- Source name, source version, licence, attribution and import date.
- Confidence/quality flags and any mapping or transformation history.

Do not silently merge conflicting source values. Retain the original source records and use an explicit, reviewable matching and selection policy. Do not infer missing nutrients from another food or from a recipe name. Volume-to-weight conversions require a validated density record for the relevant food and state.

## 5. Recommended staged approach

1. **Pilot:** assess USDA FoodData Central as a CC0 technical baseline for a deliberately limited set of generic ingredients. Label its geographic provenance; do not call it global coverage.
2. **Global coverage work:** request written commercial reuse clarification for FAO/INFOODS AnFooD2.0 and relevant regional tables, including WAFCT 2019. Assess CIQUAL under its applicable Open Licence for a separate France adapter.
3. **Broader harmonisation:** evaluate EuroFIR partnerships and national database agreements only where coverage gaps justify their cost and rights.
4. **Branded foods:** assess Open Food Facts separately, with a documented ODbL/share-alike strategy; do not mix its role with generic ingredient composition.
5. **Clinical validation:** have a qualified nutrition/clinical reviewer validate nutrient mappings, sodium/fat interpretations, calculation rules, uncertainty display and user-facing guidance before any production use.

## 6. Current blockers and approval gates

- No food-composition source is selected or approved for ingestion.
- No commercial licence is assumed for FAO/INFOODS or EuroFIR data.
- No database schema, ingestion job, production data write or nutrient calculation is authorised by this review.
- No clinical guidance may be generated from unreviewed mappings or unvalidated rules.
- The source shortlist and initial pilot scope require founder approval.
- Commercial reuse terms must be confirmed and recorded before importing any dataset.

**Executive recommendation:** approve a narrowly scoped technical and rights-validation pilot around USDA FoodData Central (CC0), while seeking written commercial rights for FAO/INFOODS regional/global datasets and separately verifying CIQUAL's Open Licence. This is the most practical route identified so far, but it is not a substitute for global coverage or clinical validation.
