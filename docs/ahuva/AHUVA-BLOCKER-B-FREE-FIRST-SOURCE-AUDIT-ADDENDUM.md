# Ahuva — Blocker B Free-First Source Audit Addendum

**Prepared:** 29 November 2026  
**Parent register:** `docs/ahuva/AHUVA-GLOBAL-FOOD-DATA-VALIDATION-REGISTER.md`  
**Status:** Research-only evidence update. Blocker B remains OPEN.  
**Boundary:** No production ingestion, code, schema, migration, PR merge, deployment, licensing commitment or external enquiry.

## Executive finding

A free-first portfolio can be assembled without institutional licensing outreach as the first step. Several official sources publish data under licences or terms that expressly permit commercial reuse. The strongest initial candidates now include USDA FDC, Canada CNF 2026, Taiwan TFDA, Korea Food Composition DB 10.4, Switzerland 7.1, Fineli, Sweden's Food Composition Database and Norway's Food Composition Table 2026.

This is a **rights-screened candidate portfolio**, not a production-approved source set. The next gate is file-level inspection and representative food/state/nutrient coverage measurement. No source has been ingested into Sanctos.

## 1. Strongest free-first candidates

| Candidate | Officially documented scale / structure | Rights evidence | Ahuva-relevant capabilities | Current disposition |
|---|---|---|---|---|
| USDA FoodData Central | Multiple distinct data types: Foundation Foods, FNDDS, SR Legacy, Branded Foods | CC0 1.0 public domain; attribution requested | Analytical sample context in Foundation Foods; FNDDS supports foods and prepared/recipe-derived entries. Data types must not be conflated. | **Green candidate**; select specific data types and pin releases. |
| Canada CNF 2026 | 5,993 foods; up to 173 nutrients; relational CSV files and 2026 structure/user guides | Health Canada 2026 copyright guidance explicitly permits commercial and non-commercial use without further permission. It also says users must not modify nutrient values. | Strong nutrient breadth, bilingual records, food measures/conversions and source/quality documentation. | **Green with material handling restriction**; preserve original nutrient values. Confirm permitted mapping/normalisation and display model. |
| Taiwan TFDA Nutrition Information Database | CSV/JSON/XML; updated every three months; sample/common/English names, category, per-100g value, nutrient unit, sample size, SD, per-unit content and weight | Dataset record specifies Open Government Data Licence v1.0. The licence permits worldwide, royalty-free use, reproduction, distribution, editing/adaptation and derivative products/services, with attribution. | Sample variability fields and useful name/unit/portion metadata. Actual state and nutrient coverage still unknown. | **Green candidate**; download exact release and record attribution. |
| Korea Food Composition DB 10.4 | 3,366 foods; up to 130 components; 2026 annual Excel DB | Official notice identifies the Excel DB as Public Nuri Type 1, commercial and non-commercial use with attribution. The separate PDF book is Type 2 and prohibits commercial use. | Valuable Korean food coverage; RDA describes ongoing analysis and expansion of nutrient targets. | **Green for the Excel DB only**; exclude PDF/book content unless separately cleared. |
| Switzerland Food Composition Database 7.1 | 1,246 foods; 19 main categories; 106 subcategories; English, German, French and Italian | FSVO explicitly permits commercial integration into food-composition software and nutrition diary apps, subject to acknowledgement. | Strong macro coverage for almost all records; micronutrients and detailed fat profiles for most; cooking retention factors for selected methods. | **Green candidate**; good licence clarity, geographically Swiss. |
| Fineli (Finland) | Official 2024 file instructions describe over 4,000 foods; annual average publication cadence | Official THL data-file instructions specify CC BY 4.0 and attribution to Finnish Institute for Health and Welfare / Fineli. | Food file includes processing method/type; recipe file gives uncooked and cooked ingredient masses and accounts for evaporation; nutrient method/acquisition fields; edible portions and household portions; cooking losses for selected vitamins; missing values distinguished. Energy is kJ; carbohydrates are available carbohydrate. | **Green candidate**; especially valuable for preparation and provenance. Preserve definitions and missingness. |
| Sweden Food Composition Database | Approximately 2,500 foods; over 50 nutrients; JSON API | Swedish Food Agency explicitly specifies CC BY 4.0 and permits use, distribution and processing with attribution. | Analysed vs calculated type; cooking method; scientific names; analysis/product composition; FoodEx2/LanguaL classifications; ingredients, pre/post-cook weights, yield and nutrient retention factors. | **Green candidate**; exceptionally useful metadata for state-aware calculations. |
| Norway Food Composition Table 2026 | More than 2,000 foods and recipes; 50 nutrients; 2026 release | Norwegian Food Safety Authority explicitly specifies CC BY 4.0, permits use for all purposes under licence, and gives required attribution. | Mostly unprepared foods plus a variety of prepared foods and dishes; values on edible-portion basis; annual update. | **Green candidate**; strong Nordic complement. |
| UK CoFID 2021 | Integrated UK food-supply composition dataset; Excel plus separate “old foods” file | GOV.UK states most content is under OGL v3.0 except where otherwise stated; the dataset page is part of GOV.UK. Third-party exceptions and file-level notices remain relevant. | Includes food and recipe data; specific cooked/steamed states; separate old foods not reviewed/validated in recent updates. | **Amber pending file-level exclusions**; do not assume every legacy record has equal quality. |

