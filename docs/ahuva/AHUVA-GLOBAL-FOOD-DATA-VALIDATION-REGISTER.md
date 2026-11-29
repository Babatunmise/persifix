# Ahuva — Global Food Composition Data Validation Register

**Status:** Research and governance artifact; not production approval  
**Prepared:** 29 November 2026  
**Scope:** Blocker B — global food-source coverage, nutrient completeness, preparation-state support and commercial reuse rights  
**Repository:** `Babatunmise/persifix`  
**Branch:** `research/ahuva-global-food-data-validation`

## Executive decision

Blocker B remains **OPEN**. The evidence now supports a broader candidate set than the original USDA-centred assessment. Several national datasets explicitly permit commercial reuse, including USDA FoodData Central, the Canadian Nutrient File 2026, Taiwan's TFDA Nutrition Information Database, Korea's 2026 Food Composition DB 10.4, Finland's Fineli under CC BY 4.0, and Switzerland's Food Composition Database 7.1. UK CoFID is also published under the Open Government Licence, subject to third-party exclusions. Australia's AFCD is usable under share-alike conditions that require legal compatibility review.

This is not yet a global production foundation. Regional representativeness, source overlap, nutrient-level completeness, preparation-state coverage, update cadence, and the exact rights applying to each file and record must still be audited. Some valuable sources are restricted or ambiguous. Public download does not equal commercial permission.

**No dataset is approved for production ingestion by this register.** No code, schema, migration, production integration, PR merge, deployment, or external licence request has been authorised or performed by this document.

## 1. Rights classifications

Use these labels consistently:

- **Green — explicit commercial route:** the official source or applicable licence expressly permits commercial use, subject to stated conditions. Green is not automatic production approval.
- **Amber — conditional / needs legal confirmation:** commercial use may be possible, but attribution, share-alike, source-specific exceptions, conflicting policies, data ownership or redistribution terms need resolution.
- **Red — commercial use not permitted under published terms or permission is mandatory:** do not ingest or derive production data unless a written commercial permission or separate licence is obtained.
- **Grey — insufficient evidence:** no defensible rights conclusion yet. Treat as unavailable for production.

Rights must be checked separately for: download/access; local storage; transformation/normalisation; use in calculations; display of derived nutrient values; redistribution of source values; export/API access; retention of historical snapshots; and sublicensing/third-party access.

## 2. Candidate register — commercially reusable or promising core

