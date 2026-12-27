# Ahuva Kitchen Studio — Phase 2 security, deployment and data-source addendum

**Date:** 27 December 2026, 19:20 WAT  
**Status:** Read-only verification and research. No application, database, deployment, provider or import settings changed.

## 1. Current implementation and CI

- PR #20 remains OPEN/DRAFT and unmerged against `feature/ahuva-ai-foundation-v1`.
- PR head remains `77c55b347c16920e6cc162a8a0d9641408455daf`.
- GitHub Actions run #282 (`52140438640`) on that exact head passed:
  - 267/267 Ahuva tests;
  - CNF portion adapter tests;
  - Deno type-check of the gated import Edge Function;
  - ESLint;
  - TypeScript;
  - Next.js production build.
- Vercel deployment `dpl_FJ9H1r6rX9yKr3vaRdQGePhAKGeq` is READY, but its Git metadata identifies commit `d3731095e571fda9110bcda6133cc8ec7ba950e7` (message: `test(ahuva): cover ambiguous household measure sizes`), not the current PR head. Its alias is `persifix-git-feature-ahuva-intelli-707fd6-babatunmises-projects.vercel.app`. It must not be used for current-head acceptance.
- A Vercel deployment lookup filtered by exact current head `77c55b347c16920e6cc162a8a0d9641408455daf` returned zero deployments.
- The earlier current-head deployment attempt was blocked by Vercel's daily deployment quota (>100 deployments/day; retry after 24 hours). A later READY deployment exists, but it is for the older `d373109` commit. This resolves the apparent status discrepancy: a Preview is READY, but no Preview for the exact PR head is verified.
- Do not substitute the older READY deployment or retry deployment before the quota reset.

## 2. Gate B database — current read-only checks

Project: `ahuva-gate-b-disposable` (`ebozlidprmsvbcsepzpz`), ACTIVE_HEALTHY. The main `sanctoss` project remains INACTIVE and was not touched.

Current exact counts:
- `ahuva_food_portions`: 0 rows.
- Metric household unit definitions (`cup_metric`, `tbsp_metric`, `tsp_metric`): 0 rows.
- `ahuva_food_aliases`: 0 rows.

The pending migration `20261227190000_ahuva_metric_household_units.sql` remains unapplied. CNF portion import remains unrun. No database writes occurred.

### Security and performance advisor snapshot

- Security warning: leaked-password protection is disabled.
- Informational security finding: RLS is enabled without a policy on `private.api_rate_limits`. This is a private-schema table; inspect its intended service-only access model before changing it.
- Performance findings: 33 unindexed foreign keys and 14 RLS auth-function init-plan warnings. These are performance findings, not evidence of cross-user access by themselves.
- No advisor remediation was applied.

### Cooking-session compare-and-swap gap

Read-only inspection confirms:
- Authenticated users have direct `INSERT`, `SELECT` and `UPDATE` table privileges on `public.ahuva_cooking_sessions`.
- Owner-scoped RLS policies restrict the rows to the authenticated owner, but the UPDATE policy does not enforce revision monotonicity or compare-and-swap.
- `public.ahuva_save_cooking_session(...)` is SECURITY INVOKER, requires `auth.uid()`, and checks `revision = p_expected_revision` before updating. Authenticated users can also bypass that function's revision check through their direct table UPDATE grant.
- This is a concurrency/integrity boundary gap for the older persisted cooking-session model. The current lean meal-intelligence UI does not persist sessions through this table. Do not expose the older persistence path as production-ready until it is resolved.
- A secure remediation must preserve owner isolation and RPC functionality while preventing direct table writes from bypassing the revision check. The function's security mode and grants need a carefully reviewed migration. The existing Gate B migration history is not fully represented in repository migration files, so recover/version the exact schema lineage before applying any migration. No fix was applied.

## 3. Food-composition source research — updated candidates, not approval

### USDA FoodData Central

- USDA states FDC data are public domain/CC0 1.0; attribution is requested.
- Latest downloads include October 2026 Foundation Foods, SR Legacy (final 2018 release), FNDDS 2021–2023, and Branded Foods.
- Current FDC search index reports 424 Foundation Foods, 7,793 SR Legacy foods, 5,428 FNDDS foods, and 434,125 branded foods. Branded records are label/product data, not a substitute for generic ingredient composition.
- The Foundation Foods update log includes fonio, several plantain maturity states and sorghum products, which is relevant to some West African ingredients. This still does not establish comprehensive Nigerian/West African coverage.
- Candidate for the commercial baseline, but audit exact food coverage, nutrient completeness, edible-basis semantics, preparation states, portions and data-type provenance before import.