## 2. Additional source with a rights/terms nuance

### France — ANSES-Ciqual 2025

- The 2025 public dataset describes 3,484 foods and 74 constituents, with Excel and XML files.
- The dataset repository records Etalab Open Licence 2.0 / CC BY 2.0 compatibility.
- ANSES's own legal page says reuse is subject to preserving the information's meaning, not altering it, and stating source and version. It also describes cases involving integration of website contents that require contacting ANSES.
- **Disposition: Amber until the exact dataset licence, preservation/no-alteration conditions and commercial in-app integration are reconciled.** Do not treat the dataset repository licence as overriding the data owner's own specific conditions.

## 3. What the portfolio now tells us

1. We do not need to wait for business email setup or negotiate with many institutions before progressing the research.
2. There are credible free, commercial-use candidates across North America, East Asia, Europe and the Nordic region.
3. Some sources have complementary technical strengths: Fineli and Sweden expose recipe/preparation and provenance metadata; Switzerland documents cooking-retention factors for selected methods; Taiwan includes sample count and standard deviation.
4. Licence compatibility is not the same as data compatibility. Canada CNF's no-modification instruction, the different carbohydrate/energy definitions in Fineli, and source-specific analytical/calculated methods must be preserved.
5. These sources remain geographically biased. A large number of national European datasets does not establish global coverage. West African, South Asian, Southeast Asian, Latin American and MENA gaps still require direct measurement and, where necessary, later permission work.

## 4. Non-negotiable source-handling rules

- Preserve every original source value, unit, basis, identifier, food name, release and provenance.
- Keep source-specific definitions intact. Do not silently equate available carbohydrate with total carbohydrate, sodium with salt, or different energy conventions.
- Do not modify CNF nutrient values. Any normalisation or serving-size presentation must be checked against the 2026 guidance and should not rewrite the original source value.
- Treat analytical, calculated, imputed, borrowed and label-derived values as different evidence classes.
- A source's explicit zero is not the same as missing, trace, below-detection or not analysed.
- Do not merge datasets into a single canonical record where the food identity, species, variety, processing state, edible portion or method differs.
- Keep source-level licences and attribution attached to every imported record and derived calculation.
- Do not assume a source's licence covers photographs, logos, trademarks, linked materials or third-party records.

## 5. Next research work — no spend

### Workstream A: obtain and inspect public files
For each Green candidate, record:
- Exact official download/API endpoint and retrieval date.
- Release/version and checksum.
- File names, formats, encoding and table relationships.
- Food-record count from the actual file (not only the webpage headline).
- Nutrient/component count and identifiers.
- Missingness codes and definitions.
- Food state, processing, edible portion, recipe and portion fields.
- Analytical/calculated/imputed provenance fields.
- Licence file or official page snapshot and attribution text.

### Workstream B: build a representative global test corpus
The corpus must include common foods and preparation states from multiple food cultures and food groups. It must explicitly include foods likely to be absent from North American and European datasets. Record local names, English aliases, scientific identity where needed, varieties, and state-specific identity. This is a research test specification, not a production food catalogue.

### Workstream C: measure source-by-source coverage
For each source, report:
- Exact identity match, close-but-not-equivalent match, and no match.
- Exact state match, alternative state only, and no state match.
- Completeness for energy, protein, total/available carbohydrate definition, sugars, fibre, total fat, saturated fat, sodium and potassium.
- Method/provenance class for each nutrient value.
- Edible portion and household measure support.
- Recipe/yield/retention support.
- Conflicting values across sources, without averaging away meaningful differences.

### Workstream D: close regional gaps economically
Only after the free portfolio has been measured should we identify which regional sources add enough unique value to justify a licence request. Permission-dependent sources remain excluded until written permission is obtained. Do not pay for access or legal advice without founder approval.

## 6. Blocker B status

**OPEN — meaningful rights-screening progress, coverage audit not yet completed.**

Completed in this research pass:
- Verified official commercial-use / open-licence evidence for the strongest candidates listed above.
- Identified source-specific restrictions and technical advantages.
- Added Sweden and Norway as high-value open candidates.
- Identified France Ciqual as a promising but conditional candidate.
- Refined the no-spend sequence so licensing outreach is deferred until actual coverage gaps are demonstrated.