| Source | Coverage / documented scale | Nutrient and preparation evidence | Rights assessment | Disposition |
|---|---|---|---|---|
| **USDA FoodData Central (FDC)** | Multiple data types: Foundation Foods, FNDDS, SR Legacy and Branded Foods. US-centred; not a global catalogue. | Foundation Foods provides analytical sample context. FNDDS supports reported US foods, recipes/derivations and portion weights. Do not conflate its food descriptions with a universal recipe database. | **GREEN — CC0 1.0.** USDA states FDC data are public domain; attribution is requested. API terms/rate limits and individual branded-record provenance still need operational review. | Core open reference candidate. Pin dataset type and release; keep branded records separate. |
| **Canadian Nutrient File (CNF) 2026** | Health Canada reports 5,993 foods and up to 173 nutrients. Relational CSV files include food, nutrient, source and measure-weight conversion structures. | Rich nutrient coverage and food-specific measure-weight conversions. Preparation-state completeness needs record-level audit; do not infer all cooked variants exist. | **GREEN — Open Government Licence – Canada** on the 2026 Open Government Portal record. The older 2015 user guide said nutrient values must not be modified; do not carry that older restriction forward or ignore it. Review the 2026 guide and current licence together before normalisation or transformation. | High-priority candidate. Audit 2026 user guide, provenance fields and value-use instructions before ingestion. |
| **Taiwan TFDA Nutrition Information Database** | Official government open-data record; updated 5 October 2026; CSV/JSON/XML resources. Fields include food/sample names, analysis item, nutrient unit, per-100-g value, sample size, standard deviation, per-unit content and unit weight. | Strong metadata for sample identity and variability. Raw/cooked/processed state coverage and exact nutrient inventory require download-level analysis. | **GREEN — Open Government Data Licence v1.0** stated on the official dataset record. Taiwan's licence allows broad reuse and derivative products/services with source attribution; check dataset-specific exceptions and attribution text. | High-priority candidate for East Asian coverage; audit actual downloadable dataset and update history. |
| **Korean Food Composition DB 10.4 (2026)** | 3,366 foods and up to 130 nutrient components, per official release notice. Annual database files are distinguished from the separately published standard-table book/PDF. | RDA describes annual collection and analysis of raw materials and processed foods; actual preparation-state distribution and nutrient completeness need record-level measurement. | **GREEN — Public Nuri Type 1** for the downloadable DB Excel, attribution required. Important distinction: the printed/PDF standard table is Public Nuri Type 2 (commercial-use prohibition). Use only the DB file under Type 1; do not assume PDF/book has identical rights. | High-priority candidate. Capture exact file, release and attribution. |
| **Swiss Food Composition Database 7.1 (2026)** | 1,246 foods, four languages (English, German, French, Italian), 19 main categories and 106 subcategories. | Macronutrients, energy, water and alcohol for almost all foods; micronutrients and fatty-acid detail for most. Version 7.1 adds retention factors for certain cooking methods and more nutrient values. | **GREEN — explicit official commercial-use statement.** FSVO says data may be integrated into food-composition software or nutrition diary apps, free of charge, with source acknowledgement. | High-priority candidate. Excellent rights clarity; still regionally Swiss and not global. |
| **Fineli — Finnish Food Composition Database** | Official Finnish service describes more than 5,000 foods and 55 nutritional factors; current release/version must be confirmed with THL before snapshot. | National foods, nutrient data and food-diary use. Detailed preparation-state and nutrient completeness must be audited from the actual release. | **GREEN — CC BY 4.0** according to the University of Helsinki's food/nutrition infrastructure service description. Preserve attribution and verify licence file accompanying the exact release. | High-priority European candidate. |
| **UK CoFID 2021** | UK food composition dataset; contains current and separate older-food records. | Broad nutrient reference, but record age, preparation forms and recipe-derived entries require record-level review. | **GREEN — Open Government Licence v3.0** for public-sector information, subject to third-party exclusions and source-specific notices. | Candidate; verify exclusions and the precise downloadable components. |
| **Swedish Food Agency food database** | National food composition database. Exact current record count and release to be established. | National foods; preparation and nutrient completeness require file-level audit. | **GREEN candidate — CC BY 4.0** indicated by published source-credit/licence documentation. Confirm against the official release's own licence and metadata before use. | Candidate for Nordic coverage; official licence evidence still to be archived. |

### Core caution

A licence that allows commercial use may still impose obligations. CC BY requires attribution and change indication; CC BY-SA may impose share-alike obligations on adapted material; Open Government Licences may exclude third-party material. A rights review must record exact source, version, file, licence text, attribution, exclusions and legal interpretation.

## 3. Conditional, restricted and unresolved sources

