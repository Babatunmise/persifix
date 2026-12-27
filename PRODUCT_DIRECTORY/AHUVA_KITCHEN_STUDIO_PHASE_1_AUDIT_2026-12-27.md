# Ahuva Kitchen Studio — Phase 1 initial audit checkpoint

**Date:** 27 December 2026  
**Status:** Initial evidence gathered; Phase 1 remains IN PROGRESS.  
**Scope:** Read-only audit. No application code, database schema, data, provider configuration, flags, deployments or production settings were changed.

## 1. Repository and branch lineage

- Repository: `Babatunmise/persifix`; default branch: `main`.
- Current Kitchen Studio V2 branch: `feature/ahuva-kitchen-studio-v2`, head `b35b366387506d52fac1d6878816cbae0a2b00d9`; PR #18 remains open and draft.
- AI foundation branch: `feature/ahuva-ai-foundation-v1`, head `276886489377df65beef11601b054b33e1aee8b4`; PR #19 remains open and draft.
- PR #19 descends from the earlier PR #18 code lineage and adds a stricter AI response contract, tests and documentation. PR #18 has three subsequent documentation-only commits after the common base.
- Both branches have Vercel Preview deployments in READY state:
  - V2: https://persifix-o9khiv0tm-babatunmises-projects.vercel.app
  - AI foundation: https://persifix-8p5fy6ngk-babatunmises-projects.vercel.app
- Canonical implementation branch is NOT YET SELECTED. Do not merge or create another implementation branch until lineage and Preview behaviour are reconciled.

## 2. Current UI journey versus final approved journey

### Current source-code journey (AI foundation branch)

Meal → optional AI understanding/review → ingredients → clarification → quantity context → multi-page workspace.

The current UI still includes preparation review, a separate quantity step, and workspace destinations such as guidance, ingredients, shopping list, cooking sequence and notes. Meal understanding is a separate consent-gated button, not automatically invoked from the initial prompt. Drafts are saved in browser localStorage; the component does not currently persist the Kitchen Studio meal flow to Supabase.

### Final founder-approved journey

1. “What do you want to cook today?” — AI understands the meal from this first step.
2. User enters available ingredients.
3. AI asks only material clarifying questions.
4. One visually rich meal-intelligence panel opens.

The current UI does not yet implement this final flow. The AI route and response contract are reusable foundations, not a finished experience.

## 3. AI and DeepSeek

- PR #19 contains a structured DeepSeek cooking-assistant route and response contract.
- Its Preview environment has the global external-AI approval and cooking-assistance Preview gate enabled. The user still has to provide per-request consent.
- Meal understanding uses separate gates: `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED` and `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_AI_ENABLED`. These were not present in the branch-scoped Preview environment inspected for `feature/ahuva-ai-foundation-v1`; therefore first-screen AI meal understanding is not enabled by that branch's current configuration.
- No DeepSeek request was made during this audit. Do not change gates or make provider requests as part of the audit.

## 4. Nutrition code foundations

Reusable code exists:
- A source-attributed food-composition record validation contract.
- A source adapter contract.
- Deterministic nutrient arithmetic (`calculateMealNutrients`) that requires an explicitly matched source-backed food record and known edible mass in grams.
- Food identity and exact food-record matching contracts.
- Unit definitions and unit-conversion foundations.

Important limitations:
- The V2 Kitchen Studio UI and cooking-assistant route do not currently connect these nutrition components into a user-facing meal assessment.
- The deterministic calculator does not identify foods, resolve quantities or perform household-measure conversion.
- The current food-reference source registry in the V2 branch documents FoodOn and the FAO/INFOODS directory; it does not contain the Canadian Nutrient File source registration or a visible CNF ingestion pipeline.
- Recipe template entries have commercial-use rights marked not cleared. Do not use them as production recipe content.

## 5. Isolated Gate B nutrition database

The active Preview database is `ahuva-gate-b-disposable` (ACTIVE_HEALTHY). The separate `sanctoss` project is INACTIVE and was not restored or modified.

Read-only inspection of the Gate B database found:
- One source record: Health Canada, Canadian Nutrient File 2026; source row records review approved, import completed, storage and redistribution permitted.
- 5,993 food records and 38,887 nutrient observations.
- Seven nutrients: energy, protein, total fat, saturated fat, dietary fibre, potassium and sodium.
- All 5,993 imported food rows are marked verified; 2,681 have no preparation state.
- No food aliases and no food-specific portion rows are loaded.
- Ten unit definitions, sixteen unit aliases and eight generic unit conversions. These conversions cover SI mass/volume and US customary volume definitions; they do not convert a specific food's cup/spoon measure into edible grams.
- No region codes or scientific names are populated in the imported food rows.
- The food catalogue is Canadian in origin and does not establish global coverage. A preliminary term scan finds some entries for cassava, yam, plantain, okra, millet, sorghum and palm oil, but this does not establish that Nigerian/West African food variants or preparation states are adequately represented.
- Nutrition tables, foods, sources and calculations are represented in the schema. Nutrition calculation history is currently empty in the isolated database.

This is a meaningful existing foundation and should be preserved pending validation. It is not yet a production-ready global food and measurement system. The recorded source approval is specific to this isolated database/source record; it is not a blanket approval of all future data sources or production release.

## 6. Supabase schema and security snapshot

- The isolated Gate B project has 14 recorded migrations and 33 listed public/private tables.
- RLS is enabled on all listed tables; public tables have policies. Policy expressions and ownership boundaries still require review.
- The project has a Supabase security warning: leaked-password protection is disabled.
- The main `sanctoss` project is INACTIVE. No attempt was made to restore it.
- The active Kitchen Studio V2 component uses localStorage for drafts; its source does not currently use Supabase table queries for meal-session persistence.

## 7. CI and Preview evidence

- PR #18 latest branch checks passed the Ahuva tests, ESLint, TypeScript and Next.js production build.
- PR #19 latest validation checks passed tests, lint and type-check; its Vercel Preview deployment is READY.
- Both Preview deployments being READY proves deployment build status only. It does not prove authenticated browser/mobile usability, correctness of the final four-step experience, nutrition calculation integration or founder acceptance.
- No authenticated end-to-end browser/mobile walkthrough was performed during this initial checkpoint.

## 8. Preliminary reuse / gap / replace assessment

| Component | Preliminary status | Evidence / next action |
|---|---|---|
| Repository and feature lineage | Needs decision | PR #18 and #19 are open drafts; select canonical base only after reconciliation. |
| Meal/ingredient parsing | Reuse and adapt | Existing free-text parsing and AI contract; change sequence to final flow. |
| First-screen AI understanding | Repair / reconfigure | Separate gate and client flag absent on AI foundation Preview. |
| Clarification logic | Reuse and simplify | Keep only materially relevant questions, after ingredient capture. |
| Multi-page cooking workspace | Replace in final experience | Remove obsolete workflow destinations from the final user journey; do not delete legacy code until dependency review. |
| DeepSeek response contract | Reuse and adapt | Structured contract exists; replace cooking-instruction output with explanation of validated meal intelligence. |
| CNF 2026 food records | Preserve and validate | 5,993 records and 38,887 observations in isolated DB. Verify source snapshot, import reproducibility and regional coverage. |
| Food aliases and regional mapping | Missing | No aliases loaded; design reviewed regional aliases and ambiguity handling. |
| Food-specific household portions | Missing | Portion table empty; generic unit conversions are insufficient. |
| Deterministic nutrient arithmetic | Reuse and integrate | Pure calculator exists but requires known edible grams and validated food records. |
| Meal aggregation / nutrition panel | Missing from current UI | No end-to-end integration or Spotify-Wrapped-style result panel. |
| Personal requirement engine | Not yet verified | Profile schema exists; no verified end-to-end target calculation or comparison in current Kitchen Studio journey. |
| Supabase persistence | Existing schema, integration unverified | Broad tables exist in Gate B; current UI drafts use localStorage. |
| Safety / RLS | Partially present | RLS enabled and policies exist; review policy expressions, data flows and clinical safety before release. |
| Automated tests | Reuse, extend | CI is green on relevant branches; add final-flow and real-data integration tests. |
| Preview | Available, not accepted | Both branches READY; authenticated end-to-end founder review remains outstanding. |

## 9. Remaining Phase 1 work

- Reconcile branch ancestry and select the clean canonical starting point.
- Inspect the full UI and Preview behaviour on an authenticated session, without changing provider settings or sending user meal data.
- Review profile/personalisation code and establish what is implemented versus only represented in schema.
- Review RLS policy expressions and the disposable database migration lineage.
- Trace CNF import reproducibility, source attribution/licence documentation and source-to-row provenance.
- Verify whether the nutrition calculator, food identity matching and source records can be called together safely; identify all missing adapters and integration points.
- Review tests, error states, rate limits and known defects against the final four-step experience.
- Produce the final reuse / gap / replace matrix and smallest implementation sequence.

## Governance

This report is an initial audit checkpoint, not Phase 1 completion or implementation approval. No code, schema, data, provider configuration, external processing, spending, merge, deployment or release was changed or authorised by this audit.


## 10. Additional audit findings — schema lineage and personalisation

### Migration lineage discrepancy
- The isolated Gate B database reports 14 applied migrations, including Ahuva schema, CNF import tracking, unit catalog, nutrition canonical units and food-portion support.
- The relevant GitHub branches inspected (V2, AI foundation, Stage 1 and the nutrition-data audit branch) contain only one tracked SQL migration file: the HEP-002 rate-limit hardening migration.
- Therefore the current database schema history is not fully represented by migration files in the inspected application branches. The schema cannot safely be recreated or promoted from the current repository snapshot alone. Recover and version the exact migration history before any schema work or release.

### Profile and personalisation
- Gate B has a profile table with date of birth, gender, height, weight and user-stated goals, plus Ahuva preference and constraint tables.
- The current Ahuva source tree has no verified personal-requirement/target calculation engine, and the Kitchen Studio component does not use profile records to generate meal targets.
- Personalised nutrient comparisons should therefore be treated as not implemented, not as a feature to expose in the first build until validated rules and consent are designed.

