# Ahuva Delivery Roadmap

**Status:** Execution plan established 1 December 2026  
**Authority:** Sanctos Product Directory and the founder-approved Ahuva direction  
**Current implementation batch:** Batch 1 — Unified Cooking  
**Execution boundary:** Continue isolated-branch implementation and validation. This roadmap does not authorise database changes, external AI activation, production changes, merge, or deployment.

## Delivery model

Ahuva will be delivered in independently useful batches. Each batch must provide a complete user outcome, reuse shared foundations, and pass functional, clinical/data, usability, technical, and product-acceptance gates before release.

The batches are not equal-sized estimates. Completion percentages are planning estimates against the scope recorded in the Product Directory, not code-line coverage or a claim of product readiness.

## Current baseline

**Overall Ahuva completion estimate: 10–15%.** This reflects the amount of the full six-destination and connected Ahuva experience that is specified or implemented. It is not a verified delivery metric.

**Batch 1 — Unified Cooking: approximately 25% implemented (planning baseline carried forward; not yet reassessed against the revised scope).** Shared ingredient assignment, independent ingredient uses and amounts, editable amounts, preparation-removal cleanup, clarification completion behaviour, meal/preparation review, ingredient entry and proportions context exist on the isolated feature branch. Automated tests, lint, TypeScript, and production build passed on the latest code-bearing commit. The preview-only Supabase variables are now configured and the latest feature-branch Preview deployment reached READY. Authenticated sign-in, end-to-end usability, clinical validation, and product acceptance remain outstanding.

## Batch plan

### Batch 1 — Unified Cooking (active)

**User outcome:** A person describes a meal they intend to prepare, corrects its preparations, identifies ingredients and relevant quantities, answers only necessary cardiovascular clarifications, and receives trustworthy, practical guidance.

Scope:
- Meal entry and accurate preparation understanding/correction.
- Ingredient and seasoning selection, including shared ingredients with independent per-preparation uses.
- Minimal servings/proportions and cardiovascular clarification.
- Understand my meal guidance.
- How can I make it better? guidance.
- Nutrition estimates only where confirmed data and quantities support them; clear uncertainty otherwise.
- Preparation-specific and combined-meal assessment where supported.

Exit criteria:
- All applicable unified Cooking acceptance criteria in COOKING_EXPERIENCE_SPEC.md pass.
- Ingredient and nutrient sources, provenance, preparation state, and data rights are reviewed.
- Deterministic calculations and clinical rules have documented tests and appropriate clinical/nutrition review.
- Representative global-cuisine journeys pass authenticated end-to-end usability testing.
- No fabricated ingredients, quantities, nutrient values, or unsupported clinical conclusions.
- Founder product acceptance recorded before release.

### Unified Cooking — extended-use capability (within Batch 1)

Extended-use preparation is not a separate delivery batch or route. It is classified per preparation during clarification within the unified Cooking journey.

Scope:
- Contextual identification of preparations whose intended use needs clarification.
- Per-preparation distinction between one-occasion use and extended use across multiple occasions/days.
- Separate ingredient associations, amounts, batch quantity/yield, and assessments.
- Preparation coordination where useful.
- User-confirmed prepared and saved states.
- Evidence-based food handling, cooling, storage, reuse, and discard safeguards.

Exit criteria:
- Mixed sessions containing immediate-use and extended-use preparations work correctly.
- Batch and serving quantities remain distinct.
- Prepared, saved, available, finished, discarded, and consumed states remain distinct.
- Representative food types and storage scenarios pass expert review and end-to-end tests.

### Batch 2 — Snacking

**User outcome:** A person can identify a snack, understand its cardiovascular relevance, assess the intended portion, consider practical improvements, and optionally record what they actually ate.

Exit criteria:
- Snack identification and variant uncertainty are handled honestly.
- Package serving, intended portion, and actual consumed amount are distinct.
- Nutritional and cardiovascular guidance is source-backed.
- Assessment never implies consumption; logging is optional and user-confirmed.