| Source | Documented coverage / strengths | Rights position | Required action |
|---|---|---|---|
| **Australia AFCD / AUSNUT** | Australian foods; AFCD includes core and additional components; useful regional foods and recipes. | **AMBER — CC BY-SA 3.0 Australia and additional FSANZ terms.** Commercial use may be possible, but derivative/combined database consequences and additional notices require legal review. | Obtain legal compatibility opinion before transformation or merging into a proprietary canonical layer. |
| **Japan MEXT Standard Tables 2023** | Extensive food composition, amino acids, fatty acids, carbohydrates, minerals, vitamins, fibre, salt-equivalent and cholesterol; 100-g edible portion basis. | **AMBER — conflicting/nuanced official statements.** MEXT's food-data page says data may be freely used with citation, while the MEXT website usage policy warns that commercial publication and derivative works involving the Standard Tables may require notification and/or royalty. | Seek written clarification from MEXT (kagseis@mext.go.jp) specifically for commercial app integration, database storage, transformation, calculated outputs, user display and worldwide availability. |
| **EFSA harmonised European food-composition resources** | EFSA's food-composition work and harmonised data are valuable for Europe; claims of a 2026 harmonised dataset and approximately 28,000 commodities require direct confirmation against the actual dataset release and metadata. | **AMBER/GREY — open access must not be treated as an explicit commercial redistribution licence.** Underlying national datasets may have distinct rights. | Obtain dataset-specific licence, source-level ownership and national-contributor restrictions. Do not rely on aggregate headline numbers. |
| **South African SAFOODS / SAFOOD** | Official system states 1,857 food items. Provides nutrient-reference provenance on request, household measure support and recipe calculation guidance. Its FAQ explains missing-value, processed-food and analytical caveats. | **RED pending permission.** SAMRC requires written permission before any part is reproduced in another product. | Approach SAMRC for commercial partnership/licence at safoods@mrc.ac.za. Request bulk export, field list, nutrient sources, preparation states, measure manual and pricing. |
| **FAO/INFOODS WAFCT 2019** | Nine countries: Benin, Burkina Faso, Gambia, Ghana, Guinea, Mali, Niger, Nigeria and Senegal. Regional foods and mixed dishes; important African coverage. | **RED under published CC BY-NC-SA 3.0 IGO** for commercial use. | Seek written commercial permission through FAO rights/licensing (copyright@fao.org / official licence request route) and clarify third-party components. |
| **Philippines PhilFCT / FLCD** | Official food search supports raw and cooked foods and menu/recipe evaluation. | **RED/GREY.** An official 2025 access response states the requested data were not for commercial or public distribution. Do not infer reuse rights from public search availability. | Request a separate commercial licence from FNRI; ask for downloadable dataset terms, API/cache permission and derivative-value rights. |
| **Malaysia MyFCD** | Official national food composition service; candidate for raw, processed and prepared regional foods. | **GREY — no verified commercial licence for the underlying data.** | Request bulk file, record counts, component list, preparation-state coverage and written commercial rights from the responsible Ministry. |
| **Brazil TBCA** | Important Brazilian foods and regional biodiversity foods. | **RED/AMBER — commercial permission reportedly required; confirm current official terms directly.** | Request commercial licence and permitted derivative-use terms from TBCA coordinators. |
| **New Zealand FOODfiles** | Strong nutrient and food metadata, including household measures, density, recipe ingredients, preparation methods and retention classifications. | **RED for normalised integration unless terms are changed.** Published terms require data to remain unmodified and impose downstream conditions. | Do not merge/transform. Seek a specific written licence if the dataset is strategically important. |
| **India IFCT 2017** | Important Indian foods and nutrient data. | **GREY — commercial rights not established.** | Obtain official publisher terms and written commercial permission if needed. |
| **Bangladesh FCT 2013** | Valuable South Asian foods. | **GREY — commercial rights not established.** | Obtain publisher, edition, downloadable file and explicit rights. |
| **China FCCT / national tables** | Strategically important regional coverage. | **GREY — source-specific terms not yet verified.** | Identify exact official database/version, ownership and licence. |
| **Open Food Facts** | Global packaged products, barcodes, ingredient lists and label-derived nutrients. | **AMBER — ODbL 1.0 database; DbCL for individual contents; images commonly CC BY-SA.** Commercial use is possible but database attribution/share-alike duties apply. | Keep as a separate product/label data layer. Legal review of database integration and derivative database obligations is mandatory. |
| **FAO/INFOODS AnFooD 2.0 / BioFoodComp** | Global analytical and biodiversity references; useful for cross-checking, underrepresented foods and source discovery. | **GREY/AMBER — verify each publication's terms and third-party rights.** FAO's general publication policies are not blanket commercial permissions. | Use as research references only until specific commercial rights are established. |
| **EuroFIR FoodEXplorer** | Access route to national European composition datasets. | **AMBER — membership/access does not itself grant commercial redistribution or embedding rights.** | Obtain source-by-source rights and price schedule before relying on any record. |

## 4. High-value additional sources and regional gaps

The following are additional candidates that should be included in the next data-coverage round:

- **Taiwan TFDA:** prioritise because the official open-data portal provides an explicit open-government licence and rich sample/measurement fields.
- **Canada CNF 2026:** prioritise because it is current, structured relational data with 5,993 foods, up to 173 nutrients and food-measure conversions.
- **Switzerland 7.1:** prioritise because the FSVO expressly permits commercial integration into nutrition apps and has cooking retention factors for selected methods.
- **Fineli:** prioritise as a licensed Nordic dataset with more than 5,000 foods.
- **Japan:** high data value, but resolve the MEXT policy nuance in writing before use.
- **South Africa:** pursue a partnership, not scraping or copying.
- **West Africa:** WAFCT is highly relevant but not commercially reusable under its non-commercial licence. Permission is a prerequisite.
- **Philippines and Malaysia:** pursue rights and bulk-data access in parallel; public lookup is not sufficient.
- **Latin America:** Brazil TBCA and Colombia TCAC are valuable, but each needs publisher-level rights review.
- **Middle East and North Africa:** use FAO/INFOODS directories to identify country tables, then validate source and licence individually.
- **Indigenous and biodiversity foods:** use BioFoodComp and national biodiversity sources as discovery/validation references, subject to rights.

Do not set a target such as “X countries covered” and then claim global coverage. Coverage must be demonstrated by representative foods and states, not country count alone.

## 5. Food identity, preparation state and nutrient completeness

The global audit must quantify coverage using a representative food test corpus, not dataset headline counts.

### 5.1 Required test corpus

Build a research-only list of representative food identities and aliases across:

- Cereals, grains, roots and tubers.
- Legumes, pulses, nuts and seeds.
- Vegetables, fruits, herbs and spices.
- Meat, poultry, fish, seafood and eggs.
- Dairy and alternatives.
- Oils, fats, condiments, sauces and seasonings.
- Fermented, dried, canned, frozen and fortified foods.
- Mixed dishes and common composite meals.
- Indigenous, underutilised and regionally important foods.

The corpus must include food names in local languages, transliterations, scientific names where useful, common synonyms and regional varieties. Do not treat two foods as identical merely because their English labels look similar.

### 5.2 Required state distinctions

For each food identity, assess whether sources represent:

- Raw / uncooked.
- Boiled / simmered.
- Steamed.
- Roasted / baked.
- Grilled / broiled.
- Fried / deep-fried / stir-fried.
- Dried / dehydrated.
- Canned / preserved.
- Frozen.
- Fermented.
- Drained solids versus whole contents with liquid/brine.
- Fortified or enriched.
- Composite recipe / prepared dish.

A missing state must remain missing. Do not apply raw-food nutrient values to cooked food without a validated, state-matched conversion or explicit method.

### 5.3 Required nutrient panel

**Initial heart-health panel:**

- Energy (kcal and/or kJ).
- Protein.
- Total carbohydrate, with definition retained (available versus total).
- Total sugars.
- Dietary fibre.
- Total fat.
- Saturated fat.
- Sodium.
- Potassium.

**Secondary panel where source quality supports it:**

- Monounsaturated and polyunsaturated fats.
- Cholesterol.
- Calcium, magnesium and phosphorus.
- Iron, zinc.
- Selected vitamins, including folate and vitamins relevant to the chosen food records.

For every food-state-nutrient cell, record one of: measured; calculated; imputed/borrowed; label-derived; below detection/trace; not analysed; not reported; not applicable; unknown. Null must never be silently converted to zero.

### 5.4 Preparation and conversion metadata

For each source, explicitly test availability of:

- Edible portion definition and refuse factor.
- Food-specific household measures and mass conversions.
- Density where volume-to-mass conversion is supported.
- Cooking yield / weight change.
- Nutrient retention factors by food, nutrient and method.
- Recipe ingredient breakdown and serving yield.
- Drained versus undrained basis.
- Raw material identity and sample provenance.

Do not use universal cup-to-gram or cooking-retention assumptions.

## 6. Data-quality and source-selection scoring

Score each source on a 0–5 scale, but do not allow a high aggregate score to conceal a fatal rights or safety gap.

