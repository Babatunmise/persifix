# Kitchen Studio Data Model v1.2 — Existing Schema Reuse and Remediation Proposal

**Date:** 4 December 2026  
**Owner:** Argus — product/governance; Hephaestus — implementation  
**Status:** Proposal for founder approval; not an executable migration  
**Scope:** Cooking, Pantry, Grocery Intelligence, Saved Preparations and optional Food History  
**Baseline:** AHUVA-002 schema v1.1.0 already applied to the disposable validation project; Sanctos production project remains untouched.

---

## 1. Executive recommendation

**Reuse the existing AHUVA-002 v1.1.0 schema as the foundation. Do not rebuild the database or create a second Ahuva project.**

The disposable project already contains 31 Ahuva tables, 31 RLS policies, 86 indexes, 389 constraints, 56 foreign keys, three Ahuva consent functions and one trigger. The core ownership and isolation tests passed. The schema is not ready for product use, however: Gate B was explicitly recorded as **NOT PASSED** because pantry-storage consent withdrawal left existing pantry data and stale session mutations were accepted without parent-revision compare-and-set enforcement. Trusted session/pantry/timer/deletion/retention operations were also absent.

The current product requirements have also advanced beyond v1.1.0. That schema does not structurally model preparation-local ingredients and steps, grocery lists/purchase confirmation, saved prepared batches, or separate consumption events. It is therefore a foundation, not a complete Kitchen Studio data model.

This proposal adds the minimum structures and trusted operations required by the approved product experience while preserving the existing ownership, consent and RLS foundations.

## 2. Verified current state

### Supabase environments

| Environment | Verified state |
|---|---|
| `sanctoss` — existing Sanctos project | Healthy; existing Sanctos tables; no Ahuva v1.1.0 schema applied; not modified |
| `ahuva-gate-b-disposable` | Healthy disposable project; AHUVA-002 schema v1.1.0 applied for the previous authorised synthetic Gate B run; no synthetic test records remain |

The disposable schema has owner-scoped SELECT policies. Authenticated clients do not have direct INSERT/UPDATE/DELETE privileges on Ahuva tables. Trusted writes are intended to occur through server-side operations using the server-only service role. The three public consent functions are executable only by service_role; the private rate-limit function is separately restricted. No application write integration is accepted merely because the schema exists.

### Gate B evidence

**Passed:** table/RLS inventory; two-user SELECT isolation; anonymous access denial; direct client DML denial; composite foreign-key ownership; idempotency uniqueness; timer-state shape constraints; consent revision compare-and-set; session child cascade; tombstone survival; synthetic account deletion cascade.

**Failed:**
1. Pantry-storage consent withdrawal did not remove existing pantry records.
2. A stale session mutation was accepted while the parent session revision had not advanced.

**Not supplied / not verified:** atomic trusted session mutation; parent/child revision compare-and-set; pantry mutation and withdrawal cleanup; trusted timer transitions; deletion processing; automatic retention/purge worker; complete server-side consent enforcement across persistent writes.

The authoritative evidence is `docs/ahuva/AHUVA-002-gate-b-validation-report.md` on `feature/ahuva-definitive-realignment`. Gate B remains not passed. Do not promote v1.1.0 or infer safety from its 31 RLS policies.

## 3. v1.1.0 product-model gaps

| Area | Existing v1.1.0 foundation | Gap against current Kitchen Studio requirements |
|---|---|---|
| Cooking session | `ahuva_cooking_sessions`, revision, plan snapshot | No structured preparation records within one meal |
| Ingredients | `ahuva_session_ingredients` | Ingredient uses attach to the session, not a preparation; no suggested/selected/used/rejected lifecycle |
| Steps and timers | `ahuva_session_steps`, `ahuva_session_timers` | No preparation-local ownership for steps/timers |
| Pantry | `ahuva_pantry_items` | No explicit current availability/last-confirmed state or purchase provenance relationship |
| Grocery Intelligence | None | No grocery list, agreed item or partial purchase records |
| Saved Recipes | `ahuva_saved_recipes` | Recipe template is not a prepared batch with current availability |
| Completed meals | `ahuva_completed_meals` | Completion is not a separate prepared-batch and consumption lifecycle |
| Food History | No consumption event table | Actual consumption must be a separate optional confirmed event |
| Nutrition source | `ahuva_nutrition_sources`, `ahuva_food_nutrition` | No dedicated CNF source code/description, source quality, observations, standard error or source update date |
| Nutrition calculations | `ahuva_nutrition_calculations`, calculation items | One source-nutrition FK per item does not fully express multi-source contribution lineage |
| Session integrity | `ahuva_session_mutations` | Constraints exist, but no trusted compare-and-set mutation operation enforces the parent revision |
| Consent withdrawal | Consent event ledger and helper | Pantry cleanup and stale-write prevention are not implemented |
| Retention/deletion | Expiry fields and deletion-request table | No trusted processor or scheduled purge worker |