### Batch 3 — Eating Out

**User outcome:** A person can make more informed choices in restaurants and other out-of-home food settings despite limited control over ingredients and preparation.

Exit criteria:
- Menu and dish assessment communicates unknowns.
- Ordering and modification guidance is practical and non-judgemental.
- Unverified restaurant nutrition is never presented as fact.
- Planned orders and menu reviews are distinct from confirmed consumption.

### Batch 4 — Food Given to Me and Fruits

**User outcome:** A person receives appropriate support for food prepared or provided by someone else, and a dedicated experience for fruit choices and portions.

Exit criteria:
- Food Given to Me handles incomplete ingredient and preparation information without demanding unknowable details.
- Fruits has a distinct, useful experience and appropriate portion context.
- Both preserve uncertainty, user choice, source provenance, and optional confirmed consumption.

### Batch 5 — Alcohol

**User outcome:** A person can understand beverage strength, amount, standard-drink context, cardiovascular considerations, and relevant safety concerns without judgement.

Exit criteria:
- Beverage identity, volume, alcohol strength, and standard-drink calculations are explicit and validated.
- Medication, condition, pregnancy, impairment, and other material safety concerns are handled with appropriate escalation.
- No misleading claims that alcohol is required or beneficial for heart health.
- Consumption logging is optional and user-confirmed.

### Batch 6 — Connected Ahuva: History, Hydration, and Shared Records

**User outcome:** A person can review confirmed food and beverage consumption over time, record hydration, correct entries, and understand relevant patterns across Ahuva.

Exit criteria:
- Calendar and history show confirmed consumption, not plans, assessments, or unconsumed preparations.
- Retrospective entries preserve actual consumption date/time.
- Hydration recommendations are contextual, evidence-based, and correctable; no universal fixed target is assumed.
- Shared records preserve source, state, amount, time, confidence, provenance, and corrections.
- Cross-destination data flows pass privacy, consistency, and duplicate-event tests.

## Shared foundations — build once, reuse across batches

1. **Food identity and preparation model:** distinguish ingredients, variants, dishes, preparations, and preparation states.
2. **Food-composition data:** source-specific adapters, licensing review, coverage evaluation, nutrient identifiers/units, preparation state, provenance, and confidence. No dataset is approved for ingestion yet.
3. **Deterministic nutrition engine (Pot Math):** reproducible calculations, explicit units, portion/batch distinctions, missing-data handling, and tests.
4. **Clinical Guard:** evidence-backed cardiovascular rules, safety checks, contraindication handling, uncertainty, and professional escalation.
5. **Shared event and record model:** preserve suggested, selected, intended, prepared, saved, available, consumed, finished, and discarded states without conflating them.
6. **Privacy and consent:** use only relevant, available, consented personal context; preserve correction and deletion requirements.
7. **Global food and language support:** region-aware names and variants without assuming one country's cuisine or database is the default.

These foundations should be designed and validated early, but production database work remains subject to separate authorisation.

## Standard batch delivery gates

Every batch follows the same sequence:

1. Requirements and user journey are complete and conflict-checked against the Product Directory.
2. Data sources, licensing, evidence, clinical and safety dependencies are resolved or explicitly block affected functionality.
3. Interaction design is reviewed before implementation; the user journey must remain low-friction.
4. Implementation is isolated, tested, reviewed, and documented.
5. Representative end-to-end usability, accessibility, privacy, security, and recovery tests pass.
6. Product and clinical acceptance are recorded.
7. Founder authorises merge/release/deployment separately.

A passing build or completed code task is not product acceptance.

## Execution order and governance

- Work on one active batch at a time, beginning with Batch 1 — Unified Cooking.
- Prepare the next batch's requirements while the active batch is being validated, without prematurely implementing it.
- Track work as Active, Next, Backlog, Blocked, or Completed and Verified.
- Keep the Ideas Vault separate from approved delivery batches.
- Do not merge, deploy, migrate databases, or activate external AI without the relevant explicit approval.
- Reassess percentage only when acceptance evidence changes; do not increase it merely because documentation or code volume grows.


