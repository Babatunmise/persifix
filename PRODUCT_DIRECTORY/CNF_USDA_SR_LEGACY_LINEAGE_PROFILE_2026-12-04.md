# CNF 2026 ↔ USDA FoodData Central SR Legacy — Lineage Profile

**Profile date:** 4 December 2026, 11:27 UTC  
**Workflow:** GitHub Actions — CNF to USDA SR Legacy lineage profile, run #4  
**Scope:** Read-only source matching and nutrient availability comparison. No data imported or merged.

## 1. Source snapshots

| Source | Version | Archive size | SHA-256 |
|---|---|---:|---|
| Health Canada CNF | 2026 | 26,656,195 bytes | `f5faad8977ee6bbdd9d69c8649077cacd87d8658ad200509a4047db1e29edcdd` |
| USDA FoodData Central SR Legacy | April 2018 final | 6,074,592 bytes | `b80817294b8850530aaedf2e515c02593b1824f763a0ff356e5c2081643e6fd0` |

USDA identifies SR Legacy as the final April 2018 release; it is no longer updated. FDC data are public domain under CC0 1.0 Universal. A matching NDB number is a lineage candidate, not proof that the food form, preparation state, sampling or source version is identical.

## 2. NDB code matching

| Measure | Result |
|---|---:|
| CNF food records | 5,993 |
| CNF records with a non-empty raw USDA NDB field | 4,798 |
| Distinct non-empty raw NDB field values | 4,622 |
| Valid normalized numeric NDB codes | 4,619 |
| Distinct NDB codes found in SR Legacy | 4,448 |
| CNF food records matched to an SR Legacy record | 4,615 |
| SR Legacy food records with NDB number | 7,793 |

The initial raw-field count includes values that do not normalize to a valid numeric NDB code. The 4,619 normalized codes are the correct set for this comparison. The 4,448 matched codes cover 4,615 CNF food records because some CNF food records share an NDB code.

## 3. Potential nutrient supplementation

For each nutrient, the comparison identifies CNF foods that either lack a value or have a value from a source class currently blocked for exact totals, then checks whether the matching SR Legacy food has that nutrient.

| Nutrient | CNF foods missing or blocked | With SR Legacy food match | With SR Legacy nutrient value |
|---|---:|---:|---:|
| Sodium | 164 | 33 | 4 |
| Potassium | 272 | 60 | 5 |
| Total fat | 139 | 2 | 2 |
| Saturated fat | 505 | 289 | 137 |
| Dietary fibre | 1,784 | 1,277 | 1,067 |
| Energy | 70 | 2 | 2 |
| Protein | 130 | 2 | 2 |

**Important:** The 1,067 possible fibre matches are a promising candidate for addressing the CNF fibre gap, but they are not yet approved replacement values. They require record-level food identity, food form, preparation state, nutrient basis and source provenance checks. Do not merge or substitute them automatically. SR Legacy is a historical 2018 dataset.

## 4. Interpretation

1. CNF's “No change from USDA” provenance can often be traced through NDB codes: 4,448 distinct codes match SR Legacy.
2. This does not prove every CNF value is identical to SR Legacy or that the same preparation state applies. The underlying source version and record must be checked.
3. SR Legacy may provide supplementary fibre and saturated-fat values where CNF is missing or currently blocked, but the candidate matches must be reviewed individually or under a documented deterministic matching policy.
4. The potential fibre coverage improvement is material, but must not be stated as achieved until validation and source-quality acceptance are complete.
5. Do not overwrite CNF source values. Keep each source record and its provenance separately, and resolve the canonical food identity to one or more source observations.

## 5. Next actions

- Add an explicit NDB-number lineage mapping to the source registry.
- Validate the 1,067 fibre candidates and 137 saturated-fat candidates by food identity and preparation state.
- Review FDC Foundation Foods (April 2026) as a newer analytical source for relevant foods; it is much smaller than SR Legacy.
- Review FNDDS 2021–2023 only where survey foods are relevant; it is not a substitute for raw-ingredient composition.
- Establish deterministic source-precedence and conflict-resolution rules before ingestion.

**Current status:** The read-only matching script and workflow succeeded. This establishes candidate lineage and potential supplementation only. No source values were merged, no CNF values were replaced, and no database migration or Production write occurred.