| Dimension | Weight | Evidence required |
|---|---:|---|
| Regional food representativeness | 20% | Foods, local varieties, languages, dietary relevance and source sampling frame |
| Required nutrient completeness | 20% | Field-level completeness by nutrient and food group |
| Preparation-state coverage | 15% | State-specific record counts and valid method/retention metadata |
| Analytical quality and provenance | 15% | Analytical/calculated/borrowed classification, method, sample count and uncertainty |
| Commercial rights and redistribution | Gate, not score | Written licence evidence for intended storage, transformation, commercial display and distribution |
| Portion and conversion quality | 10% | Food-specific mass, edible portion, density and serving conversions |
| Freshness and maintenance | 10% | Release date, update cadence, change logs and stable identifiers |
| Technical accessibility | 5% | Bulk files, schema, stable identifiers, versioning and API reliability |
| Language and discoverability | 5% | Multilingual names, synonyms, taxonomy and transliteration |

**Hard gates:** no production source if rights are unresolved; no nutrient output if its value/state/provenance cannot be established; no inferred zero for missing data; no unvalidated conversion.

## 7. Proposed global coverage acceptance tests

Create a synthetic research corpus before any production integration. Report:

1. Food identity match rate by region and food group.
2. Exact preparation-state match rate.
3. Per-nutrient completeness rate for the initial heart-health panel.
4. Percentage of observations measured versus calculated, imputed, borrowed or label-derived.
5. Percentage of records with explicit source and release provenance.
6. Percentage with validated edible-portion and mass conversions.
7. Percentage with cooking yield/retention factors where the intended calculation requires them.
8. Conflicting values across sources for matched foods, with differences and explanations.
9. Unresolved licence count and percentage of proposed source records excluded due to rights.
10. Coverage gaps by region, cuisine, language and food category.

Set acceptance thresholds only after reviewing the test corpus and product requirements. Do not invent a coverage percentage now. A source should not be promoted because it improves a global average while leaving an entire region or food group poorly represented.

## 8. Licensing enquiry package — drafts only, not sent

No enquiry has been sent. These drafts require founder approval, confirmation of Sanctos' contracting entity and contact details, and legal review before dispatch.

### 8.1 Standard commercial food-composition data licence enquiry

**Subject:** Commercial licensing enquiry — food composition data for a global heart-health application

Dear [Data Custodian / Licensing Team],

Sanctos is developing a global heart-health companion that helps people understand everyday food choices through practical, transparent nutrition information.

We are assessing authoritative food-composition datasets for potential use in a commercial digital application. We would like to understand the permitted use of [dataset name and release].

Could you please confirm whether Sanctos may:

1. Download and retain versioned copies of the dataset.
2. Store the data in a commercial application backend.
3. Normalise food names, units, nutrient identifiers and food classifications while retaining original source values and provenance.
4. Calculate and display derived nutrient estimates for individual ingredients and user-defined meals.
5. Display source nutrient values and source attribution to end users.
6. Provide commercial access to those derived results through paid subscriptions.
7. Retain historical versions to reproduce previous calculations.
8. Export user-facing reports containing derived values.

Please also clarify:

- The applicable licence and any third-party rights or exclusions.
- Attribution wording and placement requirements.
- Restrictions on modification, caching, redistribution, sublicensing or derivative databases.
- API and bulk-download conditions, rate limits and update cadence.
- Any fees, royalties, reporting or approval requirements.
- Whether the permission can cover worldwide users and cloud processing in multiple jurisdictions.
- Whether any foods, nutrients, records or images have separate rights.

We would be grateful for the current licence text, technical documentation, data dictionary and commercial licensing process.

Kind regards,  
[Authorised Sanctos representative]  
Sanctos

### 8.2 Dataset-specific enquiries

**SAMRC / SAFOODS**  
To: safoods@mrc.ac.za  
Request: commercial partnership or licence; bulk data and schema; per-nutrient source provenance; household quantity manual; recipe calculation documentation; state coverage; current fees and attribution terms.

**MEXT / Japan Standard Tables**  
To: kagseis@mext.go.jp  
Request written reconciliation of the food-data reuse statement and the website usage policy's commercial-publication / derivative-work notification or royalty provisions. Specify commercial app integration, backend storage, normalisation, nutrient calculations, user display and worldwide paid access.