### RLS and Supabase warning
- Reviewed key policy expressions: profiles, cooking sessions, session ingredients, user preferences, constraints and nutrition calculations use authenticated owner checks; nutrition-source and nutrient reads are gated by source approval; food catalogue reads are authenticated.
- This is a positive starting point, not a complete security sign-off. Review every policy and any server-side privileged path before release.
- Supabase's security advisor reports leaked-password protection disabled on the isolated Gate B project.

### Branch recommendation (not an approval)
- PR #19 / `feature/ahuva-ai-foundation-v1` is the stronger candidate starting point for further review because it contains the V2 UI lineage plus the newer structured AI contract and tests.
- It has diverged from the latest PR #18 head by 49 commits ahead and 3 behind; the three commits unique to PR #18 are documentation-only. Do not merge or retarget automatically. Reconcile the product-directory documentation and obtain founder approval before selecting the canonical branch.


## 11. Expanded branch and migration-history investigation — 27 December 2026

### Repository-wide migration scan
- Expanded the read-only scan beyond PR #18 and PR #19 to eight additional Ahuva branches: `docs/ahuva-nutrition-data-audit`, `ahuva/global-food-alias-foundation`, `feature/ahuva-definitive-realignment`, `spike/ahuva-nutrition-integrity`, `feature/ahuva-stage-1`, `ahuva/phase-1-short-term-cooking`, `feat/ahuva-cooking-intelligence` and `feat/ahuva-definitive-cooking`.
- Each inspected branch tree contains exactly one tracked SQL migration under `supabase/migrations/`: `20261119174222_hep_002_server_controlled_rate_limits.sql`. The file has the same blob SHA across the branches.
- GitHub's commit history for `supabase/migrations` returns only one commit affecting that path (the HEP-002 hardening commit on 24 November 2026). Commit searches for the Gate B migration names `ahuva_schema_v1_1_0_gate_b_validation` and `ahuva_cnf_2026_user_defined_food_portions` return no matching commits.
- This establishes that the applied Gate B schema history is absent from the inspected repository migration history. It does not establish whether the migrations were applied manually, generated elsewhere, or lost from another source.

### Exact Gate B migration ledger
The active isolated Gate B database reports these 14 applied migrations:

| Version | Name |
|---|---|
| 20261125014438 | ahuva_schema_v1_1_0_gate_b_validation |
| 20261125095653 | ahuva_cooking_preview_rate_limit_bootstrap |
| 20261125100939 | preview_profiles_table_parity |
| 20261205110232 | ahuva_cooking_persistence_and_cnf_provenance |
| 20261205110346 | ahuva_kitchen_unit_catalog |
| 20261205110435 | ahuva_saved_recipe_cooking_session_source |
| 20261205110511 | ahuva_owner_scoped_writes_rls |
| 20261205111018 | ahuva_cnf_import_tracking |
| 20261205111632 | ahuva_remove_unused_pg_net |
| 20261205112015 | ahuva_cnf_nutrient_canonical_units |
| 20261205113502 | ahuva_grocery_list_and_pantry_completion |
| 20261205113901 | ahuva_grocery_privilege_hardening |
| 20261205114010 | ahuva_grocery_privilege_hardening |
| 20261205115535 | ahuva_cnf_2026_user_defined_food_portions |

The database ledger supplies migration versions and names, not the original SQL definitions. Do not treat this ledger alone as enough to recreate or safely promote the schema.

### CNF ingestion and provenance trace
- The current application source registry in the AI-foundation branch lists FoodOn and the FAO/INFOODS directory only. Its comments explicitly state that these entries document source status and do not load or publish data; the FAO/INFOODS directory is discovery metadata, not an ingestible composition dataset.
- The food import module inspected is a FoodOn ontology-to-review-candidate mapper and validator. It does not implement the Canadian Nutrient File ingestion pipeline.
- The committed food-composition source review dated 1 December 2026 says no source was selected or approved for ingestion; it treats USDA FoodData Central as a limited pilot candidate and identifies FAO/INFOODS commercial rights as unresolved.
- This conflicts with the Gate B database's Canadian Nutrient File 2026 source row, which is marked approved/import completed with storage and redistribution permitted. The row is evidence of a database status record, but the source package, exact licence evidence, import script, source file checksum, transformation steps and reproducible import run have not been located in the inspected repository.
- Consequently, the 5,993 CNF records and 38,887 nutrient observations are an existing database asset, but their reproducibility and release-level rights evidence remain unverified. Do not ingest more data, redistribute it, or treat it as a production-approved source until those artefacts are recovered and reviewed.

### Updated audit conclusion
The migration gap is now confirmed across the expanded branch sample, not merely the two PR branches. The CNF import lineage is also unresolved: the database contains imported CNF data, but the current source registry/import code and committed source review do not document that ingestion. Preserve the isolated database as an audit/reference environment; do not modify it. The next technical step is to locate the original migration SQL and CNF import package from their source of creation, then reconcile them against the live Gate B schema and provenance records. If originals cannot be recovered, prepare a reviewed schema-reconstruction and provenance-recovery plan; do not silently generate replacement migrations or infer licensing.


## 12. CNF record-quality and rights evidence — 27 December 2026

### Direct Gate B coverage checks
Read-only SQL checks against the isolated Gate B database returned:
- 5,993 food records, all marked `verified`.
- 2,681 / 5,993 food records (44.7%) have no preparation state.
- All 5,993 food records have no populated region code and no scientific name.
- 5,929 foods have at least one nutrient observation; 64 food records have none.
- 38,887 nutrient observations across seven nutrient types.
- 17,696 / 38,887 nutrient observations (45.5%) have no preparation state.
- Every nutrient observation has an availability value and source-record identifier populated.
- Food aliases: 0 rows. Food-specific portions: 0 rows.
- The source record says 0 portion rows were imported.

### CNF source record metadata
The single `ahuva_nutrition_sources` row records:
- Provider: Health Canada; dataset: Canadian Nutrient File; version: 2026; jurisdiction: Canada.
- Licence name: Open Government Licence – Canada; CNF copyright guidance applies.
- Licence URL: https://open.canada.ca/en/open-government-licence-canada/
- Storage and redistribution flags: true; review status: approved; import status: completed.
- Import counts: 5,993 foods; 38,887 nutrient observations; 0 portions.
- Source-file SHA-256 recorded in the database: `f5faad8977ee6bbdd9d69c8649077cacd87d8658ad200509a4047db1e29edcdd`.
- Retrieved timestamp: 5 December 2026; import timestamp: 5 December 2026.

The source checksum is a useful provenance anchor, but the downloaded source file is not yet located, so the checksum has not been independently verified. The import script, exact source archive, transformation log and reproducible run are still missing from the inspected repository.

### Official rights and use guidance
- Health Canada's CNF user guide says the CNF may be used for commercial and non-commercial purposes without further permission. It requires due diligence on accuracy, attribution to Health Canada, an as-is/no-warranty notice, no suggestion of Health Canada endorsement, and recognition that the CNF is a reference tool rather than medical advice. It also says nutrient values must not be modified, while allowing expression in serving sizes other than the 100 g basis. Source: https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/nutrient-data/canadian-nutrient-file-compilation-canadian-food-composition-data-users-guide.html
- The Open Government Licence – Canada grants worldwide, royalty-free, perpetual, non-exclusive rights including commercial use, while requiring attribution and excluding third-party rights the provider is not authorised to license. Source: https://open.canada.ca/en/open-government-licence-canada/
- Health Canada's CNF overview describes CNF as a Canadian food-composition database, with 5,993 foods and up to 173 nutrients in the dataset. Source: https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/nutrient-data/canadian-nutrient-file-about-us.html

Rights assessment is therefore more favourable than the earlier audit could establish: official guidance supports commercial use of CNF with conditions. Still retain the exact 2026 source package and confirm whether any individual source records or embedded third-party components carry separate rights. The imported seven-nutrient subset is materially narrower than the full CNF dataset.

### Updated data-readiness conclusion
The CNF data can remain a useful, source-attributed Canadian reference layer, but it is not ready to power unqualified global meal assessments. The verified status on every food row is too broad given the missing preparation metadata, 64 foods without nutrient observations, no regional identifiers, no aliases and no household portions. Treat matching confidence and completeness explicitly; do not infer preparation state or claim Nigerian/West African coverage from this dataset alone.


## 13. Recovered CNF importer and partial migration lineage — correction (27 December 2026)

### Previously uninspected source branch
The expanded branch inventory located `feat/ahuva-kitchen-studio-completion` (head `7f4287cc5aa612d5510d48a8fc9c4efe9ae9a139`). This branch is substantially diverged from PR #19 / `feature/ahuva-ai-foundation-v1`: 214 commits ahead and 343 behind, with a different merge base. It is a source-artifact reference, not a safe merge or canonical-branch candidate.

It contains:
- `scripts/profile_cnf_2026.py`: downloads and profiles the official CNF 2026 archive, including nutrient source quality, coverage and candidate user-defined household measures.
- `scripts/import_cnf_2026.py`: imports a fixed, hash-pinned CNF snapshot through a GitHub OIDC-gated Supabase Edge Function.
- `supabase/functions/cnf-2026-import/index.ts`: validates the GitHub workflow identity, expected archive hash, source approval, food/nutrient fields and batch limits before privileged writes.
- Seven Ahuva migration files in addition to the unrelated HEP-002 migration. Four Ahuva migrations match Gate B ledger names and timestamps exactly; four further files have the same migration names as Gate B entries but different timestamps. These near-matches require SQL-level reconciliation, not assumption of equivalence.

### CNF import chain now located
- The profile script contains the official CNF 2026 download URL and the importer pins the expected SHA-256 to `f5faad8977ee6bbdd9d69c8649077cacd87d8658ad200509a4047db1e29edcdd`, matching the checksum stored in Gate B's source row.
- The Edge Function accepts only the specified GitHub repository, branch and workflow identity, and checks the same expected archive hash before import. The import workflow is therefore materially more reproducible than the previous inspection suggested.
- The importer maps seven nutrients (protein, total fat, energy, dietary fibre, potassium, sodium and saturated fat), preserves source value units and stores values on a 100 g edible-food basis. It excludes specified blocked source-quality classes and selects the highest-ranked non-blocked source class per food/nutrient.
- It does not import CNF household measure/portion rows, despite the profile script analysing eligible user-defined measure weights. It also does not import aliases. It sets region code to null and marks food rows `verified`, while preparation-state inference may remain null when the food description is ambiguous.
- The live database confirms the final canonical units: protein/fat/fibre/saturated fat in g, energy in kcal, sodium/potassium in mg. Imported observation units match those canonical units in the rows inspected; every observation uses 100 g basis.
- The archive itself is not committed in GitHub and the checksum has not been independently re-computed in this audit. The public download URL, importer, expected hash and database source record now provide a traceable recovery path.