## 4. Proposed additive v1.2.0 model

This is an additive proposal. Existing v1.1.0 tables remain the foundation; do not replace them or rewrite unrelated Sanctos tables.

### A. Preparation-local Cooking

**New table: `ahuva_session_preparations`**
- `id`, `session_id`, `user_id`
- `name`, `sort_order`, `preparation_status`
- `use_intent`: `single_occasion`, `extended_use`, `undecided`
- `use_intent_confirmed_at`
- `batch_yield_quantity`, `batch_yield_unit`, `servings`
- `method_summary`, timestamps
- Composite ownership FK to the parent session and unique preparation identity within the session.

A single meal such as “rice with vegetable soup and grilled fish” becomes one session with three preparation records. Each preparation has independent ingredients, intended use, quantities, methods, batch/yield and assessment.

**Extend `ahuva_session_ingredients`:**
- Add `preparation_id` with a composite FK to the owning session preparation.
- Add `use_state`: `suggested`, `selected`, `confirmed_used`, `rejected`.
- Add explicit `preparation_state`: `raw`, `cooked`, `processed`, `prepared`, `unknown`.
- Preserve quantity, unit, food identity and provenance.
- A shared ingredient identity may appear in multiple preparations, but each use has its own quantity and state.

**Extend `ahuva_session_steps` and `ahuva_session_timers`:**
- Add nullable `preparation_id` for preparation-local steps and timers; session-level steps remain possible.
- Enforce composite parent/session/user ownership.
- A timer transition must be server-authoritative and validated against current state.

### B. Pantry and Grocery Intelligence

**Extend `ahuva_pantry_items`:**
- Add `availability_state`: `available`, `low`, `out`, `expired`, `unknown`.
- Add `last_confirmed_at`, `confirmation_source` and optional `grocery_item_id`.
- Keep quantity optional; do not force exact inventory accounting.
- No automatic deduction when an item is selected or used in Cooking.
- Only user-entered or explicitly confirmed obtained items can become available Pantry records.

**New table: `ahuva_grocery_lists`**
- Owner, title, status, timestamps and optional originating session.
- Statuses: `draft`, `agreed`, `shopping`, `partially_obtained`, `completed`, `cancelled`.

**New table: `ahuva_grocery_items`**
- List/user identity, food identity or unresolved display name, quantity/unit, status, confirmed obtained quantity, confirmation timestamp, optional pantry link, idempotency key.
- Statuses: `suggested`, `agreed`, `obtained`, `partially_obtained`, `not_obtained`, `cancelled`.
- A grocery suggestion or agreed list item does not create Pantry stock. Only explicit purchase/obtained confirmation does.
- Partial purchases are supported; repeated confirmation is idempotent.

### C. Saved Preparations and Food History

Keep `ahuva_saved_recipes` as the reusable recipe/template concept. It is not a cooked batch.

**New table: `ahuva_prepared_batches`**
- Owner, source session/preparation, confirmed preparation snapshot, prepared time, yield and unit, available quantity, storage details, status, timestamps.
- Statuses: `available`, `needs_attention`, `finished`, `discarded`.
- Create only after the user confirms that the preparation was actually made and chooses to save it.
- Reusing part of a batch updates only the confirmed remaining quantity; do not infer consumption.
- Finished/discarded batches leave current availability but retain their historical record under the retention policy.

**New table: `ahuva_consumption_events`**
- Owner, prepared batch, optional source session, consumed quantity/unit, actual `consumed_at`, idempotency key and timestamp.
- Consumption is optional and requires explicit user confirmation.
- Saving a batch, preparing a meal, or completing Cooking never implies that it was eaten.

### D. Nutrition provenance

**Extend `ahuva_nutrition_sources`:**
- Source-file name and SHA-256, retrieval URL/date, source terms/version, commercial-use decision, attribution requirement and review evidence.
- Preserve the existing `review_status`; no source becomes importable until approved.

**Extend `ahuva_food_nutrition`:**
- Preserve exact published source value and existing basis/unit/preparation state.
- Add source value classification, source code, exact source description, observations, standard error and source last-updated date.
- Add import batch/version and source row identifier.
- Missing remains missing; assumed-zero, provisional and industry-undocumented values must not silently become exact meal totals.
- Preserve external-reference, label-declared, literature-derived and regulatory-adjusted quality labels.

**Calculation lineage:**
- Add a calculation-source junction if one nutrient result is contributed by multiple food-source rows; otherwise preserve a complete immutable source snapshot. A single source FK must not hide multi-source provenance.

No food-composition dataset is imported by this proposal. CNF and FDC profiles are source research only.

## 5. Trusted server operations required