**FAO / WAFCT**  
Use FAO's official commercial licence-request route and copyright@fao.org. Request permission to store, transform, calculate from and display WAFCT 2019 data in a commercial application, including any third-party components and attribution requirements. Published source: CC BY-NC-SA 3.0 IGO; do not use commercially pending written permission.

**FNRI / Philippines**  
Request a separate commercial licence for PhilFCT/FLCD. Ask whether the web search and recipe tools have distinct terms, whether bulk export is available, and whether nutrient values can be stored and displayed commercially.

**EFSA / EU food composition**  
Request the exact current release, data dictionary, source-country contribution list, rights statement for each underlying national dataset, and explicit permission for commercial storage, normalisation, derivative nutrient calculations and user display.

**Malaysia Ministry of Health / MyFCD**  
Request official bulk data, edition, food and nutrient counts, raw/cooked/prepared coverage, data dictionary, update history and written commercial-use rights.

**Brazil TBCA / Colombia ICBF**  
Request official downloadable data, rights holder identity, licence terms, whether commercial app display and transformation are permitted, and any attribution or fees.

These enquiries are templates only. Do not send without explicit approval.

## 9. Proposed source strategy

### Tier 1 — evaluate first

- USDA FDC Foundation Foods and FNDDS.
- Canadian Nutrient File 2026.
- Taiwan TFDA Nutrition Information Database.
- Korean Food Composition DB 10.4.
- Swiss Food Composition Database 7.1.
- Fineli.
- UK CoFID.

These sources offer a comparatively defensible commercial rights path, subject to file-specific legal checks and actual data-quality review.

### Tier 2 — resolve rights and assess regional value

- Japan MEXT.
- EFSA and underlying national European tables.
- Australian AFCD.
- SAFOODS.
- WAFCT 2019.
- PhilFCT.
- MyFCD.
- TBCA and TCAC.
- India and Bangladesh national tables.
- China and Middle East / North Africa national tables.

### Separate product-data layer

- Manufacturer-provided nutrition labels.
- USDA Branded Foods, with its source-specific provenance.
- Open Food Facts only after explicit ODbL architecture and compliance review.

Do not merge label-derived data with analytical generic-food data as if they were equivalent.

## 10. Data model and calculation implications

If the foundation is later approved, the data model must preserve:

- Stable internal food identity and original source identifiers.
- Dataset, publisher, edition, release, file checksum and retrieval date.
- Original food name, language, synonyms and regional applicability.
- Food state, processing, edible portion and drained/undrained basis.
- Nutrient identifier, original value, unit, basis and normalised value.
- Observation method: analytical, calculated, imputed, borrowed or label-derived.
- Sample count, analytical method, range and uncertainty where available.
- Missingness / trace / below-detection semantics.
- Source licence, attribution, exclusions and permitted use for every imported record.
- Household measure, gram conversion, density and conversion provenance.
- Cooking yield and retention method with food/nutrient/state applicability.
- Calculation engine and source snapshot version used for each saved result.

Nutrient calculations must be deterministic and reproducible. An AI model must not invent nutrient values, fill missing data, select an ambiguous food record without confirmation, or silently substitute raw for cooked values.

## 11. Immediate action plan

| Sequence | Action | Deliverable | Approval boundary |
|---|---|---|---|
| 1 | Freeze candidate list and rights evidence | Versioned source register | Research only |
| 2 | Acquire public candidate files for local/offline inspection only after confirming their public terms | Dataset inventory, checksums and schemas | No production ingestion |
| 3 | Build synthetic representative food/state corpus | Coverage test specification | Research only |
| 4 | Measure food/state/nutrient coverage and overlap | Coverage and missingness report | No engine implementation |
| 5 | Complete rights review for Green candidates | Legal evidence pack and attribution register | No production use until approved |
| 6 | Obtain founder approval for enquiry drafts and authorised representative | Approved external enquiries | No sending before approval |
| 7 | Obtain written commercial permissions for Amber/Red sources | Executed permission/licence record | No use before permission |
| 8 | Present a go/no-go recommendation | Blocker B closure dossier | Founder decision required |

