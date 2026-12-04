# USDA FoodData Central Foundation Foods — April 2026 Profile

**Profile date:** 4 December 2026, 11:34 UTC  
**Workflow:** GitHub Actions — USDA Foundation Foods 2026 profile, run #7  
**Source:** USDA Agricultural Research Service, FoodData Central  
**Archive SHA-256:** `70457ee9d9342f43bda2010318c85f04210c689fdeb9cd2da4c513b0e8dbc655`  
**Archive size:** 3,825,741 bytes  
**Licence:** CC0 1.0 Universal / public domain  
**Scope:** Read-only profile. No data imported or merged.

---

## 1. What the archive contains

The April 2026 archive contains 87,990 records in the FDC Food table and 11,776 distinct food descriptions. These are not 87,990 user-facing ingredients.

| FDC data type | Records | Interpretation |
|---|---:|---|
| Foundation food | 469 | Core Foundation Foods records |
| Sample food | 4,079 | Sample-level records |
| Sub-sample food | 75,055 | Sub-sample analytical records |
| Market acquisition | 7,577 | Acquisition metadata |
| Agricultural acquisition | 810 | Acquisition metadata |
| **Total** | **87,990** | Mixed food and analytical metadata records |

The 469 `foundation_food` entries are the appropriate denominator for evaluating direct user-facing Foundation Foods coverage. Sample and sub-sample records provide analytical context and must not be presented as separate canonical foods without an explicit identity model.

## 2. Core Foundation Foods nutrient coverage

Coverage below is measured against the 469 core `foundation_food` records, not all sample/sub-sample rows.

| Nutrient | Core foods with value | Coverage |
|---|---:|---:|
| Sodium | 403 / 469 | 85.93% |
| Potassium | 439 / 469 | 93.60% |
| Total fat | 413 / 469 | 88.06% |
| Saturated fat | 152 / 469 | 32.41% |
| Dietary fibre | 241 / 469 | 51.39% |
| Energy (kcal) | 135 / 469 | 28.78% |
| Energy (kJ) | 135 / 469 | 28.78% |
| Protein | 425 / 469 | 90.62% |

The archive contains 477 nutrient definitions. The profile found 18,462 non-empty rows across the seven target nutrient families and the two energy units. Most reported nutrient rows have one data point. The required nutrient rows in this snapshot use derivation ID 1; the derivation lookup must be reviewed before classifying that code as an accepted source-quality class.

## 3. Interpretation

1. Foundation Foods is a useful newer analytical supplement for specific foods, particularly sodium, potassium, total fat and protein.
2. It is not broad enough to serve as Ahuva's sole food-composition source.
3. Saturated-fat, fibre and energy coverage within the 469 core Foundation Foods records is low.
4. The sample and sub-sample records must be treated as evidence/provenance, not as separate foods for the user to select.
5. The FDC derivation lookup and food identity/preparation-state mapping must be validated before use.

## 4. Decision

Keep Foundation Foods as a **supplementary analytical source**, not the primary catalogue. Use SR Legacy as a historical lineage/supplement reference where appropriate, and continue evaluating regional food-composition tables. Preserve source versions, derivation codes, sample counts and food-state metadata. Do not merge Foundation, SR Legacy and CNF values into one unqualified nutrient record.

**Current status:** Read-only profile succeeded (workflow run #7). No data ingestion, source merge, database migration or Production write occurred.