### Applied migration reconciliation — updated result
Gate B's 14 applied Ahuva migration records are not entirely absent from GitHub:
- The baseline schema SQL is recoverable as `docs/ahuva/AHUVA-002-schema-v1.1.0.sql` on `feature/ahuva-definitive-realignment`; the Gate B validation report records that exact blob as the source used for the first disposable schema execution.
- Four subsequent migration files on `feat/ahuva-kitchen-studio-completion` match Gate B's recorded names and timestamps exactly: cooking persistence/CNF provenance, unit catalog, saved-recipe session source, and owner-scoped writes/RLS.
- Four further files are plausible counterparts by migration name but have timestamps different from Gate B's ledger: CNF import tracking, removal of unused pg_net, grocery/pantry completion and grocery privilege hardening. Their SQL must be compared against the applied state before they can be considered recovered.
- Five applied migration definitions remain unlocated in the inspected repository: preview rate-limit bootstrap, preview profile parity, CNF canonical nutrient units, the second grocery privilege-hardening entry, and CNF user-defined food portions.
- The old Gate B validation report is dated 25 November and predates the 5 December migrations. Its statements that only three Ahuva functions existed and no session/pantry operations were supplied are not current-state descriptions.

### Current Gate B function, grant and policy snapshot
Read-only inspection of the live database found seven Ahuva functions:
- Consent revision assignment, consent recording and consent validation are SECURITY DEFINER, but their execute grants are restricted to `service_role`; neither `anon` nor `authenticated` can execute them directly.
- Cooking-session save, pantry upsert, pantry delete and grocery completion are SECURITY INVOKER.
- `ahuva_save_cooking_session` checks the expected current revision when updating a session. However, authenticated users also have direct INSERT and UPDATE grants on `ahuva_cooking_sessions`, including UPDATE on `revision` and `plan_snapshot`; the owner UPDATE policy does not enforce compare-and-swap. Direct table writes can therefore bypass the function's revision check. This is an unresolved consistency risk.
- `ahuva_session_mutations` grants authenticated users SELECT only; service_role can insert. No trigger was found on the session mutation table to validate a mutation's base revision against the parent session.
- Pantry rows have owner-scoped authenticated INSERT/UPDATE/DELETE grants. The only pantry delete function deletes one selected item; no consent-withdrawal cleanup function or trigger was found. The original pantry-retention-on-withdrawal failure remains unresolved.
- Current Supabase security issues report leaked-password protection disabled; no other warning-level security issue was returned in the latest advisor query.

### Revised executive conclusion
The CNF import pipeline and part of the migration lineage have been recovered from an older, divergent branch. The prior statement that the import pipeline was not located is superseded. Do not merge that branch wholesale. Preserve its source scripts and migrations as recovery references, reconcile every applied migration against the live Gate B schema, and recover the five missing migration definitions. The current database is more advanced than the November 25 Gate B report, but direct session writes can bypass revision CAS and consent withdrawal does not automatically clean pantry data. These are open backend correctness/privacy issues, not proof that the new four-step Kitchen Studio UI is implemented.


## 14. AI understanding and nutrition-engine integration audit — 27 December 2026