## Latest execution update — 1 December 2026

- **Implemented:** Preview-only Supabase URL and anon key configuration for `ahuva/phase-1-short-term-cooking`; isolated Gate B project only.
- **Deployed:** Fresh Vercel Preview from `5e237f475f7821b56f05412ea16bc5b3b0e67553` reached READY.
- **Not yet verified:** Actual sign-in, Supabase auth/session behaviour, protected Ahuva route access, and authenticated Cooking journey.
- **Next active task:** Run the authenticated preview acceptance pass, fix any issues found, then complete the remaining unified Cooking interaction and Guidance dependencies.
- **Blocked:** Source-backed ingredient suggestions and nutrition Guidance remain blocked pending founder decision on a food-composition source and clinical/data controls.
- **Unchanged governance:** No production credentials, schema changes, migrations, production data writes, external AI activation, merge, or production deployment.


## Implementation audit update — 1 December 2026

- **Implemented:** Ambiguous preparation splitting now requires an explicit user review. The proposed first and second preparation names are editable, and no split is applied until the user confirms. This protects combined dishes from being silently separated by a simple “and” heuristic.
- **Deployed to Preview:** Commit `57534d7bcbb510693ebee09fa6c98809bb3d06ad` is deployed at `https://persifix-okdzmmteq-babatunmises-projects.vercel.app`; Vercel reports `READY`.
- **Build evidence:** Next.js compilation, TypeScript completion, and static-page generation are present in the deployment build log. This does not establish interaction correctness or acceptance.
- **Not yet verified:** Automated interaction coverage for the new split-review control and authenticated browser testing remain outstanding. Do not mark the feature Verified until both code-level and user-journey evidence are recorded.
- **Next active work:** Continue the unified Cooking acceptance audit; resolve preparation-recognition edge cases and clarification UX governance; then validate the authenticated Preview journey. Nutrition Guidance remains blocked by source approval, deterministic Pot Math, and clinical review.
- **Approval boundary unchanged:** No schema changes, migrations, production writes, external AI activation, PR merge, or Production deployment.


### Additional acceptance findings — 1 December 2026

- **Clarification presentation remains unresolved:** The current Cooking screen groups applicable clarification questions. Sequential versus grouped presentation remains undecided and the current grouping is provisional, not final product approval.
- **Authentication boundary:** Ahuva/Kitchen pages currently use a client-side session guard. This is adequate only as a navigation/UI gate for the present no-persistence experience; it is not a server-side security boundary. Any future protected data access or writes must enforce authorisation server-side/RLS and pass security tests before use.
- **Preparation recognition:** The current deterministic parser handles clear separators and a narrow set of explicit cooking-method patterns. Ambiguous or combined dishes remain subject to user correction; broader recognition accuracy across global cuisines is not established.


## Shared foundation progress — Pot Math — 1 December 2026

- **Implemented:** Source-attributed food-composition record validation and deterministic Pot Math arithmetic are now present in `src/lib/ahuva/food-composition.mjs` and `src/lib/ahuva/pot-math.mjs` on the isolated feature branch.
- **Calculation contract:** nutrient amount = (value per 100 g edible portion × known edible mass in grams) / 100. Ingredient uses remain independent and source provenance is retained per contribution.
- **Safeguards:** calculation requires an explicitly approved commercial-use source, known positive edible grams, matching preparation states, and compatible units. Missing nutrient values remain unknown; partial subtotals are not totals. No volume-to-mass conversion or imputation is performed.
- **Automated validation:** 30 Ahuva tests passed, ESLint passed for the Ahuva experience and new modules, and TypeScript passed on commit `bd9af5650b7616796e7a49483998823a4f100324`. Full application build was pending at the time of this update.
- **Specification:** `POT_MATH_FOUNDATION_SPEC.md` records the contract, safeguards, non-goals and dependencies.
- **Still blocked:** dataset approval/ingestion, source adapters and canonical nutrient-unit mapping, nutrition/clinical review, Clinical Guard rules, and user-facing meal Guidance.
- **Governance:** no database changes, production writes, external AI activation, PR merge, or Production deployment.