Sources:
- https://fdc.nal.usda.gov/api-guide/
- https://fdc.nal.usda.gov/download-datasets/
- https://fdc.nal.usda.gov/data-documentation/
- https://fdc.nal.usda.gov/log/

### AUSNUT 2023

- Current FSANZ dataset: 3,741 foods, 58 nutrient values and 9,816 food measures.
- FSANZ documents that nutrient values derive from laboratory analysis, product labels, recipe calculations and international datasets. Food details include derivation and sampling details; measures also have derivation/source metadata.
- This is a strong candidate for a regional supplement and potentially valuable for food-specific measures. It is an Australian food-supply survey, not a global database. Any imported records must retain derivation, source country, sampling, preparation and recipe/label status; do not treat every value as a direct analytical measurement.
- FSANZ's general copyright page states CC BY 4.0 applies to website material except third-party material. The exact workbook's licence and all third-party exceptions still require file-level verification before import.

Sources:
- https://www.foodstandards.gov.au/science-data/food-nutrient-databases/ausnut/data-files
- https://www.foodstandards.gov.au/science-data/food-nutrient-databases/ausnut/food-nutrients
- https://www.foodstandards.gov.au/science-data/food-nutrient-databases/ausnut/food-measures
- https://www.foodstandards.gov.au/legal-policies/copyright

### CoFID 2021

- The UK government publication provides a 2021 food-composition dataset and user guide. The 2021 user guide states Crown copyright and re-use under Open Government Licence v3.0, excluding third-party material.
- The separate CoFID API currently states CC BY-NC-SA 4.0 and explicitly excludes commercial use. Do not assume the API licence is the same as the downloadable 2021 dataset licence; use only the downloadable source after file-level rights review.
- CoFID is a UK food-supply reference layer, not a global dataset. It may complement FDC and AUSNUT for appropriate foods.

Sources:
- https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid
- https://assets.publishing.service.gov.uk/media/60538e66d3bf7f03249bac58/McCance_and_Widdowsons_Composition_of_Foods_integrated_dataset_2021.pdf
- https://fnnbri.quadram.ac.uk/developer-tools/

### Source strategy proposal (not approved)

Use USDA FDC as the first broad commercial baseline; evaluate AUSNUT 2023 and CoFID 2021 as separately attributed regional supplements after rights and data-quality review. Preserve CNF as an existing Canadian reference layer only after import reproducibility and third-party rights evidence are recovered. Do not use FAO/INFOODS Western Africa 2019 in the commercial product without separate written permission; its published licence is non-commercial. Nigerian food-composition sources remain leads until commercial rights are verified.

No dataset was downloaded, selected, imported or approved by this addendum.

## 4. Next actions

1. Wait for the Vercel daily deployment quota reset, then deploy exact PR head `77c55b3` to Preview only.
2. Complete authenticated end-to-end acceptance of first-screen AI understanding, natural-language ingredient extraction, necessary clarifications, food identity confirmation, quantities, incomplete-data states and evidence panel.
3. Prepare a read-only/dry-run coverage and provenance audit for FDC, AUSNUT 2023 and CoFID 2021, prioritising common ingredients and Nigerian/West African foods. No import without separate approval.
4. Keep CNF migration/import approval-gated; first validate the archive hash, unit reconciliation and dry-run output.
5. Resolve the cooking-session direct-write/revision bypass and leaked-password protection before enabling that persistence/auth surface for production.
6. Keep PR #20 open/draft. No merge, migration, import, Edge Function deployment, provider activation or Production release is authorised by this checkpoint.


## Preview AI visibility gate correction — 27 December 2026, 19:25 WAT