## 12. Blocker B closure criteria

Blocker B cannot close until all of the following are evidenced:

- A global representative food/state test corpus exists and has been reviewed.
- Coverage and nutrient completeness are measured by food group and region.
- Preparation-state mismatches and conversion gaps are quantified.
- Every proposed production source has documented rights for commercial storage, transformation, calculations, display and the intended distribution model.
- All attribution, share-alike, third-party and downstream obligations are understood and operationally implementable.
- The source priority, conflict-resolution and missing-data policy is approved.
- A clinical/product reviewer approves nutrient interpretation and uncertainty language.
- Engineering can reproduce results from immutable, versioned data snapshots.
- The founder explicitly approves the production source set and next implementation gate.

## 13. Current status and non-authorisations

**Blocker B: OPEN.**

- Candidate sources: expanded.
- Strong commercial-rights candidates: identified.
- Restricted regional datasets: identified.
- Licensing enquiry drafts: prepared in this document only.
- External enquiries: not sent.
- Licences: not obtained or accepted.
- Dataset downloads/ingestion: not performed by this work.
- Production nutrition engine: not approved.
- Production integration, migrations, PR merge and deployment: not authorised or performed.

## 14. Primary evidence and source links

### Official data and licensing sources

1. USDA FoodData Central licensing and API: https://fdc.nal.usda.gov/api-guide/
2. Canadian Nutrient File 2026 overview: https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/nutrient-data/canadian-nutrient-file-about-us.html
3. Canadian Nutrient File 2026 dataset and licence metadata: https://open.canada.ca/data/en/dataset/1b6139bd-ed7e-4043-bc28-ff00e10f3109
4. Open Government Licence – Canada: https://open.canada.ca/en/open-government-licence-canada/
5. Taiwan TFDA Nutrition Information Database: https://data.gov.tw/en/datasets/8543
6. Taiwan Open Government Data Licence v1.0: https://data.gov.tw/license
7. Korean Food Composition DB 10.4 release notice: https://www.nics.go.kr/food/kfi/notice/view?bbsSnn=41
8. Korean DB licence distinction: https://www.nics.go.kr/food/kfi/fct/fctIntro/list
9. Swiss Food Composition Database — information: https://webapp.prod.blv.foodcase-services.com/en/informations/
10. Swiss Food Composition Database — downloads: https://www.naehrwertdaten.ch/en/downloads/
11. Swiss version history: https://webapp.prod.blv.foodcase-services.com/en/versions-and-updates/
12. Fineli use and CC BY 4.0 information: https://www.helsinki.fi/en/infrastructures/climate-smart-food-and-nutrition/services/food-consumption-and-nutrient-intake
13. UK CoFID: https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid
14. Japan MEXT food-composition reuse statement: https://www.mext.go.jp/a_menu/syokuhinseibun/
15. Japan MEXT website usage policy: https://www.mext.go.jp/en/other/title01/detail01/sdetail01/1375300.htm
16. EFSA food composition: https://www.efsa.europa.eu/en/data-report/food-composition
17. SAFOODS official FAQ and reproduction permission: https://safoods.mrc.ac.za/faq.html
18. FAO/INFOODS database directory: https://www.fao.org/infoods/infoods/tables-and-databases/faoinfoods-databases/en/
19. WAFCT 2019 dataset page: https://www.fao.org/food-composition/tables-and-databases/detail/food-composition-tables/en
20. WAFCT 2019 licence statement: https://pnin.ins.ne/web/toolkits/formation-info-nutrition/1.3_Documents%20Formes%20et%20mesures/2019%20FAO%20tables%20composition.PDF
21. Philippine PhilFCT access response: https://www.foi.gov.ph/agencies/fnri/request-for-access-to-philippine-food-composition-data-flcd-dataset/
22. Open Food Facts licence guidance: https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/tutorials/license-be-on-the-legal-side/

### Evidence interpretation note

This register is a research and product-governance artifact, not a legal opinion. Official source pages and licence texts control over secondary summaries. Where official sources conflict or the exact file-level licence is unavailable, the source remains Amber, Red or Grey until written clarification is received.