### Pot Math validation result — 1 December 2026

- GitHub Actions run `46714681433` completed successfully: all 30 Ahuva tests, ESLint, TypeScript and full application build passed.
- Vercel Preview for the tested code commit `bd9af5650b7616796e7a49483998823a4f100324` reached READY at `https://persifix-fbh4tu790-babatunmises-projects.vercel.app`.
- Status: **foundation implemented, tested and build-verified**. It is not yet integrated into the meal experience, connected to an approved dataset, or validated for clinical use.


## Food identity foundation progress — 1 December 2026

- **Implemented:** Source-agnostic food identity validation in `src/lib/ahuva/food-identity.mjs` separates ingredient and dish identity, catalogue versus user-entered origin, multilingual/regional names, variants, preparations, preparation state, and ingredient-use relationships.
- **State integrity:** suggested, selected, and used-in-preparation remain distinct; used-in-preparation is not consumed. Amounts are optional and never inferred.
- **Validation:** tests, lint and TypeScript passed on the latest code-bearing commit's validation run; full build was still running at the time of this entry.
- **Specification:** `FOOD_IDENTITY_FOUNDATION_SPEC.md`.
- **Boundary:** no database persistence, dataset ingestion, UI integration, clinical logic or Production changes.


### Food identity validation result — 1 December 2026

- GitHub Actions run `46715225919` completed successfully: all Ahuva tests, ESLint, TypeScript and full application build passed.
- Status: **foundation implemented, tested and build-verified** on the isolated branch.
- Vercel Preview attempts for the newer commits were canceled as subsequent commits superseded them. This is not an application build failure; the new module has no user-facing integration, so no additional Preview deployment is required for this foundation step.


## Nutrient unit normalisation — implementation and validation

- **Implemented:** `src/lib/ahuva/nutrient-units.mjs` normalises mass units (g, mg, µg/mcg) to mg and energy units (kJ/kcal) to kcal when an explicit nutrient dimension is supplied.
- **Integrated into Pot Math:** nutrient aggregation uses canonical units while retaining original source values and units for provenance. Volume units and unknown dimensions are rejected.
- **Validation:** GitHub Actions run `46716113287` passed 46 tests, ESLint, TypeScript and full application build. Run `46716473154`, which includes the dependency audit reporting step, also passed.
- **Remaining:** source nutrient identity mapping and dataset adapters still require review; no data ingestion or clinical Guidance is enabled.

## Dependency security remediation — resolved on isolated branch

- The original audit identified 8 transitive development-dependency vulnerabilities (7 moderate, 1 critical).
- Compatible dependency updates are now recorded in `package-lock.json`: `cross-spawn` 7.1.2, affected `minimatch` 11.0.10, and updated TypeScript-ESLint dependencies.
- The lockfile was regenerated with npm 11.11.0 to preserve Linux platform-specific `libc` selectors for glibc/musl optional dependencies.
- Latest `npm audit` result: **0 vulnerabilities**. Verified again in run `46718612986`.
- GitHub Actions run `46719717969` passed 62 tests, ESLint, TypeScript and full application build.
- Vercel Preview for the latest commit is rate-limited by the platform. This is not a code-build failure. No Production dependency update or deployment occurred.


## Consolidated foundation validation — 1 December 2026