- Read the current PR-head client component: `AhuvaMealIntelligenceStudio` sets its visible AI control from `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_AI_ENABLED === "true"`.
- The branch-scoped Preview environment previously had the server-side approvals (`SANCTOS_EXTERNAL_AI_APPROVED=true` and `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=true`) but did not have the public client visibility flag. This meant the UI could remain disabled even while server approvals were configured.
- Added `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_AI_ENABLED=true` to Vercel Preview only, scoped specifically to `feature/ahuva-intelligence-experience-v1`. Variable ID: `bVyEYIRYcZoAtjXV`. Read-back confirmed all five expected branch-scoped variables. No Production environment was changed.
- This does not deploy the branch or send a provider request. The server-side approval gates and explicit user consent remain required. The next exact-head Preview deployment must verify that the client flag is embedded and that the first-screen AI flow works end to end.


## Cooking-session security boundary — deeper read-only verification, 27 December 2026, 19:41 WAT

The Gate B catalog was queried again; no writes were performed.

- Supabase migration history currently lists 14 applied migrations from `20261125014438` through `20261205115535`. This is the database's recorded migration history; the active PR #20 branch contains only the new metric-household-units migration in `supabase/migrations`, so repository migration lineage still needs reconciliation before creating a production-safe corrective migration.
- `public.ahuva_cooking_sessions` has authenticated grants for INSERT, SELECT and UPDATE. RLS policies are owner-scoped: INSERT checks `auth.uid() = user_id`; SELECT checks owner and `deleted_at IS NULL`; UPDATE checks owner and not-deleted in USING, and owner in WITH CHECK. There is no policy-level revision check.
- No user-defined triggers exist on `ahuva_cooking_sessions`.
- The table has a positive-revision constraint, but no constraint that enforces exactly +1 per update or compare-and-swap. It includes `last_mutation_id`, and a composite FK to `ahuva_session_mutations`, which must be understood before altering revision or mutation semantics.
- `ahuva_save_cooking_session(...) ` is SECURITY INVOKER, explicitly checks `auth.uid()`, validates payload sizes and inputs, and updates only where owner, active/deleted state and expected revision match. Its ACL allows authenticated and service_role execution. Because authenticated users also have direct UPDATE, this function's revision check is bypassable via direct table updates.
- A possible remediation design to review (NOT implemented): revoke direct UPDATE from authenticated, then provide a narrowly scoped authenticated RPC that retains the expected-revision predicate, owner check, payload validation, fixed search_path and tightly scoped EXECUTE grants. Because the current RPC is SECURITY INVOKER, simply revoking UPDATE would break it; converting it to SECURITY DEFINER requires a security review of every referenced table/function, explicit owner checks and least-privilege grants. Do not change function mode or grants until all dependent tables, mutation ledger behavior, RLS policies and historical migration lineage are reconciled.
- Current lean Ahuva meal-intelligence UI does not use this persisted cooking-session table, so this is a known hardening item rather than a blocker to testing the non-persistent meal-intelligence flow. Do not expose this persistence path in production until fixed and independently tested.

Exact-head Vercel lookup was repeated at 19:41 WAT for SHA `77c55b347c16920e6cc162a8a0d9641408455daf`; it still returned zero deployments. This remains blocked by the earlier daily deployment quota window; do not retry until the 24-hour reset.


### Related persistence-table access review — 19:43 WAT

Additional read-only review of `ahuva_session_mutations`, `ahuva_session_context` and `ahuva_saved_recipes`:

- `ahuva_session_mutations`: authenticated SELECT only, owner-scoped RLS read policy; service_role has INSERT and SELECT. No authenticated INSERT/UPDATE/DELETE grants were found. This appears intended as a server-written mutation ledger; confirm the server write path before any change.
- `ahuva_session_context`: authenticated SELECT/INSERT/UPDATE/DELETE grants. RLS is owner-scoped, and INSERT policy checks that the referenced session belongs to the user and is not deleted. UPDATE policy checks owner but does not bind changes to a session revision. The save RPC deletes/reinserts context transactionally, but authenticated direct writes can also bypass that coordinated path.
- `ahuva_saved_recipes`: authenticated SELECT/INSERT/UPDATE grants. RLS is owner-scoped; INSERT also checks an optional source session belongs to the user. Direct UPDATE is owner-scoped but not revision-coordinated with the source session.
- No user-defined triggers were found on these related tables either.
- This broadens the persistence hardening scope: do not solve only the session row's UPDATE grant. Review the complete session/context/recipe/mutation write model together, decide which tables are intended for direct client access, and then expose a coherent least-privilege RPC boundary. Current lean UI does not use this legacy persistence path. No changes made.
