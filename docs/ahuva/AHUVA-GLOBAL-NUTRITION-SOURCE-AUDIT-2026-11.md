# Ahuva Global Nutrition Source & Licensing Audit — 2026-11-29

**Checkpoint:** Blocker B — Global food-source coverage and licensing  
**Disposition:** BLOCKED — research only; no source ingestion, nutrition integration, schema migration, PR merge or production release is authorised.  
**Purpose:** Establish which sources can support a commercially operated, globally inclusive, evidence-traceable food-composition layer.  
**Review status:** Preliminary desk research against official publisher pages. This is not legal advice or a substitute for written source-owner approval.

## 1. Executive finding

There is no single defensible global food-composition database that Sanctos can simply adopt.

The available national and regional datasets differ in:
- Food identity, naming, language, cultivar and regional coverage.
- Nutrient panels and missing-value patterns.
- Whether values are analytical, calculated, survey-derived, label-derived or averages.
- Food form, processing state, raw/cooked preparation and edible-portion conventions.
- Publication dates, update cycles and record-level evidence.
- Rights to store, transform, calculate from, display, cache, redistribute and use commercially.

Several high-value datasets have usable commercial terms, but important regional datasets require written permission or prohibit commercial/derivative reuse. A global system therefore needs independently licensed source adapters and a strict provenance/quality layer. It must not treat directory inclusion, public web access or downloadable files as permission to ingest.

**Current code position:** the source registry contains FoodOn (identity ontology, review required) and the FAO/INFOODS directory (discovery only, excluded from nutrient ingestion). Neither is an approved nutrient dataset. The exact-match food resolver is an identity layer, not a nutrition engine. No source is currently approved for production nutrient calculations.

## 2. Preliminary source matrix