- **Food identity/preparation foundation:** implemented, tested and build-verified.
- **Pot Math arithmetic and nutrient unit normalisation:** implemented, tested and build-verified. Source provenance, missing-value, measurement, preparation-state and unit safeguards are active in the pure calculation layer.
- **Dependency security:** compatible updates applied; npm audit is clean; Linux `libc` selectors retained in the lockfile.
- **Evidence:** GitHub Actions run `46717968418` — 46 tests passed, ESLint passed, TypeScript passed, full application build passed, and npm audit reported zero vulnerabilities.
- **Not yet delivered:** no approved food-composition dataset, no data ingestion or source adapters, no nutrient identity mapping, no clinical rule engine, no user-facing meal Guidance, and no database persistence.
- **Preview limitation:** Vercel reports a build-rate-limit for the latest branch commit. The new foundation is not user-facing, so continue isolated code validation without repeatedly attempting Preview deployments.
- **Governance:** PR #12 remains draft/unmerged; no Production changes, external AI activation, or database migrations.


## Founder delivery pacing decision — 1 December 2026

- Continue implementing the agreed foundational capabilities in sequence; defer broad UI/interaction refinement until the important foundations are in place.
- Do not repeatedly reopen acceptable surfaces for nonessential polish. Record refinement observations for the later end-to-end review.
- Current execution emphasis: unified Cooking foundations, source-agnostic food identity/provenance, deterministic Pot Math, approved data adapters, and clinical safeguards.
- This pacing decision does not waive approval gates for food datasets, ingestion, database changes, external AI, merge, or Production release.


## Food-composition adapter foundation — implementation

- **Implemented:** source-agnostic adapter contract in `src/lib/ahuva/food-composition-adapter.mjs`; no provider-specific client or ingestion code.
- **Source gate:** commercial-use approval must be explicit. Catalogue identity source ID, record ID and version must match. Original source food name, source language/region, licence and attribution are preserved.
- **Pot Math provenance:** per-ingredient contribution now carries source food ID/name, source language/region, source version/licence, source value/unit and normalised value/unit.
- **Validation:** adapter tests include a source-to-Pot-Math path. Latest validation run is queued; update status only after evidence is available.
- **Specification:** `FOOD_COMPOSITION_ADAPTER_SPEC.md`.
- **Not authorised:** dataset choice, API integration, bulk ingestion, database persistence, clinical Guidance, or Production changes.


### Food-composition adapter validation result — 1 December 2026

- GitHub Actions run `46718612986` passed all 54 Ahuva tests, ESLint, TypeScript and the full application build; npm audit reported zero vulnerabilities.
- Status: **adapter foundation implemented, tested and build-verified**.
- The adapter-to-Pot-Math test confirms source food identity and provenance survive through deterministic calculation.
- No dataset has been selected or imported; source approval, provider-specific adapters, API integration and database persistence remain gated.


## Cooking session identity integration — implementation and validation

- **Integrated:** `src/lib/ahuva/cooking-session.mjs` now validates the Cooking session before the user can mark meal details reviewed.
- **Stable identities:** ingredients added to multiple preparations through the shared-ingredient flow share one ingredient identity ID while retaining distinct ingredient-use IDs and preparation-specific amount context.
- **Correct semantics:** intended ingredients are `selected`, not `used` or `consumed`. Amount strings are preserved as user context and are not converted into gram weights.
- **Preparation-state boundary:** the current UI does not capture explicit raw/cooked/processed/prepared state. The validator does not infer it; composition-backed calculations must wait until this state is captured and validated.
- **Validation:** GitHub Actions run `46719717969` passed all 62 Ahuva tests, ESLint, TypeScript and full application build; npm audit reported zero vulnerabilities.
- **Preview limitation:** Vercel build-rate limit prevents a new browser Preview for this increment. It is build-verified but not yet browser-accepted.


## Explicit ingredient-to-food-record matching — 1 December 2026