Not completed:
- No candidate source file has been downloaded and audited in this pass.
- No global representative food/state corpus has been finalised.
- No record-level identity, state or nutrient completeness rates have been measured.
- No cross-source conflicts have been quantified.
- No legal opinion has been obtained.
- No source set has been approved for production.

**No production nutrition engine, production ingestion, integration, schema changes, migrations, PR merge or deployment is authorised by this addendum.**

## 7. Official evidence links

1. USDA FoodData Central: https://fdc.nal.usda.gov/api-guide/
2. Canada CNF 2026 overview and user guides: https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/nutrient-data/canadian-nutrient-file-about-us.html
3. Canada 2026 commercial-use guidance: https://publications.gc.ca/collections/collection_2026/sc-hc/H164-189-1-2026-eng.pdf
4. Taiwan TFDA dataset: https://data.gov.tw/en/datasets/8543
5. Taiwan Open Government Data Licence v1.0: https://data.gov.tw/license
6. Korea DB 10.4 release: https://www.nics.go.kr/food/kfi/notice/view?bbsSnn=41
7. Korea DB/PDF licence distinction: https://www.nics.go.kr/food/kfi/fct/fctIntro/list
8. Switzerland Food Composition Database: https://www.naehrwertdaten.ch/en/
9. Switzerland downloads: https://www.naehrwertdaten.ch/en/downloads/
10. Fineli data-file instructions (10 December 2024): https://fineli.fi/fineli/content/file/8/Fineli_data_file_instructions
11. Sweden Food Composition Data/API and CC BY 4.0: https://www.livsmedelsverket.se/en/about-us/open-data/food-composition-data/
12. Sweden food database overview: https://www.livsmedelsverket.se/en/food-and-content/naringsamnen/livsmedelsdatabasen
13. Norway Food Composition Table 2026 and CC BY 4.0 terms: https://mattilsynet.no/en/food-and-beverages/matvaretabellen/download-the-norwegian-food-composition-table
14. Norway food composition overview: https://mattilsynet.no/en/food-and-beverages/matvaretabellen
15. UK CoFID dataset and user guide: https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid
16. UK OGL statement: https://www.gov.uk/help/terms-conditions
17. ANSES-Ciqual legal information: https://ciqual.anses.fr/cms/en/node/22
18. Ciqual 2025 dataset record and licence metadata: https://entrepot.recherche.data.gouv.fr/dataset.xhtml?persistentId=doi%3A10.57745%2FRDMHWY

---
This addendum records public-source research, not legal advice. Official source terms and the exact release-specific licence govern. Where rights are ambiguous, the source remains excluded from production pending clarification.


## 8. First live API metadata inspection — Sweden

**Inspection date:** 29 November 2026  
**Endpoint:** Official Swedish Food Agency JSON API, `/api/v1/livsmedel`  
**Observed response:** The live API metadata reported **2,606 total food records**, with a default page size of 20. The Agency's overview page describes the database as roughly 2,500 foods; the live API total is the more precise observed count for this inspection date.

The first returned page was inspected only as a schema/sample check, not as a representative sample. It included both analysed and calculated food records. The records exposed original food codes, dataset version timestamps, English food names, scientific names where applicable, project labels, analytical sample descriptions and cooking methods for calculated items.

The official API documentation describes these additional endpoints and fields:

- **Nutrient values:** component name and EuroFIR identifier, value, unit, 100-g basis, edible-part matrix, calculation expression, value type, acquisition/source type, method type and indicator, publication/reference and comments.
- **Classifications:** FoodEx2 and LanguaL classifications.
- **Raw agricultural commodities:** underlying raw commodity, processing method, proportion and conversion factor.
- **Calculated-food ingredients:** ingredient identity, pre- and post-cooking weights, water/fat weight-change factors, cooking/yield factor and nutrient-specific retention factors.

### Why this matters

Sweden is now a particularly strong candidate for the Ahuva audit because its API design exposes not only nutrient values but also the evidence class and calculation pathway behind them. This is directly relevant to Ahuva's requirement to distinguish analytical from calculated foods and to avoid inventing cooking conversions.

### Limits of this inspection

- Only the API metadata and first page were inspected.
- No complete API export or dataset file was downloaded.
- No records from the 55-item coverage probe have yet been matched.
- No food-state or nutrient-completeness rates have been calculated.
- The API's available metadata does not by itself prove every record has complete or validated retention factors.

**Disposition remains Green candidate / research only.** The next step is to query specific representative foods and inspect their linked nutrient, classification, raw-commodity and ingredient records before any source is considered for production.