| Geography / role | Source and latest located release | Coverage and nutrient evidence | Rights and commercial position | Preliminary disposition |
|---|---|---|---|---|
| Global discovery | FAO/INFOODS Global Directory; listings and versions vary | Catalogue of national, regional and international food-composition tables. Directory inclusion is not endorsement and does not establish data quality or availability. | The directory is not a dataset licence. Each publisher's terms must be reviewed independently. | **Discovery only** |
| United States / broad reference | USDA FoodData Central; Foundation Foods October 2026; other data types have separate release cycles | Foundation Foods is based on analytically derived sample values; FNDDS is survey-food/portion data compiled from FDC sources; Branded Foods are label-derived. These evidence classes must not be conflated. Foundation Foods updates twice yearly; FNDDS approximately every two years; Branded Foods monthly. | CC0 1.0 public domain. USDA requests source attribution. | **Strong candidate**, but not a global sole source |
| Canada | Canadian Nutrient File 2026 | 5,993 foods and up to 173 nutrients. Bilingual; average values for foods commonly consumed in Canada; generally not brand-specific. Completeness varies by food/component. | Open Government Licence — Canada. The 2026 user guide also says users may use it commercially without further permission, must attribute Health Canada, and must not modify nutrient values (different serving-size expressions are permitted). Clarify the boundary between permitted calculations and prohibited alteration before implementation. | **Strong candidate with a specific-use/legal review** |
| United Kingdom | CoFID 2021 | National food-supply reference; 2021 update corrected selected values, while most values remained from 2019. Some 2008 records were not reviewed/validated in later updates and are published separately as “old foods”. | GOV.UK states content is under Open Government Licence v3.0 except where otherwise stated. Preserve old-record status and check asset-level exclusions. | **Candidate with freshness and record-status flags** |
| Japan | Standard Tables of Food Composition in Japan, 2020 edition (8th revision), 2023 supplement; official correction posted 27 March 2026 | Standard values are generally per 100 g edible portion. Official materials include prepared-food coverage and separate amino-acid, fatty-acid and carbohydrate tables. Japanese labels and identity mapping require reviewed language support. | MEXT states food-composition data may be freely used, including secondary use in applications, with citation to the 2023 supplement. | **Strong candidate**, subject to version/correction ingestion review |
| Australia | Australian Food Composition Database / related FSANZ publications | National reference source; individual data products and files are not interchangeable. Assess nutrient/component completeness and source records per release. | FSANZ licence is based on CC BY-SA 3.0 Australia. Attribution is required and distributed derivative works must use the same licence. The database may contain third-party data; FSANZ disclaims warranty that all third-party reuse is rights-clear. Share-alike compatibility with Sanctos' commercial data layer needs explicit legal review. | **Conditional; do not ingest until compatibility and third-party rights are cleared** |
| New Zealand | FOODfiles 2024 Version 01; online search updated August 2026 | FOODfiles 2024 covers 2,857 foods; Standard Version has 87 components and Unabridged up to 434. Not every food has every component. No FOODfiles file release in 2026; online search added/updated 602 records in August 2026. | Terms grant a non-transferable, royalty-free right subject to restrictions: data must remain unmodified and original; source attribution is required; third-party access/use must remain subject to the terms. | **Blocked for transformed/redistributed reference data without written permission** |
| Brazil | TBCA v7.3, 2025 | Brazilian food composition and biodiversity/regional-food datasets; useful regional specificity. | Site identifies CC BY-NC-ND 4.0; commercial purposes require contacting coordinators; total/partial reproduction, marketing and alteration are prohibited under the published terms. | **Blocked pending written commercial permission** |
| India | Indian Food Composition Tables 2017 | National reference; record-level nutrient and food coverage must be evaluated against current food forms and preparation states. | Publication encourages dissemination and personal-use reproduction with acknowledgement, but explicitly prohibits electronic storage/reproduction for creating a product without prior written permission from the National Institute of Nutrition. | **Blocked pending written product licence** |
| South Africa | SAFOODS v.2023 / cited 2024 database version | 1,857 food items. Online search highlights energy and selected macronutrients; values are means per 100 g edible food. Source notes natural variation by cultivar, climate, processing and storage. | SAMRC FAQ requires written permission before any part of the database is reproduced in another product, including educational products. | **Blocked pending written permission** |
| Philippines | PhilFCT, official iFNRI online database | Free online access to energy and nutrient subsets for approximately 1,600 commonly consumed foods, with descriptors and photographs. | Public online access does not establish commercial ingestion or redistribution rights. Obtain written confirmation from FNRI; an individual FOI response is not a general licence. | **Blocked pending written permission / terms clarification** |
| Europe / multi-country access | EuroFIR FoodEXplorer and national FCDB network | EuroFIR describes access to approximately 40 national databases. National datasets vary in scope, update, food identification and component coverage. | Membership is an access route, not a blanket commercial licence for all national datasets. National publisher licences and publication conditions remain controlling. | **Adapter/access framework only; each dataset separately reviewed** |
| Commercial runtime service | Edamam Nutrition Analysis API | Recipe and ingredient text analysis; cooking-process adjustments may be supported by the service. | Paid-plan and contract restrictions apply. Some eligible plans permit caching only four basic macro values under defined conditions; this is not permission to mirror the database or build a reusable food search. Human-initiated requests and attribution are required. | **Possible runtime service only after contract, privacy and cost review; not canonical database** |
| Commercial runtime service | Nutritionix / Spoonacular | Commercial food and recipe API candidates; actual regional coverage and nutrient provenance need vendor evidence. | Current public materials do not establish the rights needed for Sanctos' durable internal reference database. Pricing, caching, attribution, retention, derivative data and geographic coverage require written proposals/contracts. | **Not selected; due diligence required** |

## 3. What this means for worldwide coverage

The source landscape is promising but fragmented. Official datasets exist across North America, Europe, Asia-Pacific, Latin America and Africa; however, the presence of a national table does not mean it is current, electronically reusable, commercially licensable or complete for the nutrients Sanctos needs.

The initial source review identifies material coverage examples in the United States, Canada, United Kingdom, Japan, Australia, New Zealand, Brazil, India, South Africa and the Philippines. This is not evidence of complete worldwide coverage. The FAO/INFOODS directory should be used to discover further sources across all regions, then each source must pass the same evaluation.

The system must not fill gaps by silently substituting a distant country's generic food record. A user should receive an explicit “not available” or incomplete result when no defensible match exists.

## 4. Nutrient completeness requirements

A source-level statement such as “up to 173 nutrients” or “up to 434 components” is not sufficient. Completeness must be assessed per food record and per nutrient. A nutrient being present in a database does not mean it is available for every food.

For Ahuva's initial cardiovascular-food review, the minimum core panel to evaluate per matched ingredient is:
- Energy.
- Protein.
- Total carbohydrate.
- Total sugars.
- Dietary fibre.
- Total fat.
- Saturated fat.
- Sodium.
- Potassium.