### PR #19 meal-understanding path
Inspected:
- `src/app/api/kitchen/understand/route.ts` (blob `f1a7c15ddb3fc48d74ac976661bb29f98411b625`)
- `src/components/AhuvaKitchenStudio.tsx` (PR #19)
- `src/app/api/kitchen/assist/route.ts`
- `src/lib/ahuva/cooking-assistant-contract.mjs` (blob `3f7366c705c91d63b7f2bd9183c764e62595f96e`)

Findings:
- The first-screen meal form does not automatically call AI. Its `start()` handler uses local `identifyPreparations()` and moves the user to the ingredient stage. The DeepSeek understanding action is separate, consent-gated and dependent on the client Preview flag.
- The understanding endpoint asks DeepSeek to identify 1–8 distinct preparations and return a short reflection plus selective boundary ambiguities. It explicitly forbids ingredient invention, quantities, nutrition values, health claims and cooking methods. It does not produce ingredient-level nutrition or cardiovascular analysis.
- The endpoint requires authentication and explicit consent, rate-limits requests, redacts direct identifiers, blocks detected sensitive cooking/medical context, uses a request-scoped random UUID rather than the Sanctos account ID, disables model thinking, and validates structured JSON. It is separately gated by environment flags and a DeepSeek API key.
- The existing cooking-assistant response contract is a presentation contract, not a factual evidence engine. Its restricted-output rules reject cardiovascular/health claims, nutrient quantities and food-safety claims; it also rejects unverified quantities, times and temperatures. This protects users from unsupported claims but means the approved product experience cannot be delivered by the current contract unchanged.
- Some existing ingredient suggestions are local regex/category heuristics in the UI, not source-backed nutritional facts. They should not be presented as verified meal intelligence.
- The UI remains a multi-stage meal/review/ingredients/clarification/quantity/workspace flow with several cooking-workspace pages. This is not the approved meal → ingredients → material clarification → single meal-intelligence panel.

### Recovered deterministic nutrition engine
Inspected on `feat/ahuva-kitchen-studio-completion`:
- `src/app/api/kitchen/nutrition/calculate/route.ts` (blob `d1d7a40d23bf0bdfa464967e5008a63fbd65fa50`)
- `src/lib/ahuva/pot-math.mjs` (blob `c543e19f5eca0a37486bc34112c86e8eeb261478`)
- `src/lib/ahuva/nutrition-input.mjs` (blob `42a77d485e9636150f98396c15be3252b4f3b9ae`)
- `src/lib/ahuva/food-composition.mjs` and `food-composition-adapter.mjs`
- `src/lib/ahuva/pot-math.test.mjs` (test file present; not executed in this audit)

Reusable capabilities:
- Authenticated, rate-limited calculation endpoint with bounded JSON input and no-store responses.
- Exact source-backed food record selection; approved/completed source checks; preparation-state matching; 100 g edible-basis checks.
- Deterministic nutrient aggregation, unit normalisation and optional per-serving division when a serving count is supplied.
- Explicit incomplete/blocked states when values are missing, source quality is restricted, units conflict or a food identity/preparation match fails. Missing nutrient values are not treated as zero.
- Calculator tests cover source validation, arithmetic, missing nutrient handling, unit normalisation, unsupported volume units, preparation mismatch and source-quality restrictions.

Current constraints:
- The API requires every ingredient to already have an exact verified food-record UUID, an explicit preparation state and an explicit edible mass. It accepts only mass units (g/kg/mg/oz/lb); it does not convert cups, spoons, pieces or servings.
- The UI in the recovery branch exposes nutrition as a manual action inside the older multi-stage cooking workflow, not as the final meal-intelligence panel.
- The engine calculates totals; it does not independently explain ingredient cardiovascular relevance, evaluate dietary patterns, provide clinical targets or generate source-grounded advice.
- The CNF importer provides only seven nutrients; trans fat is not in this imported subset. Per-nutrient coverage differs substantially (e.g. fibre has 4,209 observations, while energy has 5,923).
- The source dataset has no imported household portions or aliases, so exact matching and mass entry remain a substantial UX dependency.

### Reuse / replace decision
- **Reuse after verification:** deterministic nutrient arithmetic, source-attributed food-composition contracts, nutrient unit normalisation, strict completeness states, input validation and their tests.
- **Repair/extend:** food matching and alias/portion resolution; expose calculation results as evidence objects for the panel; add provenance and completeness presentation; validate cumulative sodium/fat/energy calculations; add explicit non-clinical interpretation rules grounded in source-backed values.
- **Replace for the approved experience:** the multi-stage cooking UI and the current AI response contract as the user-facing meal-intelligence system. Do not remove safety restrictions casually; replace them with a structured evidence contract that allows only validated facts and approved explanatory language.
- **Not yet implemented:** one integrated flow that takes a natural-language meal, understands ingredients, resolves material ambiguity, calculates only when evidence and quantities permit, and presents a single visually rich meal-intelligence panel with transparent uncertainty.

No code, provider settings, database data or schema changed. No DeepSeek request was made. The tests were inspected, not run.


## 15. User profile, personalisation and current database security snapshot — 27 December 2026

### Profile and personalisation
- Gate B schema has `public.profiles` fields for name, gender, date of birth, height/unit, weight/unit and goals.
- Ahuva schema also has `ahuva_user_preferences` (locale, region, measurement system, household size), preference items, user constraints, and session constraints.
- The inspected PR #19 profile page reads only name and goals for display; it does not expose or use height, weight, date of birth or gender in the Kitchen Studio.
- The Kitchen Studio UI and meal-understanding/cooking-assistant routes do not load profile data or calculate personal nutrient requirements. No validated BMI, energy requirement, sodium target or personal nutrient-target engine was found in the inspected Ahuva code.
- Preference and constraint tables are structural foundations, not proof of working personalisation. No end-to-end evidence was found that they are loaded into the meal experience or safely influence outputs.
- No BMI-alone weight-loss trigger or personal per-meal limit should be introduced. Any future personalisation must be based on adequate, consented context and validated rules; user-stated goals should control optional weight-management guidance.

### Current Gate B security snapshot (read-only SQL + Supabase security advisor)
- All 33 public tables inspected have RLS enabled and at least one policy. Owner-owned profile, preference, constraint, session and pantry policies use `auth.uid()` checks; reference-data reads are gated by source approval where applicable.
- No table-level grants to `anon` or `PUBLIC` were returned for the public schema.
- No public-schema views were found.
- Three public SECURITY DEFINER functions exist: consent revision assignment, consent recording and consent validation. All three have EXECUTE restricted to `service_role`; neither `anon` nor `authenticated` can execute them.
- The four other Ahuva functions inspected (session save, pantry upsert/delete and grocery completion) are SECURITY INVOKER.
- This is a positive structural security snapshot, not a complete penetration test or proof of every RLS predicate under authenticated requests. The earlier direct-session-update CAS bypass and missing pantry-withdrawal cleanup remain open correctness/privacy issues.
- The latest Supabase security advisor returned one warning: leaked-password protection is disabled. No other security warning was returned in that check.

### Personalisation/security disposition
Profile and personalisation are not required to make the initial meal-intelligence panel useful. Keep Phase 1 focused on ingredient identity, source-backed composition, quantity handling and transparent explanations. Do not add profile-derived targets to the initial release. Preserve RLS and service-role boundaries; separately resolve session revision write paths and consent-withdrawal deletion behaviour before any feature depends on those backend guarantees.


## CI, deployment and preview audit — 27 December 2026

- Rechecked PR #19 current head: `276886489377df65beef11601b054b33e1aee8b4`; PR remains open and draft, base `feature/ahuva-kitchen-studio-v2`, mergeable state clean. No merge or branch selection occurred.
- Latest GitHub Actions run #34 (`52114854620`) on this exact head completed successfully. Its job ran the Ahuva test suite, ESLint on the changed Ahuva files, and TypeScript check. All steps passed.
- This workflow does not run a Next.js production build. The Vercel deployment for the same exact head (`dpl_6TjPSEcGpiWHtvuGcuigMSBqVh9L`) reports READY, confirming a deployment was built, but does not establish browser-level behaviour.
- PR #19's latest deployment URL is `https://persifix-8p5fy6ngk-babatunmises-projects.vercel.app`. It is an engineering Preview, not a founder-facing product preview.
- The current component source still implements the earlier multi-stage flow (meal/review/ingredients/clarify/quantity/workspace), not the founder-approved four-step meal → ingredients → material clarification → single intelligence panel. Therefore it is not eligible for the founder-facing preview milestone.
- No authenticated browser/device walkthrough was performed. A Vercel sandbox desktop would create a billable environment; it was not opened. Browser/mobile acceptance remains Not tested.
- Current PR description also records unresolved browser QA and provider approval requirements. No provider request was made, no flags or credentials changed, and no external meal data was sent.
- Preview decision: keep founder-facing preview deferred until the approved integrated experience is implemented and internally tested. Existing READY deployments do not satisfy that acceptance gate.

### CI/Preview disposition
- Automated Ahuva tests: Pass (latest PR #19 run #34).
- Changed-file ESLint: Pass.
- TypeScript check: Pass.
- Vercel deployment for exact PR #19 head: READY.
- Next.js build in GitHub Actions: Not run in run #34; Vercel deployment build completed.
- Authenticated browser/mobile walkthrough: Not tested.
- Approved final Ahuva interaction: Not implemented.
- Founder-facing Preview: Deferred.


## Migration effect reconciliation — 27 December 2026

Read-only comparison of the four timestamp-variant SQL files recovered from `feat/ahuva-kitchen-studio-completion` against the live Gate B catalog confirms that their principal effects are present:

1. CNF import tracking: live `ahuva_nutrition_sources` has import status/count/hash/time/error columns and the expected status check; `ahuva_food_nutrition.source_nutrient_code` exists. The Health Canada CNF 2026 row has `publication_date = NULL`, matching the recovered SQL update.
2. Remove unused pg_net: `pg_net` is absent from `pg_extension`.
3. Grocery list/pantry completion: `ahuva_grocery_items` exists with the recovered table's columns, key constraints and owner-scoped SELECT/INSERT/UPDATE/DELETE policies. The live `ahuva_complete_grocery_item(uuid)` function definition matches the recovered SECURITY INVOKER implementation.
4. Grocery privilege hardening: live privilege checks show anon cannot SELECT/INSERT or execute the completion function; authenticated can SELECT/INSERT/UPDATE/DELETE and execute it, matching the recovered grant intent.

This is an effect-level reconciliation, not proof that the recovered files are byte-for-byte the exact SQL applied under Gate B's different migration timestamps. The live ledger records versions/names but not SQL bodies. The second `ahuva_grocery_privilege_hardening` ledger entry remains without a distinct recovered definition; its apparent repeated grant/revoke effect is idempotent, but the original applied body is not established.

Five applied migration definitions remain unlocated: `ahuva_cooking_preview_rate_limit_bootstrap`, `preview_profiles_table_parity`, `ahuva_cnf_nutrient_canonical_units`, the second grocery privilege-hardening entry, and `ahuva_cnf_2026_user_defined_food_portions`. No migration was applied and no database state was changed.


## Preview test-harness review — 27 December 2026

The older recovery branch contains `.github/workflows/ahuva-preview-e2e.yml` and `scripts/ahuva_preview_e2e.py`. This is not a browser/UI test. It creates a synthetic Gate B user through an OIDC-protected Edge Function, calls the old meal-understanding API once with a fixed Jollof-rice-and-soup sample, then attempts to delete the synthetic user and verify cleanup. The workflow is manually dispatched and explicitly requires `run_external_provider_tests=true`, a temporary Vercel bypass secret, and a live DeepSeek request. It targets an older Preview URL and older API contract.

Disposition:
- Do not dispatch this workflow under current approval. It would make an external provider request and tests the old preparation-identification endpoint, not the approved meal-intelligence panel.
- It does not satisfy authenticated browser/mobile acceptance.
- It may be used as a reference for isolated synthetic-user lifecycle controls after a separate approval and redesign; do not copy it unchanged into the new flow.
- Current PR #19's changed-file list does not include this E2E workflow or script.


## Evidence-based reuse / gap / replace matrix — 27 December 2026

| Product layer | Reuse | Gap / repair | Replace / defer |
|---|---|---|---|
| Meal understanding | Existing free-text meal decomposition and structured preparation-identification patterns; PR #19 auth, rate-limit, redaction and JSON validation controls | Rework for the approved first-screen AI interaction; preserve the user's wording and separate dish/preparation identities; only ask material clarifications | Replace the current separate opt-in preparation-review stage with AI active from the meal prompt, subject to explicit provider/privacy approval |
| Ingredient capture and identity | Food identity, food-record matching and alias-resolution modules from the recovery branch | Validate matching confidence; add aliases and regional synonyms; ensure user-stated ingredients remain distinct from inferred suggestions | Replace static regex/category suggestions as the source of truth; defer unsupported matches rather than fabricate |
| Food composition data | CNF source registry, provenance structure, composition adapter and seven nutrient observations | Improve preparation-state coverage; add food-specific alias/portion coverage; validate source rights/package hash; evaluate globally representative datasets | Do not treat CNF as a complete global food catalogue or every row as equally verified |
| Household measures | Generic unit catalogue, aliases and unit normalisation | Add food-, variety- and preparation-state-specific mass conversions; disclose unknown conversions; import/verify portion weights | Replace any generic cup/spoon-to-gram assumption; do not force exact gram entry |
| Deterministic nutrition | `pot-math`, nutrient unit normalisation, source-backed input validation, missing-data states and existing tests | Extend beyond mass-only inputs through validated conversions; aggregate meal and dish totals; add per-serving only when yield is known; validate cumulative sodium without double counting | Do not use DeepSeek for arithmetic, conversions, nutrient values or target setting |
| Evidence and cardiovascular interpretation | Provenance/completeness contracts and existing safety boundaries | Create a structured evidence object for each matched ingredient and nutrient; define reviewed, non-clinical interpretation rules; show uncertainty and source | Replace the old cooking-plan response contract as the final meal-intelligence contract; no ungrounded “heart healthy” verdicts |
| Personalisation | Existing profile/preferences/constraints schema | No verified engine; would require consent, context and validated rules | Defer from first MVP; no BMI-alone triggers or per-meal clinical limits |
| User interface | Useful visual components and selected ingredient/meal input patterns | New mobile-first single-panel design, clear evidence hierarchy, meal-wide synthesis | Replace the multi-stage meal/review/ingredients/clarify/quantity/workspace journey with approved four-step experience |
| Persistence and security | Authenticated routes, RLS, owner-scoped access, rate limits, local draft handling | Resolve direct session revision-write CAS bypass; design consent-withdrawal cleanup; decide if MVP needs server persistence | Do not rely on current persistence paths as fully safe until defects are resolved; keep MVP persistence lean |
| Validation | Ahuva unit/contract tests, CI, Vercel build pipeline | Add deterministic nutrition tests, food matching/conversion tests, failure/uncertainty tests and non-provider end-to-end tests; browser/mobile acceptance | Do not use legacy E2E workflow unchanged: it calls DeepSeek once against old API and is not browser/UI testing |

### Smallest defensible implementation sequence (proposal)

1. Resolve branch/migration lineage enough to create a clean, approved implementation base. Keep Gate B isolated; do not apply schema changes during this audit.
2. Establish the food reference layer: exact food identity, preparation state, provenance, coverage and source rights. Add aliases/region support only where evidence exists.
3. Implement food-specific household measures and explicit uncertainty handling.
4. Reuse and extend deterministic nutrient calculations; test ingredient, dish and whole-meal aggregation, missing values, cumulative sodium and servings/yield.
5. Define the evidence object and reviewed cardiovascular interpretation rules that the results panel is allowed to display.
6. Redesign the AI contract: understand the meal and ingredient list, ask only material clarifications, and explain only the validated evidence it receives. No model-authored nutrient numbers or clinical targets.
7. Build the approved four-step mobile-first UI and single intelligence panel, then integrate the deterministic engine and AI.
8. Run automated, security, privacy, browser and mobile tests. Present the integrated product only after the internal acceptance gate is met.

### Decision status
This is an evidence-based engineering recommendation, not an implementation approval. PR #19 remains a candidate foundation, not a selected canonical branch. No code, database, provider, deployment or merge changes were made.


## Branch-lineage comparison refreshed — 27 December 2026

- PR #19 head `276886489377df65beef11601b054b33e1aee8b4` compared with PR #18 head `b35b366387506d52fac1d6878816cbae0a2b00d9`: PR #19 is 49 commits ahead and 3 behind; the merge base is `085a938713c7ac4d8a04294f50118357d122d7e4`. PR #19 adds the newer AI contract/tests, route changes, shopping-list changes and its validation workflow. PR #19 remains draft/open.
- Recovery branch `feat/ahuva-kitchen-studio-completion` head `7f4287cc5aa612d5510d48a8fc9c4efe9ae9a139` compared with PR #19: recovery branch is 214 commits behind PR #19 and 343 commits ahead of its own merge base; the merge base is `c2341cef9e8abbcd6078ba62cbf2e60991d384db`. The two lines are deeply diverged.
- Recommendation remains: do not merge the recovery branch wholesale. PR #19 is the more plausible current UI/AI candidate, while selected deterministic nutrition, food-composition and CNF import artefacts from the recovery branch should be independently reviewed and selectively ported only after founder approval.
- No canonical branch has been selected. No branch was created, merged, rebased or modified by this audit.


## Exhaustive Ahuva branch migration-file scan — 27 December 2026

Enumerated 17 current Ahuva-related branches and inspected each complete Git tree. Sixteen branches contain only the shared HEP-002 rate-limit migration. The sole exception, `feat/ahuva-kitchen-studio-completion`, contains that HEP-002 file plus the eight Ahuva SQL migrations previously catalogued. None of the five missing Gate B definitions appears in any of the 17 branch trees. The four timestamp-variant definitions are available only on the divergent recovery branch; the four exact-match definitions are also available there. This makes further branch-name searching unlikely to recover the missing five; original CI artefacts, backups, dashboard exports or migration authoring records would be needed for exact recovery.


## Implementation authorisation and first recovery milestone — 27 December 2026

Founder approved PR #19 (`feature/ahuva-ai-foundation-v1`) as the starting foundation for a new implementation branch, with selective recovery of proven nutrition/data modules and no wholesale merge of the divergent recovery branch.

### Branch and review structure
- Created `feature/ahuva-intelligence-experience-v1` from exact PR #19 head `276886489377df65beef11601b054b33e1aee8b4`.
- Opened draft PR #20: `feature/ahuva-intelligence-experience-v1` → `feature/ahuva-ai-foundation-v1`.
- PR #20 remains open/draft and unmerged. PR #19 remains open/draft and unmerged.
- No canonical release branch/main merge, no database migrations, no food data imports, no provider activation and no production deployment.

### Selectively recovered modules
- `pot-math.mjs`: deterministic aggregation with per-ingredient provenance, missing-value incompleteness and explicit source-quality review gates.
- `food-composition.mjs`: expanded source nutrient value types and validation of source metadata, preparation state, edible basis and quality metadata.
- `food-composition-adapter.mjs`: CNF 2026 nutrient-source mapping and provenance-aware adaptation.
- `nutrition-input.mjs`: explicit mass-only parser (g/kg/mg/oz/lb) and safe search-term normalisation; volume/count measures are not inferred.
- `food-alias-resolution.mjs`: verified exact locale-scoped aliases only; ambiguous matches blocked; explicit user confirmation required.
- `food-reference-matching.mjs`: alias eligibility tied to approved source and retained source record.
- Recovered/extended tests for nutrient arithmetic, CNF adaptation, mass parsing and conservative food identity.
- Found and corrected a whitespace-normalisation regex defect in the recovered alias resolver before inclusion.

### Validation
- At commit `97e790c1e4e5eb1a5a79037f6e6450ea95a3fcff`, GitHub Actions Ahuva test suite, changed-file ESLint and TypeScript check all passed.
- Follow-up alias matching files and CI lint scope were added after that passing run. Validation for latest head `b7ec0106a8d7f89099371130eb6369448aa88243` is still running at time of this update; do not claim it has passed yet.
- Vercel automatically generated engineering Preview deployments for commits. These are not founder-facing product previews and have not been opened for product review. The approved experience remains unimplemented.
- The current calculation foundation remains mass-only. Household measure conversion, global food coverage, evidence-backed cardiovascular interpretation, new single-panel UI, privacy review and the Supabase defects remain outstanding.

### Next implementation sequence
1. Validate PR #20 latest head; fix any test/lint/type failures.
2. Recover and verify further food identity/alias data only where source provenance and exact semantics are available.
3. Design food-specific household measure conversion with preparation-state and uncertainty controls; do not assume CNF portions exist.
4. Define the evidence object and reviewed, non-clinical cardiovascular interpretation rules.
5. Reconcile missing migration definitions and resolve session revision CAS bypass and consent-withdrawal cleanup before any persistence/schema rollout.
6. Implement the founder-approved four-step meal → ingredients → material clarification → single intelligence panel experience.
7. Integrate AI only as a meal-understanding and evidence-explanation layer, with privacy/consent approval; do not send provider requests until approved.
8. Complete end-to-end automated, browser and mobile validation before founder-facing Preview.

This is active implementation work on PR #20, not a merge or release. Preview acceptance policy remains unchanged.


### Follow-up validation result — 27 December 2026
- Latest implementation branch head: `b7ec0106a8d7f89099371130eb6369448aa88243`.
- GitHub Actions run #40 (`52124479597`) for PR #20 completed successfully: dependency install, complete Ahuva test suite, changed-file ESLint and TypeScript check all passed.
- Vercel deployment `dpl_DYNBRDdiiSpsGcEGqzbDGBJkpSfC` for the same head reports READY. This is an automatically generated engineering deployment only; no authenticated product walkthrough was performed and it is not a founder-facing preview.
- PR #20 remains open, draft and unmerged; PR #19 remains open, draft and unmerged.
- The CI workflow now validates this implementation through the draft PR rather than firing separate push and pull-request jobs for every commit.


## Food-specific portion conversion foundation — 27 December 2026

Read-only Gate B inspection confirms:
- `ahuva_food_portions` exists but currently has 0 rows.
- `ahuva_food_aliases` exists but currently has 0 rows.
- `ahuva_foods` has 5,993 rows.
- Portion table requires exact food identity, source identity, portion label, quantity, unit code, optional mass_g, method and confidence class. Allowed confidence classes are high, moderate, limited and unrated.
- Authenticated read policy exposes portions only when the source is approved, storage and redistribution are permitted, and import status is completed.
- Unit catalogue contains mass units, US cup/tablespoon/teaspoon, litre/ml and count units. The volume units explicitly note that they are not universal; piece size varies by food.

Implementation on `feature/ahuva-intelligence-experience-v1`:
- Added pure `food-portions.mjs` conversion logic and tests.
- Conversion requires exact food ID and unit code, a positive source-defined mass, and an approved redistributable source.
- High-confidence conversions can proceed; moderate-confidence conversions require explicit user confirmation; limited/unrated or absent masses are blocked.
- No generic volume-to-mass or count-to-mass conversion is performed.
- No portion records were imported and no database changes were made.
- Latest CI for this follow-up commit is still running; validation must be confirmed before marking the portion module complete.


## Regional food-data source and licensing assessment — 27 December 2026

Public-source review:
- FAO/INFOODS Western Africa Food Composition Table 2019 covers Benin, Burkina Faso, Gambia, Ghana, Guinea, Mali, Niger, Nigeria and Senegal. The official FAO page provides a downloadable Excel file. The myfood24 West Africa 2024 paper describes WAFCT as 1,028 foods and 56 components.
- The WAFCT 2019 workbook's own licensing statement is CC BY-NC-SA 3.0 IGO. FAO's corporate database terms also restrict commercial promotion/use unless otherwise authorised. Therefore WAFCT values must NOT be imported into a commercial Sanctos catalogue without written commercial permission from FAO and clearance of third-party records.
- The 2017 Nigerian Food Composition Table is described in the myfood24 West Africa paper as 282 foods, up to 30 nutrients, with data from chemical analysis and other composition tables. Commercial reuse rights have not been established. Do not import until rights-holder and licence are confirmed.
- myfood24 West Africa (2024) reports a 924-food database, up to 54 nutrients, assembled from WAFCT (60%), packaged-food labels (17%), NFCT (14%), generated recipes (5%) and literature (4%). It is a useful methodological/coverage reference, not a data source to copy; its database reuse licence was not established. Its portion images and estimated local measures are not automatically reusable.
- USDA FoodData Central states its data are public domain/CC0 1.0 and available for commercial use. It is a candidate commercial base layer, but not a substitute for adequate West African coverage.
- CNF remains a Canadian reference layer under OGL Canada, subject to the licence's third-party rights exception and Health Canada's attribution/disclaimer guidance.

Recommended data policy:
1. Separate code licence from each dataset licence.
2. Record rights at source and source-record level; block commercial ingestion unless rights are confirmed.
3. Use USDA CC0 as a commercially reusable base where food identity/preparation match is valid; retain CNF only where rights and source quality are established.
4. Pursue written commercial licensing for WAFCT and NFCT, or commission/obtain rights-cleared analytical data and food-specific portion measurements.
5. Never infer a West African nutrient profile from a superficially similar foreign food. Match only supported food identity, preparation state and source provenance.
6. Treat myfood24 West Africa as a research reference for database design and portion UX, not as a dataset to scrape or copy.

Sources reviewed:
- FAO WAFCT 2019: https://www.fao.org/food-composition/tables-and-databases/detail/food-composition-tables/en
- WAFCT workbook: https://www.fao.org/fileadmin/user_upload/faoweb/2020/WAFCT_2019.xlsx
- WAFCT licence statement: https://pnin.ins.ne/web/toolkits/formation-info-nutrition/1.3_Documents%20Formes%20et%20mesures/2019%20FAO%20tables%20composition.PDF
- FAO database terms: https://www.fao.org/contact-us/terms/db-terms-of-use/
- myfood24 West Africa paper: https://www.mdpi.com/2072-6643/16/20/3497
- USDA FDC API/licensing: https://fdc.nal.usda.gov/api-guide/
- CNF overview: https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/nutrient-data/canadian-nutrient-file-about-us.html

No source dataset was downloaded, imported, copied or modified in this review. No database changes were made.


### Portion-engine validation result — 27 December 2026
- Latest implementation head `1e2d072ea46505a3c16008554aeb77d518b8753c`.
- GitHub Actions run #43 (`52124796730`) passed the complete Ahuva test suite, changed-file ESLint and TypeScript check.
- Vercel deployment `dpl_AEZnDPra4tMqxNR7Nfc3dD2jJqst` for the exact same head is READY.
- PR #20 remains draft/open/unmerged. This deployment remains engineering-only; no founder-facing product preview or authenticated UI walkthrough has taken place.


## Meal-evidence contract foundation — 27 December 2026

Added `src/lib/ahuva/meal-evidence.mjs` and tests on the implementation branch:
- Builds a bounded evidence envelope from source-validated food records, explicit preparation states, quantity provenance and deterministic nutrient-calculation results.
- Preserves source identity/version/licence/attribution and per-100g composition facts.
- Keeps unknown quantities explicit and excludes them from complete meal totals.
- Keeps missing/incomplete nutrient values null; partial subtotals are not promoted to complete totals.
- Blocks unapproved commercial sources, duplicate ingredient-use IDs and preparation-state mismatches.
- Does not create clinical interpretation, diagnosis, treatment advice or personal targets; `interpretation` is null by design.
- The module is a data contract only; it is not yet connected to DeepSeek or the user interface.
- Latest branch head after adding this module and lint coverage is `720366267ca3f2a5de4ebfe4fecb1c030756b2f1`. CI is currently queued/running; do not mark this contract validated until that run passes.


### Meal-evidence contract validation result — 27 December 2026
- Latest implementation head `720366267ca3f2a5de4ebfe4fecb1c030756b2f1`.
- GitHub Actions run #47 (`52125037912`) passed dependency installation, the complete Ahuva test suite, changed-file ESLint (including the new evidence module) and TypeScript check.
- Vercel deployment `dpl_ByjFjULZJpPATZQZXkVYoahqvvdj` for the exact same head reports READY.
- PR #20 remains draft/open/unmerged. The Vercel deployment is engineering-only; no authenticated product walkthrough or founder-facing preview has occurred.


## Evidence-gated cardiovascular insight rules — 27 December 2026

Added `src/lib/ahuva/meal-interpretation-rules.mjs` and tests:
- Sodium insight only when a complete meal sodium total is available; preserves measured ingredient contributors and explains that salt, stock/seasoning cubes, sauces and processed foods can contribute. No high/low meal threshold is used.
- Saturated-fat insight only when a complete total is available; distinguishes saturated fat from total fat and explains the LDL effect and replacement with unsaturated fats.
- Fibre insight only when complete; describes whole grains, pulses, vegetables and fruits as sources within an overall dietary pattern. It does not turn daily guidance into a per-meal target.
- Potassium insight includes caution that kidney function and some medicines affect individual potassium needs; no “more is always better” message.
- Trans-fat insight appears only if a complete source-backed value exists; unavailable trans fat is reported as missing, never zero.
- Mass nutrient values are converted from the calculation engine's canonical mg into display g only for saturated fat, fibre and trans fat.
- No meal health score, diagnosis, treatment recommendation, personalised target, per-meal daily-limit conversion or prediction of individual outcomes.
- Sources encoded in the rules: WHO sodium reduction/healthy diet, American Heart Association saturated-fat/fats guidance, National Kidney Foundation potassium guidance.
- The evidence envelope was extended to preserve measured per-ingredient nutrient contributions. A safety correction ensures any unknown ingredient quantity makes meal totals incomplete, even if a calculation over known ingredients alone exists.
- The latest commit at time of this note is `0ca170cd24a018b722d3aa5e500202d256fac0a0`; CI is queued and must pass before these rules are treated as validated. No UI or DeepSeek integration yet.


### Evidence-gated interpretation validation result — 27 December 2026
- Latest implementation branch head: `0ca170cd24a018b722d3aa5e500202d256fac0a0`.
- GitHub Actions run #52 (`52125357973`) completed successfully: full Ahuva test suite, changed-file ESLint (including evidence and interpretation modules), and TypeScript check all passed.
- Vercel deployment for this exact head (`dpl_2TNDAkMtJx59A87CrJTYgWbr7551`) was still BUILDING at the time of this update; do not claim it is READY until rechecked.
- PR #20 remains open/draft/unmerged. No authenticated browser walkthrough, provider call or founder-facing preview.


## Nutrient confidence gating correction — 27 December 2026

A deeper pass over the live CNF observation rows found 5,366 high-confidence, 30,896 moderate-confidence and 2,625 limited-confidence observations. The previous calculation contract preserved source quality class but did not explicitly gate the separate `confidence_class` field.

Correction on the implementation branch:
- `food-composition.mjs` validates optional confidence classes.
- `food-composition-adapter.mjs` preserves a supplied confidence class and rejects unknown values.
- `pot-math.mjs` blocks limited/unrated nutrient values from complete totals and preserves confidence class in contribution provenance. High and moderate values remain usable with provenance; moderate confidence is not silently represented as high.
- `meal-evidence.mjs` now carries confidence class through ingredient composition and nutrient contributions.
- Added tests for limited-confidence blocking and moderate-confidence preservation.
- Latest implementation head `b96785eadf2be9f4c13931aee9bbdf29cc5e7e10`; GitHub Actions run #54 (`52126213881`) passed the complete Ahuva suite, changed-file ESLint and TypeScript check.
- This is important for the eventual UI: moderate values must remain visibly identified as moderate; limited values must not contribute to a complete total.


## Approved four-step Kitchen Studio implementation — 27 December 2026

A new client component `src/components/AhuvaMealIntelligenceStudio.tsx` has been added, and `src/app/kitchen/cooking/page.tsx` now routes to it instead of the old multi-stage component.

Implemented flow:
1. Meal description with explicit DeepSeek consent covering the meal and ingredient list.
2. First AI understanding pass; then user enters available ingredients naturally.
3. Second AI pass asks at most three material ingredient clarifications; quantity questions are explicitly prohibited.
4. One meal-intelligence panel contains candidate food-record confirmation, optional amounts, nutrient composition, complete/incomplete totals, evidence-based insights, source provenance and data gaps.

Supporting backend:
- `/api/kitchen/understand` now supports meal and ingredient stages. Ingredient-stage prompt asks only material food identity/preparation/fat/stock/sauce clarifications and does not ask for weights or servings.
- `/api/kitchen/food-search` searches only verified foods with explicit preparation states and sources approved for storage/redistribution/completed import. Candidate ranking never auto-confirms food identity; user must choose.
- `/api/kitchen/meal-intelligence` verifies selected food/source/preparation records, loads matching 100g edible-basis observations, gates confidence, calculates only explicit mass quantities, and returns the evidence/insight envelope. Unknown quantities and unmatched ingredients make meal totals incomplete; no generic conversion.
- No database writes, migrations, external provider requests or credential changes were made.

Current limits:
- Gate B has zero food alias rows and zero food portion rows; candidate matching is currently canonical-name search only.
- CNF coverage is Canadian and incomplete for preparation states; only exact source-backed records are used.
- DeepSeek is feature-gated. The new branch has no branch-scoped Vercel environment variables, so the UI intentionally reports AI unavailable until Preview environment configuration is separately approved.
- Candidate matching and the meal-intelligence route are implemented, but authenticated browser QA and live database integration have not been performed.
- Latest commit at note time `2d19aa1c4f1c8369ced6c9bd5ef49b015ae605eb`; CI was in progress. Do not mark this flow validated until the latest tests, lint and TypeScript checks pass.


## Phase 2 implementation status — 27 December 2026

### Approved working line
- Working branch: `feature/ahuva-intelligence-experience-v1`.
- Draft PR #20: `Ahuva: recover verified nutrition foundation for intelligence experience`, based on PR #19 / `feature/ahuva-ai-foundation-v1`.
- At this checkpoint PR #20 contains 85 commits, 27 changed files, approximately 3,080 additions and 11 deletions. It remains OPEN and DRAFT; no merge.
- Current branch head: `a7d6acd8fdb95897a202cd0891cd99b82bc55c03` (`ci(ahuva): ensure current workflow runs production build`).
- PR #20 is the active implementation record; do not create parallel branches or duplicate work.

### Implemented in the branch (code present; not yet product-accepted)
- Approved four-stage client experience: meal understanding → ingredient list → material clarifications → rich meal-intelligence panel.
- Two-stage DeepSeek understanding route with explicit consent, sensitive-context blocking, request-scoped random ID and structured response validation.
- Authenticated food search over verified, preparation-specific, source-approved records; candidate ranking requires user confirmation.
- Authenticated meal-intelligence endpoint, source/provenance checks, explicit mass parsing, deterministic nutrient aggregation, completeness and quality gating.
- Source-backed meal evidence and deterministic educational notes for sodium, saturated fat, fibre, potassium and trans fat when complete evidence exists.
- Pure food alias and food-specific portion modules with unit tests.
- The current UI exposes source records, nutrient availability, confidence, measured contributors and data limitations.

### Latest verification
- On preceding branch head `dd1539be38cc84fc8b94c9a18909f87e4ddd07d9`, GitHub Actions run #164 passed all 254 Ahuva tests, changed-file ESLint and TypeScript.
- Latest head `a7d6acd8fdb95897a202cd0891cd99b82bc55c03` adds Next.js production build to CI. Run #172 (`52128358248`) was IN PROGRESS at this checkpoint; do not claim the build passed until its result is checked.
- Latest available Vercel deployment is for an older commit `2d19aa1c4f1c8369ced6c9bd5ef49b015ae605eb` and failed TypeScript build. It is not a valid preview for current head. No Vercel deployment for `a7d6acd` was present in the deployment list.
- The branch has no branch-scoped Vercel environment variables; AI remains disabled until Preview environment configuration is separately approved.
- No authenticated browser/mobile walkthrough, live DB integration test or live DeepSeek request has been performed. No database writes, migrations, provider calls, credential changes or merges occurred.

### Integration gaps confirmed against Gate B
- `ahuva_food_aliases`: 0 rows. The alias proposal module exists, but the food-search route currently searches canonical food names only; aliases are not wired into the endpoint.
- `ahuva_food_portions`: 0 rows. The portion-conversion module and tests exist, but the meal-intelligence route currently calls mass-only `parseEdibleMassGrams`; portion rows are not queried or converted in the live endpoint.
- CNF searchable-name examples (verified rows with non-null preparation state before source/nutrient endpoint filters): rice 51, chicken 273, onion 26, tomato 66, pepper 30, cowpea 19, fish 246, okra 4, palm oil 0, stock cube 0, vegetable oil 2. These counts do not establish complete nutrient coverage. The available Canadian dataset is not sufficient as global/Nigerian ingredient coverage.
- Food search remains conservative: no auto-match, no generic cup/spoon conversion, and unmatched ingredients prevent complete meal totals. This is correct fail-closed behaviour but limits useful coverage until rights-cleared regional data, aliases and portions are added.

### Preview gate
Founder-facing Preview remains DEFERRED. The substantial implementation exists, but it is not yet internally accepted. Before showing the founder:
1. Current-head CI must pass, including Next.js production build.
2. A current-head Vercel Preview must be created and confirmed READY; older failed deployment URLs must not be reused.
3. Preview environment and DeepSeek configuration must be reviewed and separately approved; no provider request until that approval.
4. Complete authenticated browser/mobile walkthrough and verify the four-step flow, data gaps, food matching, calculations and error states.
5. Validate the current DB integration without applying unapproved migrations or production changes.


## Latest PR #20 verification checkpoint — 27 December 2026

- PR #20 remains OPEN/DRAFT against `feature/ahuva-ai-foundation-v1`. Current head at this checkpoint: `88d1c829e2d554c9f7a0e7a579691ae569322f31`; 92 commits, 27 changed files, 3,106 additions and 11 deletions.
- CI run #172 on `a7d6acd8fdb95897a202cd0891cd99b82bc55c03` passed 255/255 Ahuva tests, ESLint, TypeScript and Next.js production build.
- An intervening one-line null-observation filter change on `a6a0669e789f594dfe63f7626ce594dfa4c20ae2` exposed a TypeScript scoping error in the meal-intelligence route. The error was corrected in `b03b5c4e2db03c1e8883ceb9f34da31ea2637ee7` by normalising null nutrient values to NaN before filtering. CI run #180 on `47d0e919f5197e3417f37524ce65acd76fb2ff75` then passed 255/255 tests, ESLint, TypeScript and production build.
- Latest head `88d1c829e2d554c9f7a0e7a579691ae569322f31` adds display of clarification outcomes in the meal panel. Its CI run #186 (`52128665182`) was QUEUED at this checkpoint; do not claim latest-head validation until it completes.
- No Vercel deployment exists for current head. Latest listed Vercel deployment is still the old failed `2d19aa1c4f1c8369ced6c9bd5ef49b015ae605eb` build. No branch-scoped Vercel environment variables are configured. Do not share or reuse the old failed preview URL.
- PR #20 remains draft and unmerged. No provider calls, database writes/migrations, credentials or deployment settings were changed.
- Preview remains deferred until latest-head CI passes, a current-head Vercel deployment is READY, Preview environment/provider configuration receives separate approval, and authenticated browser/mobile acceptance is completed.


### Run #186 live status refresh
At the latest check, run #186 for current PR #20 head `88d1c829e2d554c9f7a0e7a579691ae569322f31` had completed the Ahuva test suite and ESLint successfully; TypeScript was in progress and Next.js production build was pending. This supersedes the earlier QUEUED status. Current-head result is not yet known.


## Current implementation checkpoint — 27 December 2026

### Natural-language ingredient extraction
- The ingredient-stage AI response now returns a validated ingredient array: exact ingredient name, optional quantity text and optional preparation state.
- Quantity is retained in the client only if the exact text appears in the user's ingredient entry. Preparation state is retained only if a corresponding term appears explicitly in the user's meal or ingredient text. The AI cannot silently invent quantities or preparation states.
- The user may answer "I'm not sure" to any material clarification and continue; the original ingredient wording remains unresolved rather than forcing a guess.
- Added validator tests for ingredient extraction and invalid quantities/preparation states.

### Data confidence and evidence
- Live CNF observation cross-tab confirms: analytical = high confidence (5,366); calculated/external-reference/regulatory-adjusted = moderate (30,896); calculated-from-recipe/imputed/label-declared/literature-derived = limited (2,625).
- The calculation engine blocks limited/unrated values from complete totals. Moderate values are allowed with provenance and are surfaced in the UI as moderate-confidence source values.
- Null nutrient values and absent optional provenance fields are omitted, never converted to zero. Only observations with known availability, non-null value, 100g basis and exact food preparation state are loaded.
- Unmatched ingredients and unknown quantities force meal totals incomplete.

### Founder-approved UI and backend
- `AhuvaMealIntelligenceStudio.tsx` is the new client experience and `/kitchen/cooking` routes to it. Four stages: meal → ingredients → material clarifications → one rich meal-intelligence panel.
- Ingredient entry is natural language; AI extracts the ingredient list and asks at most three material questions. It does not ask for weights/servings.
- Panel includes user-confirmed food-record matching, optional quantities, nutrient facts per 100g, complete/incomplete meal totals, evidence-gated cardiovascular notes, source licence/attribution and data gaps.
- Food-search uses only verified preparation-specific records with approved source storage/redistribution, completed import, full source metadata and non-null nutrient observations. Candidate ranking is advisory; user confirmation is mandatory.
- Meal-intelligence verifies food/source/preparation, loads matching source-backed observations, applies confidence gates and calculates only explicit mass quantities. No generic volume-to-mass conversion is performed.
- Current catalogue disclosure is shown in the UI: the reference layer is limited and primarily based on the Canadian Nutrient File; regional foods/preparation methods may not yet be represented.
- Gate B has zero food aliases and zero food portions. Canonical-name candidate search is current matching; household measure conversion remains unavailable until verified food-specific portions are populated and integrated.

### Validation
- Latest fully validated code checkpoint `c00eea4172c023ec849041853feac02e9814c395`: GitHub Actions run #60 (`52128692225`) passed full Ahuva tests, changed-file ESLint, TypeScript and Next.js production build using non-secret placeholder Supabase environment values.
- Current head after a copy-only UI correction is `1188c224ddff82581e8971debe0b57c707369e43`; its CI run is in progress.
- PR #20 remains open, draft and unmerged, based on PR #19. No branch merge or main release.
- New branch has no branch-scoped Vercel environment variables. AI remains feature-gated; no DeepSeek request or live database integration was performed. No authenticated browser/mobile walkthrough.
- The only observed Vercel deployment on the new branch is an older failed build for commit `2d19aa1c4f1c8369ced6c9bd5ef49b015ae605eb`; later GitHub CI production build passes, but no new Vercel deployment has been prepared. Do not present a founder-facing preview yet.
- No database migrations, imports, provider settings, credentials or deployment environment were changed.


## Household portion conversion checkpoint — 27 December 2026

- Integrated the existing deterministic `convertFoodPortionToEdibleMass` engine into `/api/kitchen/meal-intelligence`.
- The endpoint now queries only approved, source-backed portion records for the selected food/source and matches exact unit codes plus portion-label descriptors. It never applies a generic volume-to-mass or density conversion.
- All source-defined portion estimates require explicit user confirmation before they contribute to meal totals. Moderate-confidence records additionally pass the converter's confidence confirmation. Limited/unrated or ambiguous/missing portions remain unknown.
- UI now offers per-ingredient confirmation, shows the estimated grams and source portion label, and records the portion label/confidence/user-confirmed status in meal evidence. Users can distinguish a confirmed portion conversion from a directly entered mass.
- Added `portion-input.mjs` parser and tests for metric/US cups, tablespoons/teaspoons, millilitres/litres, count measures (slice, clove, egg, etc.), fractions, descriptors, plural forms and ambiguity. Exact unit+food label matching required.
- Added `cnf-portion-adapter.mjs` and tests. It accepts only CNF `User-defined` measures with positive gram weights and supported units; preserves source measure labels, codes and update dates; assigns moderate confidence. Unsupported measure types/units are excluded.
- Added pending migration `supabase/migrations/20261227190000_ahuva_metric_household_units.sql` for metric cup (250 mL), tablespoon (15 mL) and teaspoon (5 mL) unit definitions. This is additive/idempotent and has NOT been applied.
- Read-only Gate B inspection confirms `ahuva_food_portions` has an authenticated SELECT policy restricted to approved sources with storage/redistribution permission and completed import; unique source-record index, positive quantity/mass constraints, confidence-class check and unit-definition FK are present. Current row count remains zero.
- The existing deployed `cnf-2026-import` Edge Function's OIDC claims are pinned to the older recovery branch/workflow. Do not invoke it from the new branch. A new approved OIDC import workflow/Edge Function is required before portion data can be populated. No such deployment or import was performed.
- Current CI checkpoint `aaedeebe2f92716c64dcb3369b812d5a147f2a5b`, GitHub Actions run #66 (`52130806238`): full Ahuva test suite passed (including new portion adapter/parser/evidence tests), ESLint, TypeScript and Next.js production build.
- Despite code support, household conversions remain unavailable in Gate B until the pending metric-unit migration and a separately approved CNF portion import are applied. No DB write, migration, provider request, Vercel environment change or browser walkthrough occurred. Founder-facing Preview remains deferred.


## CNF portion import pipeline prepared — 27 December 2026

- Added `scripts/import_cnf_2026_portions.py`: dry-run by default; downloads the pinned CNF 2026 archive, verifies SHA-256 before processing, identifies the official food/measure/type/name tables, selects only User-defined measures with positive gram weights and supported units, excludes duplicate measure keys, and prepares 500-row batches. Execution requires `--execute`, GitHub Actions, exact approved branch, manual `workflow_dispatch`, `CONFIRM_IMPORT=yes`, and the Gate B Supabase URL secret.
- Added Python tests for metric/US units, fractions, count measures, unsupported units, user-defined-only filtering and source identity. Six tests pass.
- Added `.github/workflows/ahuva-cnf-portions-import.yml`: manual dispatch only, default confirmation `no`, exact branch restriction, OIDC permission, importer tests and explicit yes confirmation.
- Added `supabase/functions/cnf-portion-import/index.ts`: verifies GitHub OIDC issuer/audience/repository/ref/workflow/event; disabled unless `CNF_PORTION_IMPORT_ENABLED=true`; verifies source review/import/hash/licence/storage/redistribution/attribution; checks food and unit records; accepts only user-defined CNF measures with positive values and moderate confidence; inserts only into `ahuva_food_portions`; skips identical existing rows and blocks conflicting duplicates. It does not update source status or any other table.
- The import workflow requires secret `AHUVA_GATE_B_SUPABASE_URL`; the Edge Function requires its Supabase service-role environment plus `CNF_PORTION_IMPORT_ENABLED=true`. Neither has been configured. The Edge Function has NOT been deployed, the workflow has NOT been dispatched, and the archive has NOT been downloaded or imported in this session.
- The script verifies the pinned archive hash at execution time. The hash remains the existing source-record pin; no independent re-download/hash verification was completed during this session. CNF OGL third-party-rights caveat remains a release gate.
- The pending metric-unit migration must be applied before import; the Edge Function checks that all unit definitions exist and fails closed if they do not.
- Latest fully validated commit `3de4278027f66d901f0648a0140cb61a5c967b21`, GitHub Actions run #263 (`52131761549`): 266 Ahuva tests passed, six Python importer tests passed, Deno type-check passed, ESLint passed, TypeScript passed, and Next.js production build passed.
- PR #20 remains open/draft/unmerged, based on PR #19. No database migration, data import, Edge Function deployment, environment/secret change, provider call, Vercel deployment or browser walkthrough was performed.
- Founder-facing Preview remains deferred: Gate B portion rows are still zero, new branch has no Vercel environment variables, AI remains disabled, and authenticated browser/mobile acceptance is outstanding.


## Isolated Preview environment prepared — 27 December 2026

- Created four Vercel environment variables scoped only to Preview deployments for branch `feature/ahuva-intelligence-experience-v1`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (copied from the founder-approved isolated disposable Gate B configuration), `SANCTOS_EXTERNAL_AI_APPROVED=true`, and `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=true`.
- Verified all four variables are attached to the exact branch and target only `preview`. No Production variables were created or modified.
- The existing shared `DEEPSEEK_API_KEY` is already configured for Preview; its value was not decrypted, copied or changed. This reuses the previously founder-approved Preview AI configuration.
- No Vercel deployment/redeployment was triggered. No DeepSeek request was made. The new settings will be picked up by a future branch Preview deployment.
- This enables future internal integration testing against isolated Gate B and DeepSeek once a new deployment is explicitly triggered; it is not the founder-facing product preview. Household portion data remains absent and the import is still awaiting explicit approval.


## Import tracking and latest validation correction — 27 December 2026

- Read-only source-row inspection confirmed `ahuva_nutrition_sources.imported_portion_count` already exists and is currently zero for CNF 2026.
- The gated Edge Function now updates that counter to the exact count of source-linked `ahuva_food_portions` after each batch. It writes only the portion rows plus this source tracking count; it does not alter source approval, import status, hash, food rows or nutrient observations.
- The function also verifies the official Open Government Licence URL and attribution text. It remains disabled unless `CNF_PORTION_IMPORT_ENABLED=true`, and still requires the approved OIDC workflow, manual confirmation, pinned archive hash, source approval, and pre-existing unit definitions.
- Latest code commit `64e5408c6277594d022edf2e5fd99891428be7ec`, GitHub Actions run #267 (`52132633061`): all checks passed — 266 Ahuva tests, six Python import tests, Deno Edge Function type-check, ESLint, TypeScript and Next.js production build.
- Vercel branch environment variables are now configured for Preview only: Gate B Supabase URL/anon key and the two founder-approved AI gates. The existing shared Preview DeepSeek key was not decrypted or changed. No Production environment was changed; no provider request or manual deployment was triggered.
- Vercel deployment history still shows the older `e031d5d` commit READY and the later pre-final-fix `89be54f` deployment ERROR (build-step lint/type error). No deployment exists yet for the current validated `64e5408` head using the newly configured environment.
- No migration, data import, Edge Function deployment, secret/kill-switch setup or browser walkthrough has been performed. Gate B still has zero portion rows. Founder-facing Preview remains deferred.


## CNF commercial-use and portion-weight guidance — 27 December 2026

Official Health Canada CNF user guidance states that CNF may be used for commercial and non-commercial purposes without further permission, requires Health Canada attribution, prohibits presenting the reproduction as an official/endorsed version, and describes portion conversion factors as food-specific generic weights that may differ from local market items. The Open Government Licence – Canada grants commercial reuse but excludes third-party rights the Information Provider is not authorised to license. The CNF source row is approved and records the OGL licence, attribution, storage and redistribution permissions. The importer checks these source fields and preserves source IDs/labels; every converted portion requires user confirmation because generic weights may not match the user's actual food/measure. This is a source-backed operational basis, not a legal opinion; separately identified third-party content remains excluded by the OGL.


## Phase 2 implementation checkpoint — 27 December 2026, 17:50 WAT

### Current approved implementation line
- Branch: `feature/ahuva-intelligence-experience-v1`.
- Draft PR #20 remains OPEN/DRAFT against `feature/ahuva-ai-foundation-v1`; no merge.
- Current head: `77c55b347c16920e6cc162a8a0d9641408455daf`.
- PR #20 currently has 37 changed files, 4,371 additions and 12 deletions.
- No parallel branch created; PR #20 remains the single implementation record.

### Current-head CI — verified PASS
GitHub Actions run #281 / run ID `52140433650` on the current PR head passed:
- 267/267 Ahuva tests.
- CNF portion adapter tests.
- Deno type-check of the gated CNF portion-import Edge Function.
- ESLint on changed Ahuva files.
- TypeScript `tsc --noEmit`.
- Next.js production build.
This is the first current-line checkpoint to pass the complete extended validation sequence.

### Latest correctness change: household measure disambiguation
- User-entered unqualified `cup(s)`, `tablespoon(s)` and `teaspoon(s)` no longer silently default to metric. The response asks the user to identify metric or US measure before food-specific conversion.
- Explicit metric/US measure names remain supported.
- The CNF-specific adapter resolves unqualified CNF household measures as metric because Health Canada's CNF guide specifies metric measurements and documents Canadian metric household equivalents. This source convention is scoped to CNF ingestion only; it is not applied to user-entered measures.
- Regression tests cover ambiguous user measures and CNF metric interpretation.
- Health Canada source: `https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/nutrient-data/canadian-nutrient-file-compilation-canadian-food-composition-data-users-guide.html`.

### CNF 2026 user-defined portions — implementation present, import NOT run
- Added a source adapter, import script, test suite, manual GitHub Actions workflow, OIDC-protected Edge Function and metric household-unit migration.
- The import workflow requires manual dispatch on the approved implementation branch, explicit `confirm_import=yes`, archive SHA verification, GitHub OIDC identity checks, source approval/licence/hash validation and a separately enabled Edge Function.
- Edge Function uses service role only after those checks; writes are idempotent and conflicting existing records fail closed.
- Migration `20261227190000_ahuva_metric_household_units.sql` adds metric cup (250 mL), tablespoon (15 mL) and teaspoon (5 mL) unit definitions.
- Current Gate B still has zero portion rows and lacks those three metric unit definitions. Migration is not applied; import is not dispatched. No DB writes occurred.
- Import remains a separate approval-gated data operation; the user's approval to implement the branch did not authorize applying migrations or importing data.

### Preview gate and Vercel limit
- Current-head CI passed, but no current-head Vercel Preview exists.
- An attempt to create an exact-head Preview was blocked by Vercel's `api-deployments-free-per-day` quota (over 100 deployments; retry after 24 hours). No deployment was created by that attempt.
- Do not use an older READY deployment as a substitute; those deployments predate current integration.
- Preview environment variables are present for the exact branch for the isolated Gate B Supabase connection and Ahuva/DeepSeek approval gates. A project-level Preview DeepSeek key exists; its value was not read or exposed.
- No authenticated browser/mobile walkthrough, live DB integration test, live DeepSeek request, migration or portion import has been performed.
- Founder-facing Preview remains deferred until a current-head deployment can be created, then authenticated walkthrough and live integration acceptance are completed.

### Food-composition licensing research — initial results, not import approval
- USDA FoodData Central explicitly publishes its data under CC0 1.0/public domain and permits reuse without permission; attribution is requested. Strong first candidate for broad commercial coverage, but matching, preparation-state and nutrient completeness still need audit. Source: `https://fdc.nal.usda.gov/api-guide/`.
- UK CoFID 2021 is a candidate under the Open Government Licence; validate the exact downloadable file and third-party rights before importing. Sources: `https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid` and `https://fnnbri.quadram.ac.uk/help/`.
- AUSNUT 2011–13 is published under CC BY 3.0 Australia and FSANZ states commercial and non-commercial reuse is allowed with attribution. It includes third-party contributions; retain per-record provenance and check the acknowledged exceptions. Source: `https://www.foodstandards.gov.au/science-data/monitoringnutrients/ausnut/disclaimer`.
- FAO/INFOODS Western Africa 2019 is CC BY-NC-SA 3.0 IGO; not suitable for commercial product use without separate written permission. Source: `https://www.fao.org/food-composition/tables-and-databases/detail/food-composition-tables/en` and the table's licence statement.
- A Nigeria-specific food composition database is referenced in Nigerian government material, but a commercial reuse licence has not been verified. Treat it as a lead for rights-holder contact, not as an importable source.
- No additional datasets have been downloaded, imported or added to the database.

### Next work
1. Wait for Vercel deployment quota reset; deploy exact current head only.
2. Perform authenticated end-to-end browser/mobile acceptance; test first-step AI understanding, ingredient recognition, clarifications, food selection, household quantities, evidence panel, partial-data states and errors.
3. Validate CNF portion import dry-run and exact source/unit reconciliation. Obtain explicit approval before migration or import execution.
4. Evaluate USDA FDC and CoFID/AUSNUT for actual coverage and provenance, beginning with high-use foods. Do not import FAO WAFCT into the commercial product without separate permission.
5. Continue alias integration only after curated, rights-cleared alias data and locale rules are defined.