The service role bypasses RLS. Therefore every persistent write must pass through a narrow trusted operation with a verified caller identity, owner binding, consent check and atomic state transition. Do not expose service-role credentials to the browser.

Required operations:

1. **`ahuva_apply_session_mutation`** — lock the parent session, validate exact `base_revision`, enforce idempotency, apply parent and child changes in one transaction, advance revision, record mutation result. Stale writes return a conflict and write nothing.
2. **`ahuva_change_consent` / withdrawal operation** — lock the user/scope, compare expected revision, append the new event, block stale writes and delete/process all records in the withdrawn scope atomically before reporting success. Pantry-storage withdrawal must remove existing Pantry rows.
3. **`ahuva_transition_timer`** — validate current timer state and derive timestamps from server time.
4. **`ahuva_confirm_grocery_purchase`** — idempotently record obtained/partial quantities and create/update Pantry only for explicitly confirmed obtained quantities.
5. **`ahuva_save_prepared_batch`** — accept only a user-confirmed prepared state; do not create from a plan or AI proposal.
6. **`ahuva_record_consumption`** — create an optional actual-consumption event, idempotently, without inferring it from preparation.
7. **`ahuva_process_deletion_request`** — perform scoped and account deletion with an auditable completion result.
8. **Retention worker** — process expired session context, sessions, completed snapshots, calculations, feedback and tombstones according to the approved retention schedule.

All SECURITY DEFINER functions must set a fixed safe search path, validate caller identity/role, and have explicit EXECUTE grants. No public or anonymous execution. Keep the existing HEP-002 rate limiter and route protections unchanged.

## 6. Acceptance tests before Kitchen Studio data is accepted

- One session can hold multiple preparations; ingredients, steps, lifecycle, quantities and nutrition remain preparation-local.
- A shared ingredient used in two preparations retains two separate ingredient-use records.
- Lifecycle is user-confirmed per preparation; cuisine, quantity and dish type never infer it.
- Pantry-storage consent withdrawal removes existing Pantry data and prevents queued stale writes.
- A stale session mutation is rejected against the current parent revision; a concurrent valid mutation advances revision once.
- Duplicate idempotency keys do not duplicate ingredient, purchase, batch or consumption events.
- Grocery suggestions and agreed items do not appear in Pantry before purchase confirmation.
- Partial purchases add only confirmed obtained quantities to Pantry.
- Selecting a Pantry item in Cooking does not deduct it.
- A planned meal cannot create a prepared batch.
- A prepared batch is not a saved recipe template and is not assumed consumed.
- Partial batch consumption updates only confirmed remaining availability.
- Consumption is a separate optional event with the actual date/time.
- Timer transitions use server time and reject stale/invalid transitions.
- Deletion and retention workers process records correctly and idempotently.
- Source metadata and nutrient-quality classifications survive import and calculation.
- Two-user ownership, anonymous access, direct-DML denial and all RLS checks pass in the disposable project.
- No unresolved critical privacy, security, food-safety or data-integrity defect remains.

## 7. Delivery gates

| Gate | Work | Approval boundary |
|---|---|---|
| D1 — Product/data contract | Confirm preparation, grocery, pantry, batch and consumption states | Founder accepts the data model |
| D2 — Disposable remediation | Add trusted consent cleanup and session CAS operations; rerun failed Gate B tests | Requires explicit authorisation for schema writes to the disposable project only |
| D3 — v1.2 additive schema | Add preparation, grocery, batch, consumption and provenance fields/tables | Requires explicit authorisation for a versioned disposable migration |
| D4 — Trusted operations | Implement server-side RPCs, retention/deletion processing and tests | Code implementation within approved scope |
| D5 — App integration | Connect Cooking, Pantry, Grocery Intelligence, Saved Preparations and session recovery | Authenticated Preview acceptance |
| D6 — Nutrition integration | Approve source manifest, validate matches, ingest approved source snapshot and test Pot Math | Separate data-ingestion approval; no Production write |
| D7 — Final Kitchen acceptance | Run all integrated scenarios and clinical, safety, accessibility, privacy and security review | Founder sign-off |
| Production | Production migration/deployment | Separate explicit approval; not included here |

## 8. Current approval request

Argus recommends reusing the existing disposable schema and applying the additive v1.2 design only after founder review. The immediate engineering blockers are the two failed Gate B cases and missing trusted operations. The current product scope additionally requires preparation-local records, grocery lists, prepared batches, consumption events and full source provenance.

**Requested founder decision:**
- Approve this v1.2 data-model direction.
- Authorise Hephaestus to remediate and extend **only** the existing disposable project `ahuva-gate-b-disposable`, using synthetic data, with versioned migrations and a complete Gate B rerun.
- Confirm that `sanctoss` Production, production migrations, Production credentials, merge/release and external AI activation remain excluded from this authorisation.

No database changes have been made while preparing this proposal.