Useful secondary components include monounsaturated and polyunsaturated fats, trans fat, cholesterol, calcium, magnesium, iron, zinc and relevant vitamins. Their absence must remain explicit; do not fill missing values with zeroes, generic averages or model-generated estimates.

Every nutrient value must retain:
- Original source value and unit.
- Standardised value/unit, if a conversion is permitted.
- Basis (for example, per 100 g edible portion).
- Food/source record identifiers and dataset version.
- Analytical, calculated, survey-derived or label-derived evidence class.
- Method, sample or source notes where supplied.
- Missing-value reason and completeness status.
- Retrieval, verification and review dates.

## 5. Preparation-state and recipe-calculation requirements

Food identity, food form, processing state and preparation state must remain separate. “Rice”, “rice flour”, “parboiled rice”, “cooked rice” and “fried rice” are not interchangeable records.

Before any recipe-level nutrient estimate is enabled, the source layer must support or explicitly flag:
1. Raw versus cooked/prepared state.
2. Boiled, steamed, roasted, baked, fried, grilled and other relevant preparation methods where source records exist.
3. Edible portion and inedible refuse.
4. Valid ingredient-specific household measure and mass conversions.
5. Cooking yield, water gain/loss and nutrient retention where evidence exists.
6. Oils, salt, stock, sauces and packaged products as explicit inputs.
7. Drained or discarded liquids and fats where relevant.
8. Total-recipe calculation followed by division using user-confirmed portions.

A prepared-food record must not be substituted for an ingredient-derived recipe calculation without clear labelling. A computed recipe estimate is not a laboratory analysis of the finished meal. Missing conversion or retention evidence must lower completeness or block the relevant estimate.

## 6. Commercial-rights review required for every source

Before ingestion or display, record an explicit answer for each right:
- Commercial SaaS use.
- Internal storage and caching.
- Transformation, unit conversion and normalisation.
- Creation of derived nutrient calculations.
- Display of source values to end users.
- Redistribution or export by users.
- Inclusion in a proprietary or mixed-source database.
- Derivative-work and share-alike obligations.
- Territory, term, attribution and source-link requirements.
- Third-party content and database rights.
- Retention, update, withdrawal and deletion obligations.

A licence that allows viewing, personal use or non-commercial research is not a commercial product licence. An API key is not a data licence. A dataset's inclusion in the FAO directory is not a licence. A source may be useful for discovery or runtime display while remaining ineligible for ingestion into Sanctos' reusable internal database.

## 7. Required evaluation framework

Use the FAO/INFOODS Evaluation Framework as the minimum source-quality assessment. It scores seven categories:
1. Documentation.
2. Food coverage.
3. Food identification.
4. Component/value coverage and expression.
5. Data quality, analytical/compilation process and checking.
6. Public access.
7. Publication year and update frequency.

Add Sanctos-specific gates for commercial rights, language/alias provenance, preparation-state coverage, per-record nutrient completeness and suitability for recipe calculations. Source-level quality does not equal clinical validation.

## 8. Recommended architecture

Maintain separate layers:
- **Identity and classification:** FoodOn or other reviewed ontologies; never treated as nutrient data.
- **Discovery:** FAO/INFOODS directory and national-source catalogues; never treated as a dataset or licence.
- **Food-composition adapters:** independently licensed national/regional datasets, preserving immutable source records and provenance.
- **Commercial runtime services:** optional user-request services under plan-specific contracts; not copied into the canonical database unless explicit rights permit it.
- **Calculation layer:** deterministic, versioned calculations from matched records and confirmed quantities; no LLM nutrient arithmetic.
- **Clinical guard:** independently reviewed deterministic rules and escalation; never inferred from a language model.

The source registry should distinguish approved, review_required and excluded for both quality and use. A source can be high quality but not commercially usable; it can be commercially reusable but nutritionally incomplete. These are separate decisions.

## 9. Blocker B exit criteria

Blocker B remains open until all of the following are evidenced:

1. **Global coverage benchmark:** a region-neutral, cuisine-diverse benchmark of priority ingredients and food forms is defined, with measurable coverage by region, category, language and preparation state. No single country is the baseline.
2. **Source inventory:** candidate sources are mapped against that benchmark; gaps are visible rather than silently substituted.
3. **Nutrient completeness:** per-record availability is measured for the core cardiovascular nutrient panel; missing values remain missing.
4. **Preparation states:** supported raw/cooked/processed forms, edible portions, units, yield and retention evidence are documented.
5. **Commercial rights:** written terms or source-owner permission cover Sanctos' actual commercial use, storage, transformation, display and derived calculations.
6. **Provenance:** every imported value can be traced to a source record, version, method and date.
7. **Quality scoring:** sources pass the FAO/INFOODS framework plus Sanctos-specific rights and calculation suitability gates.
8. **Clinical/product review:** nutrition and health claims are independently reviewed; AI is not the source of nutrient values or clinical decisions.

**Until then:** no production nutrition engine, bulk data import, provider integration, database migration, PR merge or production deployment is authorised. The existing hard-coded sodium dictionary and language-model outputs are not an approved production nutrition engine.

## 10. Immediate due-diligence actions

1. Obtain written commercial permissions from TBCA (Brazil), NIN/ICMR (India), SAMRC/SAFOODS (South Africa) and FNRI (Philippines).
2. Obtain written clarification from the New Zealand database owner on whether transformed nutrient calculations and internal storage are permitted; current published terms prohibit modifying the FOODfiles data.
3. Review FSANZ's complete licence and third-party data terms against Sanctos' intended proprietary/composite database model.
4. Confirm how Health Canada's no-modification wording applies to normalised values, serving-size expressions and recipe calculations under the 2026 CNF.
5. Pin the exact CoFID 2021 files and identify “old foods” and any third-party exclusions.
6. Pin MEXT's 2023 supplement and 27 March 2026 correction file; validate the English/Japanese naming and preparation-state mapping.
7. Evaluate USDA Foundation Foods, FNDDS and Branded Foods as separate evidence classes.
8. Build a coverage benchmark and per-record nutrient completeness report before selecting any ingestion order.

## 11. Official references

- FAO/INFOODS global directory: https://www.fao.org/food-composition/tables-and-databases/
- FAO/INFOODS Evaluation Framework (2021): https://www.fao.org/fileadmin/templates/food_composition/documents/Presentations/Food_Composition_-_Basic_principles_for_assembling__managing_and_updating_a_food_composition_database.pdf
- USDA FoodData Central data-type documentation: https://fdc.nal.usda.gov/data-documentation/
- USDA FoodData Central licensing and data access: https://fdc.nal.usda.gov/
- USDA downloadable datasets: https://fdc.nal.usda.gov/download-datasets/
- Canadian Nutrient File 2026: https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/nutrient-data/canadian-nutrient-file-about-us.html
- Canadian Nutrient File 2026 user guide: https://publications.gc.ca/collections/collection_2026/sc-hc/H164-189-1-2026-eng.pdf
- Open Government Licence — Canada: https://open.canada.ca/en/open-government-licence-canada
- UK CoFID 2021 and user guide: https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid
- MEXT Standard Tables 2023 supplement: https://www.mext.go.jp/a_menu/syokuhinseibun/mext_00001.html
- MEXT food-composition data reuse guidance: https://www.mext.go.jp/a_menu/syokuhinseibun/
- FSANZ Australian Food Composition Database licence: https://www.foodstandards.gov.au/science-data/monitoringnutrients/afcd/datauserlicenceagreement
- New Zealand FOODfiles 2024: https://www.foodcomposition.co.nz/foodfiles/
- New Zealand database terms: https://www.foodcomposition.co.nz/terms/
- TBCA Brazil terms and citation: https://tbca.net.br/indexen.html
- Indian Food Composition Tables 2017: https://nin.res.in/ebooks/IFCT2017_16122024.pdf
- SAFOODS food composition and FAQ: https://safoods.mrc.ac.za/composition.html and https://safoods.mrc.ac.za/faq.html
- Philippines PhilFCT: https://i.fnri.dost.gov.ph/fct/library
- EuroFIR database access: https://www.eurofir.org/food-information/how-to-access-fcdbs/
- Edamam Nutrition Analysis API and caching terms: https://developer.edamam.com/edamam-nutrition-api

---
**Executive recommendation:** keep Blocker B open. The source landscape is sufficient to begin formal licensing outreach and benchmark design, but not sufficient to authorise a global production nutrition engine.