- **Implemented:** `src/lib/ahuva/food-record-matching.mjs` defines a source-agnostic validation contract for linking a user-entered ingredient identity to one exact source-backed food-composition record.
- **Required safeguards:** user confirmation; explicit ingredient-level preparation state; exact record and source-version provenance for catalogue identities; source licence/attribution; and explicit commercial-use approval.
- **No automated substitution:** no fuzzy matching, confidence ranking, state inference, source substitution, or dataset approval.
- **Modelling decision:** preparation state for nutrient matching is an ingredient-use property, not a single state inherited from the dish. A dish may contain ingredients in different states; propagating one dish-level state would create false matches.
- **Not yet connected:** no ingredient-level state control or catalogue matching UI is implemented. The source remains unapproved and no food data has been imported.
- **Specification:** `FOOD_RECORD_MATCHING_SPEC.md`.
- **Validation:** GitHub Actions run `46727117945` passed 68 tests, ESLint, TypeScript, full application build, and npm audit (0 vulnerabilities).


## Ingredient-level preparation state capture — 1 December 2026

- **Implemented:** Cooking now records optional, explicit preparation state per ingredient use (`raw`, `cooked`, `processed`, or `prepared`).
- The neutral default is “not specified”; users are not forced to answer before ordinary meal review, and Ahuva never infers a state.
- The state belongs to each ingredient use, not the shared ingredient identity. Shared ingredients can have different states in different preparations.
- Unsupported values are rejected; changing the state invalidates the current review.
- Source-backed food-record matching and nutrient calculation remain blocked until an explicit supported state and an approved source-backed record are available.
- Tests cover mixed states within one dish, unsupported states, and the ability to review a meal without inventing a state.


