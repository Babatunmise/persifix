# Canadian Nutrient File 2026 — Coverage and Provenance Profile

**Profile date:** 4 December 2026, 11:18 UTC  
**Source:** Health Canada, Canadian Nutrient File 2026  
**Dataset record:** https://open.canada.ca/data/en/dataset/1b6139bd-ed7e-4043-bc28-ff00e10f3109  
**Profile workflow:** GitHub Actions — CNF 2026 source profile, run #6  
**Archive SHA-256:** `f5faad8977ee6bbdd9d69c8649077cacd87d8658ad200509a4047db1e29edcdd`  
**Archive size:** 26,656,195 bytes  
**Scope:** Read-only source assessment. No dataset ingestion, database write or production change.

---

## 1. Dataset structure

| Measure | Result |
|---|---:|
| Food records | 5,993 |
| Nutrient definitions | 173 |
| Nutrient amount rows | 565,409 |
| Measure-weight rows | 29,868 |
| Measure-type records | 3 |
| Measure-name records | 1,494 |
| Food records with USDA NDB code | 4,798 |
| Distinct USDA NDB codes | 4,622 |
| Food groups | 23 |
| Food-source descriptions | 16 |
| Nutrient-source descriptions | 21 |
| Unknown nutrient-source descriptions | 0 |
| Food records with French name | 5,993 |
| English alternate descriptions | 1,384 |
| French alternate descriptions | 2,259 |
| Nutrient record update-date range | 1997-05-01 to 2026-02-11 |

The archive contains all nine CSV tables: `Food_Name.csv`, `Food_Source.csv`, `CNF_Food_Group.csv`, `Nutrient_Amount.csv`, `Nutrient_Name.csv`, `Nutrient_Source.csv`, `Measure_Weight_Conversion.csv`, `Measure_Type.csv`, and `Measure_Name.csv`.

Food-source distribution includes 3,529 records based on USDA data with no changes, 1,019 from the CNF Sampling and Analysis Program (SNAP-CAN), and 212 identified as traditional foods. Of the USDA-no-change foods, 3,505 have a USDA NDB code. Overall, 4,798 food records have a USDA NDB code (4,622 distinct codes), creating a practical linkage path to USDA SR Legacy that still requires version and record-level reconciliation. CNF remains a Canadian reference with a substantial inherited USDA component, not a globally exhaustive food catalogue.

## 2. Required nutrient coverage

Coverage is measured by unique food records with a non-empty nutrient amount. “Nonblocked-source coverage” excludes source classes that Sanctos currently refuses to use for exact totals: assumed-zero, provisional, industry-undocumented and survey-only. It still includes external references, label declarations, literature-derived and regulatory-adjusted values; therefore it is a screening metric, **not clinical acceptance or high-confidence coverage**.

| Nutrient | Foods with any value | All-value coverage | Foods with nonblocked source | Nonblocked-source coverage |
|---|---:|---:|---:|---:|
| Sodium | 5,950 / 5,993 | 99.28% | 5,829 | 97.26% |
| Potassium | 5,835 / 5,993 | 97.36% | 5,721 | 95.46% |
| Total fat | 5,993 / 5,993 | 100.00% | 5,854 | 97.68% |
| Saturated fat | 5,767 / 5,993 | 96.23% | 5,488 | 91.57% |
| Dietary fibre | 5,774 / 5,993 | 96.35% | 4,209 | 70.23% |
| Energy (kcal) | 5,993 / 5,993 | 100.00% | 5,923 | 98.83% |
| Protein | 5,993 / 5,993 | 100.00% | 5,863 | 97.83% |

**Key finding:** Dietary-fibre coverage falls to 70.23% when assumed-zero, provisional, industry-undocumented and survey-only values are excluded. This is a material limitation for cardiovascular nutrition support. CNF 2026 alone is not sufficient for all Ahuva nutrition needs.

## 3. Nutrient-source provenance

The source file contains 21 distinct detailed descriptions, not just six generic source labels. The adapter maps all 21 exact descriptions into canonical provenance classes while preserving the original source code and description.

| Canonical class | Rows | Share |
|---|---:|---:|
| External reference (mainly “No change from USDA”) | 313,383 | 55.43% |
| Assumed zero | 65,887 | 11.65% |
| Analytical | 86,348 | 15.27% |
| Calculated | 59,074 | 10.45% |
| Imputed | 13,991 | 2.47% |
| Calculated from recipe | 12,386 | 2.19% |
| Literature-derived | 4,174 | 0.74% |
| Provisional | 3,798 | 0.67% |
| Industry documentation incomplete | 2,396 | 0.42% |
| Survey legacy / survey-only | 1,704 | 0.30% |
| Regulatory adjusted | 1,447 | 0.26% |
| Label declared | 821 | 0.15% |
| **Total** | **565,409** | **100.00%** |

**External-reference dependency:** 313,311 nutrient rows are marked “No change from USDA”. The specific USDA source version is not established by this profile. Before treating these values as high-confidence, map their food identifiers to the underlying USDA source/version and retain that lineage.

**Assumed-zero dependency:** 65,887 rows (11.65%) are explicitly assumed zero. They must not be silently treated as measured zero. The current Pot Math implementation marks such totals incomplete.

## 4. Current deterministic handling

The current Ahuva data contract and Pot Math implementation:
- Preserve the exact source description, source code, observations, standard error and source update date.
- Map all 21 CNF source descriptions; unknown descriptions are rejected.
- Block exact totals for assumed-zero, provisional, industry-undocumented and survey-only source classes.
- Permit external-reference values only with an explicit `external_reference` quality label.
- Permit label-declared, literature-derived and regulatory-adjusted values only with a `derived_or_estimated` quality label.
- Preserve analytical, imputed, calculated and calculated-from-recipe provenance.
- Treat a missing food/nutrient record as missing, never as zero.

These are deterministic safeguards, not clinical validation. Cardiovascular Guidance must account for the quality label and must not present estimated or inherited values as laboratory certainty.

## 5. Decisions and next steps

1. **Do not reject CNF 2026 wholesale.** It is a useful Canadian regional source with verified commercial reuse conditions and strong sodium/potassium coverage.
2. **Do not treat it as the sole nutrition source.** The fibre gap and high USDA-inherited share require supplementary sources and lineage review.
3. Evaluate USDA FoodData Central Foundation Foods and FNDDS, including matching the CNF “No change from USDA” records to the underlying USDA source where possible.
4. Evaluate selected regional FAO/INFOODS tables one by one; no blanket licence or global coverage assumption.
5. Profile coverage and source quality by preparation state, food group, cuisine-relevant ingredients and regional alias.
6. Only after review, approve a versioned ingestion manifest and database design.

**Current status:** Dataset licence conditions verified; bulk archive downloaded and profiled; source mapping and quality safeguards implemented in code and passing tests. Dataset not imported. No migration, database write, Production change or nutrition-guidance acceptance has occurred.