### Ingredient-level preparation state CI verification
- GitHub Actions run [46728107084](https://github.com/Babatunmise/persifix/actions/runs/46728107084) passed on the code commit containing this increment.
- 72 tests passed; ESLint, TypeScript, and the full application build passed; npm audit reported 0 vulnerabilities.
- The subsequent Product Directory and PR-description commits are documentation-only.


## Latest execution update — global food aliases and corrected Preview — 1 December 2026

- **Implemented:** deterministic global food alias resolution on the stacked PR #13 branch. Only reviewed, verified exact aliases can propose an internal food identity; ambiguous matches are blocked and user confirmation is mandatory.
- **Specification:** `FOOD_ALIAS_RESOLUTION_SPEC.md`.
- **Validation:** GitHub Actions run [46733344804](https://github.com/Babatunmise/persifix/actions/runs/46733344804) passed 79 Ahuva tests, ESLint, TypeScript, full application build, and npm audit (0 vulnerabilities).
- **PR status:** PR #12 remains draft/unmerged against `product-directory`; PR #13 remains draft/unmerged and stacked on PR #12. The alias foundation is not yet merged into the Product Directory base branch.
- **Preview configuration:** branch-specific Supabase URL and anon key have now been added to `ahuva/global-food-alias-foundation`, scoped to Preview and the isolated disposable Gate B Supabase project only. Production remains untouched.
- **Deployment:** fresh Vercel Preview `dpl_EhJ7mJ9C1rYo5i25FRwczq9Pb4qn` reached READY for commit `1687961fb3aacea21f4861c347747b8cb378d7a2`. READY means the build completed; it does not establish that Supabase sign-in, session handling, or the protected Ahuva journey works. Those require browser acceptance.
- **Current product assessment:** a useful structural and technical foundation exists, but Ahuva is not yet an intelligent, clinically grounded or complete companion. The unified route and first deterministic per-preparation lifecycle clarification interaction are implemented and CI-verified; AI relevance targeting, batch/storage guidance, authenticated browser testing, and product acceptance remain outstanding. Do not increase the completion estimate until acceptance evidence changes.
- **Next:** verify the corrected Preview through sign-in and the authenticated Cooking journey; continue the unified Cooking foundations and acceptance gaps. Broad UX refinement remains deferred until the core foundations are in place.
- **Blocked / not authorised:** dataset selection and ingestion, source-backed nutrient Guidance, Clinical Guard activation, external AI activation, database changes, merge, and Production release remain subject to their existing approval gates.


## Founder direction update — unified Cooking — 2 December 2026

- **Decision:** Cooking has one user-facing route. Remove the Short-term Cooking / Long-term Cooking choice and do not treat them as separate user journeys or delivery batches.
- **Lifecycle classification:** During contextual clarification, Ahuva identifies which individual preparations need intended-use clarification and asks whether each is for one occasion or will be eaten across multiple occasions/days. Classification belongs to the preparation, not the whole meal.
- **Example:** In a meal of white rice and fish stew, the rice may be immediate-use while the stew may be an extended-use batch. Ahuva must ask about the stew's intended use when it is not already clear, then apply the appropriate batch and food-safety requirements.
- **Build impact:** The existing Short-term route becomes the unified Cooking route. The separate Long-term route and chooser are removed; extended-use handling becomes part of the same session and preparation model.
- **Execution:** Update the authoritative Cooking specification, implementation authorisation, and code on a new isolated branch stacked on PR #13. This does not authorise database changes, external AI activation, merge, production changes, or deployment.


## Unified Cooking implementation update — 2 December 2026

- **Branch / PR:** `ahuva/unified-cooking-route`, draft PR #14, stacked on PR #13 and PR #12.
- **Route consolidation:** `/kitchen/cooking` now renders the unified Cooking experience directly. Legacy `/short-term` and `/long-term` routes redirect to the canonical route. The separate chooser and long-term orientation component were removed.
- **Lifecycle capture:** the clarification stage records intended use independently for each preparation: one occasion, across several days, or undecided. The source-independent contract does not infer a missing value and only enables extended-use handling after explicit selection.
- **CI:** GitHub Actions run [46834500471](https://github.com/Babatunmise/persifix/actions/runs/46834500471) passed Ahuva tests, ESLint, TypeScript, dependency-audit gate, and full application build.
- **Preview:** Vercel deployment `dpl_B89zpFMmpFwD3Nv2RkXwPSXwAMUm` reached READY for code commit `611393e5cde33971fdfa875fac5c5a2e55ec16a2` after the branch-scoped Preview-only Supabase URL and active legacy anon key were corrected for the isolated disposable Gate B project. The deployment URL is `https://persifix-anp2ftqh3-babatunmises-projects.vercel.app`; the legacy short-term and long-term URLs resolve to `/kitchen/cooking`. This confirms deployment readiness only; authenticated sign-in and the interactive Cooking journey remain unverified.
- **Outstanding:** AI-driven selection of which preparations need lifecycle clarification; batch/yield capture; evidence-based cooling, storage, handling and reuse guidance; DeepSeek integration; authenticated browser acceptance; clinical/nutrition review.
- **Governance:** PR #14 remains draft and unmerged. No database changes, dataset ingestion, external AI activation, merge, Production changes, or Production deployment.


## Founder requirement — AI-led meal decomposition — 2 December 2026

- **Requirement:** Ahuva must understand a natural-language meal entry as a meal containing one or more distinct preparations. For example, “rice with vegetable soup” must become separate rice and vegetable-soup preparations, linked to the same meal but not merged.
- **Preparation-specific clarification:** Ahuva must decide independently which preparation needs an intended-use follow-up. Rice may be for one occasion while the vegetable soup is intended across several days. The user's answer for one preparation must not determine another preparation's lifecycle.
- **Interaction standard:** Ask only relevant questions that resolve material uncertainty or change the next steps. Let the user correct the decomposition naturally; do not require manual dish-by-dish entry when the description is already clear.
- **Data integrity:** Keep each preparation's ingredients, amounts, method, lifecycle intention, batch context and assessment separate. AI interpretation is a proposal, not user confirmation; never infer extended use from cuisine, dish type, customary practice or quantity alone.
- **Implementation boundary:** This requirement is now part of the authoritative Cooking specification and acceptance criteria. AI provider integration/activation remains separately gated and is not authorised by this requirement.
- **Priority:** Complete the current Preview sign-in and Cooking acceptance pass first. Then implement and test the preparation-decomposition and clarification-targeting capability as part of the existing unified Cooking batch, without opening a separate route or prematurely expanding UI refinement.
