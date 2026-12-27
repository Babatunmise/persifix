# Kitchen Studio — Acceptance Contract & Phase Execution Checklist

**Date:** 4 December 2026  
**Owner:** Argus (oversight) / Hephaestus (engineering)  
**Product:** Sanctos — Ahuva / Kitchen Studio  
**Status:** Phase 1 contract established; implementation not yet accepted  
**Authority:** This document operationalises the founder's 4 December directive for a complete, working Ahuva experience. It is subordinate to the approved product identity and the detailed functional rules in `COOKING_EXPERIENCE_SPEC.md` and `KITCHEN_STUDIO_INTEGRATION_SPEC.md`. Where this checklist summarises those documents, the detailed specifications remain authoritative.

---

## 1. Delivery definition

Kitchen Studio is complete only when a user can move through one coherent experience:

1. Describe the meal they want to prepare in ordinary language.
2. Have Ahuva understand the meal and identify its distinct preparations.
3. Correct the interpretation naturally where needed.
4. Select or enter ingredients and variants for each preparation.
5. Clarify only material missing details, including intended use per preparation where relevant.
6. Receive reliable ingredient and nutrition interpretation, with uncertainty and source provenance visible where appropriate.
7. Receive practical, culturally adaptable heart-health guidance.
8. Get timely cooking-stage support where it helps apply an agreed improvement.
9. Confirm what was actually prepared and, where chosen, save it.
10. Reuse confirmed Pantry and Saved Preparation information in later Cooking sessions without confusing planned, purchased, prepared, available, or consumed states.
11. Use Grocery Intelligence to identify useful foods, agree on items, confirm what was obtained, and add only confirmed purchases to Pantry.
12. Leave and return to work according to an explicitly approved session-recovery and data-retention design.

The experience must be useful, understandable, reliable, and testable—not merely navigable.

## 2. Product and architecture rules

- **DeepSeek is the settled AI engine.** Do not reopen provider selection or substitute another model.
- AI contributes language understanding, contextual reasoning, interpretation, clarification, and adaptive assistance throughout Ahuva—not just meal decomposition.
- Structured product systems remain authoritative for confirmed records, identity, calculations, state transitions, validated food-composition facts, provenance, and safety rules.
- Model outputs are proposals until validated and confirmed as required. Never silently turn a suggestion into an ingredient used, purchase, prepared meal, saved batch, or consumption event.
- No fabricated ingredients, quantities, nutrient values, food-safety guarantees, medical conclusions, stock availability, or product prices.
- Ask only questions whose answers can materially change cardiovascular assessment, safety, or practical guidance. Avoid a generic recipe interview.
- Preserve cuisine, flavour, affordability, accessibility, user preference, and user control. Support global food cultures and regional naming.
- Keep direct identifiers and sensitive health, medication, allergy, or restricted records out of external model payloads unless a specific data flow has been reviewed and separately authorised. This boundary must not block unrelated functionality that can safely operate without those records.
- User consent, provider transparency, authentication, rate limits, server-side secrets, input/output validation, safe error handling, and no-store behaviour are product requirements.
- No Production action, migration, irreversible data operation, provider request beyond current approval, merge, or release is implied by this checklist.

## 3. Functional acceptance matrix

Status definitions:
- **Implemented (code evidence only):** relevant code exists; this is not user-journey acceptance.
- **Partial:** a foundation or placeholder exists, but the complete behaviour is absent.
- **Not implemented / not verified:** no sufficient implementation or runtime evidence was established in this inspection.
- **Blocked / approval needed:** requires a decision, verified source, or specific authorisation before safe execution.

| ID | Capability | Required acceptance behaviour | Initial status from inspected code |
|---|---|---|---|
| C-01 | Unified Cooking entry | One route; no short-/long-term mode choice; legacy routes do not expose a second journey | Partial — unified-route branch exists; branch reconciliation required |
| C-02 | Meal understanding | Understand natural-language meal context and propose distinct preparations | Partial — deterministic preparation helpers exist; live AI status differs by branch |
| C-03 | Preparation correction | Correct, split, merge, or rename preparations without re-entering the meal | Partial — ambiguity review UI/helper exists on previously inspected feature branch; reconcile into canonical branch |
| C-04 | Per-preparation state | Each preparation retains its own ingredients, quantities, method, intended use, batch and assessment | Partial — data structures/helpers exist; full persistence and workflow not verified |
| C-05 | Ingredient intelligence | Suggest relevant ingredients/variants; distinguish suggested, selected and actually used; allow additions/rejections | Partial — input foundation exists; reliable catalog/identity coverage and complete journey not verified |
| C-06 | Shared ingredients | Same ingredient can have separate uses and quantities across preparations | Partial — assignment/identity helpers exist; end-to-end behaviour not verified |
| C-07 | Low-friction clarification | Ask only material questions; reuse known details; allow “I don't know”; no mandatory arbitrary servings/grams | Partial — ambiguity and clarification foundations exist; complete question policy not accepted |
| C-08 | Preparation lifecycle | Ask one-occasion vs extended-use per preparation only when needed; never infer from cuisine/type/quantity | Partial — lifecycle helper exists; integrated end-to-end acceptance not verified |
| C-09 | Batch and food safety | Keep yield separate from servings; provide verified cooling/storage/handling guidance without age-only safety guarantees | Not implemented / not verified |
| C-10 | Food identity and aliases | Global, traceable food identity; controlled alias/variant resolution; uncertain matches require review | Partial — identity and alias helper foundations exist; production-grade catalogue and coverage not verified |
| C-11 | Food composition data | Approved, licensed/usable dataset with adequate nutrient coverage and provenance | Blocked — prior handover recorded dataset validation as unresolved; must recheck source and coverage |
| C-12 | Deterministic nutrition | Reproducible nutrient calculations from supported inputs; no model-invented values; clear estimates/uncertainty | Not implemented / not verified — current UI explicitly says verified nutrition assessment is not connected |
| C-13 | Cardiovascular Guidance | “Understand my meal” and “How can I make it better?”; what/why/how; balanced assessment and user choice | Not implemented / not verified — current UI explicitly says Guidance is not connected |
| C-14 | Cooking-stage support | Timely, concise directives tied to agreed cardiovascular improvements; no generic cooking tutorial | Not implemented / not verified |
| C-15 | AI throughout Ahuva | DeepSeek supports contextual interpretation, ingredient reasoning, clarification, follow-up and cooking support through structured schemas/tools | Partial / blocked — earlier feature branch has a narrow meal-understanding route; full AI workflow and provider approval not established |
| C-16 | AI consent and provider handling | Clear notice/consent, minimum necessary payload, scoped credential, secure server-side call, validation, timeout and failure recovery | Partial / blocked — existing narrow route safeguards exist; expanded data-flow assessment and live acceptance required |
| K-01 | Kitchen Studio hub | Clear connected destinations and accurate descriptions/statuses | Partial — hub/navigation exists |
| K-02 | Pantry | Add/edit/remove and confirm available ingredients; fixed category taxonomy; no assumed availability or silent deduction | Not implemented / not verified — current destination is an orientation/placeholder experience |
| K-03 | Grocery Intelligence | Useful heart-supportive recommendations adapted to consented context, region/access/preferences; agreed list; partial purchase confirmation | Not implemented / not verified — current destination is an orientation/placeholder experience |
| K-04 | Purchase-to-Pantry link | Only explicitly confirmed obtained items enter Pantry; partial purchases and corrections do not duplicate records | Not implemented / not verified |
| K-05 | Saved Preparations | Save only confirmed prepared food; preserve preparation and batch identity; availability and reuse rules | Not implemented / not verified — current destination is an orientation/placeholder experience |
| K-06 | Food History boundary | Consumption is a separate optional confirmed event; saved does not mean eaten; partial consumption does not finish a batch | Not implemented / not verified |
| K-07 | Shared records | One authoritative owner per fact; linked reuse; source, confirmation, date, uncertainty and corrections retained | Not implemented / not verified |
| K-08 | Session recovery | User can recover work across interruptions/devices under an approved consent, retention and deletion design | Not implemented / not verified — no durable session persistence established |
| K-09 | Global usability | Global cuisines, ingredient names, regional variants, measurements, accessibility and responsive layouts | Partial / not verified — global rules exist in specs; representative runtime coverage not demonstrated |
| K-10 | Reliability and security | Authenticated journey, validation, rate limits, no-store, no secret exposure, retry/recovery and safe failure | Partial — automated security/validation foundations exist; authenticated end-to-end verification outstanding |
| K-11 | Integrated acceptance | Realistic end-to-end journeys across Cooking, Pantry, Grocery Intelligence and Saved Preparations | Not implemented / not verified |

**Important:** This is an initial evidence-based classification, not a claim that every branch has been exhaustively inspected. Branch divergence must be reconciled before assigning implementation status to the canonical build.

## 4. Representative acceptance scenarios

The following scenarios are mandatory. They are not exhaustive.

### Scenario A — Multi-preparation meal
Input: “Rice with vegetable soup and grilled fish.”
- Ahuva proposes distinct preparations and links them to one meal.
- The user can correct a mistaken boundary without re-entering the meal.
- Rice, soup and fish retain separate ingredient and assessment contexts.
- A shared ingredient can be used in more than one preparation without merging quantities.

### Scenario B — Mixed intended use
Input: “Rice and vegetable soup; I will eat the rice now and keep the soup for later meals.”
- Rice and soup receive independent intended-use states.
- Ahuva does not ask the same lifecycle question again.
- Extended-use handling applies only to the soup.
- Batch yield, servings, storage and food-safety facts remain distinct.

### Scenario C — Ambiguous or unfamiliar dish
Input: an unfamiliar regional dish or an unclear preparation name.
- Ahuva states what it does not know.
- It asks one useful clarification rather than fabricating a canonical recipe.
- The user can supply local names, variants or ingredients.

### Scenario D — Ingredient and quantity uncertainty
Input: “I used some oil and a little stock cube; I don't know the exact amount.”
- Ahuva asks only if a more precise answer materially changes guidance.
- “I don't know” remains an allowed answer.
- The system gives supported qualitative guidance and does not invent nutrient precision.

### Scenario E — Heart-health Guidance
A meal with both supportive and potentially improvable elements.
- Ahuva recognises what is already supportive.
- Each meaningful recommendation states what to change, why it matters and how to apply it.
- Recommendations are practical, culturally adaptable and optional.
- Nutrition values are calculated from approved data and supported quantities, not generated by the model.

### Scenario F — Cooking-stage adaptation
The user accepts one improvement and rejects another.
- Ahuva reflects only confirmed choices.
- Any later calculation or guidance changes only after the relevant choice is confirmed.
- Directives appear at useful moments and do not interrupt unnecessarily.

### Scenario G — Pantry and grocery continuity
- An agreed grocery item does not appear in Pantry until the user confirms it was obtained.
- Partial purchases are supported.
- A Pantry item is not silently deducted because it was selected for Cooking.
- Repeated confirmation does not create duplicates.

### Scenario H — Prepared, saved and consumed states
- A planned meal is not a prepared meal.
- Only confirmed prepared food can be saved.
- A saved preparation is not assumed consumed.
- Consumption is a separate optional confirmation.
- Batch status and remaining availability are not inferred from an unconfirmed event.

### Scenario I — Provider and network failure
- A provider timeout, malformed output, rate limit or network failure produces a clear recovery path.
- The original user input is preserved where appropriate.
- No partial or malformed AI output is silently accepted as structured truth.
- The product remains safe and communicates when AI assistance is temporarily unavailable.

## 5. Execution phases and exit gates

| Phase | Scope | Exit gate |
|---|---|---|
| 0 — State recovery | Reconcile branches, PRs, deployment, env gate, code and dependencies | One canonical engineering baseline and verified blocker list |
| 1 — Acceptance contract | This document; agree functional and integrated scenarios | Founder-approved acceptance contract and status baseline |
| 2 — AI intelligence | Full DeepSeek-assisted reasoning across the Cooking journey with validated structured outputs and safe fallbacks | Real, consented Preview scenarios work end to end; no mock-only acceptance |
| 3 — Food intelligence | Dataset/licensing/coverage, identity, variants, ingredient mapping and deterministic nutrition | Reproducible, provenance-backed calculations and explicit uncertainty |
| 4 — Cooking workspace | Complete meal-to-guidance-to-cooking experience | All Cooking scenarios pass in authenticated Preview |
| 5 — Connected Kitchen Studio | Pantry, Grocery Intelligence, Saved Preparations, shared record ownership and Food History boundaries | Cross-destination scenarios pass without state confusion or duplication |
| 6 — Persistence and reliability | Session recovery, consent, retention, correction, retries and safe failures | Interrupted and resumed workflows preserve authorised state correctly |
| 7 — Final acceptance | Clinical/nutrition/food-safety review, accessibility, security, realistic user testing | Founder can complete representative workflows; residual issues are explicit |

Phases may overlap only where dependencies are understood and parallel work does not create conflicting interfaces or data contracts. No phase is passed on CI status or a READY deployment alone.

## 6. Initial engineering findings and blockers

1. **Branch reconciliation is the first technical dependency.** The unified Cooking route was inspected on `ahuva/unified-cooking-route`, while the previously recorded DeepSeek increment and PR #15 are on `feat/ahuva-deepseek-meal-understanding-preview`. Their relationship and commit ancestry must be established before implementation continues. Do not assume either branch contains all work.
2. **Guidance and nutrition are visibly unconnected** in the inspected `AhuvaKitchen.tsx` component.
3. **Pantry, Grocery Intelligence and Saved Preparations are placeholders** in the inspected Kitchen Studio section component; no functional persistence was established.
4. **Food dataset validation remains an upstream dependency** for defensible nutrition calculations. Reconfirm licensing/usage rights, source provenance, nutrient coverage, variant matching and regional gaps before choosing an ingestion path.
5. **Full AI workflow is not yet implemented or accepted.** The earlier narrow DeepSeek route is not proof of a full Ahuva companion.
6. **Provider authorisation must be reconciled.** The current execution authorisation describes the original narrow meal-decomposition request and a closed, unused one-request test. The founder's 4 December full-AI product directive establishes the product objective, but does not by itself authorise unrestricted sensitive-data transmission, Production credentials, migrations, merge or release. Update the execution authorisation for the intended ordinary meal/cooking data flow before any broader external request.
7. **No durable session recovery is established.** Design consent, data minimisation, retention, deletion, and recovery before adding persistence.

## 7. Immediate work order

1. Recover canonical branch and PR state; compare the unified Cooking branch with the DeepSeek branch and product-directory baseline.
2. Produce a file-level merge/reconciliation map. Preserve both approved product logic and existing safeguards; do not blindly merge.
3. Confirm the approved food dataset path and its legal/technical coverage status.
4. Define the full DeepSeek request/response contract and consent notice for ordinary meal/cooking context; separately enumerate any data that remains excluded.
5. Implement and validate the complete Cooking vertical slice, not an isolated AI demo.
6. Build Pantry, Grocery Intelligence and Saved Preparations against the shared ownership rules.
7. Run the representative scenarios above in authenticated Preview and record evidence.
8. Update the Master Handover, timeline, Notion copy and Todoist tasks at each verified milestone.

## 8. Acceptance sign-off

A phase can be marked complete only when:
- Its acceptance criteria are met in the running application.
- Automated tests and realistic scenario evidence are recorded.
- No unresolved critical safety, privacy, security, data-integrity or clinical defect remains in that phase.
- The implementation is documented with commit/PR/deployment references where applicable.
- The founder can exercise the user-visible behaviour for the relevant product journey.

**Current phase status:** Phase 1 contract drafted from the existing approved specifications and initial code inspection. Founder sign-off is pending. Phase 0 branch reconciliation remains a prerequisite to assigning reliable implementation status. No implementation or release is declared complete by this document.


## 9. Execution status update — 4 December 2026

The founder has directed execution of the full Kitchen Studio objective. The acceptance contract is now the active delivery baseline.

- **Phase 0 — State recovery:** Complete for the inspected Ahuva branches and PRs. PR #15 remains the preferred unified-Cooking foundation. The divergent definitive-cooking branch was not merged. The legacy cooking-intelligence branch is under selective-reuse audit.
- **Phase 1 — Acceptance contract:** Established in this checklist and accepted as the execution standard by the founder's directive to proceed.
- **Phase 2 — AI intelligence:** Partial foundation implemented on `feat/ahuva-kitchen-studio-completion`: strict response contract, tests, and separate fail-closed Preview endpoint. The Cooking UI is now wired for Your Way/Ahuva's Way, meal review, improvement, guided cooking and follow-up, with per-request consent for the expanded cooking payload. Gate disabled; no provider request made; latest-head CI/Preview verification pending.
- **Phase 3 — Food intelligence:** Not started in this execution branch. Dataset licensing, provenance, regional coverage and nutrient mapping remain unresolved.
- **Phases 4–7:** Not yet accepted. Cooking workspace integration, Guidance, connected Kitchen Studio modules, persistence, and final end-to-end verification remain outstanding.

Latest code evidence: Preview for `d284ed623a6d89e19d3c5426057bdabbe870e791` is READY. GitHub Actions run #254 completed successfully: tests, lint, audit, TypeScript and full Next.js build all passed. This does not constitute user-journey acceptance.


## 10. DeepSeek provider approval gate — 4 December 2026

The new Cooking-assistance UI and endpoint are integrated in code, but are deliberately fail-closed. Both `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_ASSISTANCE_ENABLED` and `SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED` remain disabled/unset. The user-facing controls are disabled until approval.

The proposed Preview payload is limited to meal description; preparation names; entered ingredient names, amounts and preparation states; portion context; sodium-source and cooking-fat clarifications; intended-use choices; Cooking mode; and up to eight conversation turns. No Sanctos account ID, user profile, BP readings, medication list, diagnoses or stored health records are included. Pattern-based checks and partial identifier removal reduce risk but do not guarantee detection/removal of names or addresses. The UI explicitly tells users not to submit personal identifiers or sensitive health details.

The official DeepSeek Open Platform Terms require downstream developers to disclose processing and obtain consent or another valid legal basis; the first-party DeepSeek Privacy Policy does not cover end-user data processed in downstream applications. Public materials reviewed do not clearly settle API-specific prompt retention, processing location, training use or no-training guarantees. See Master Handover Section 21 for the source links and detailed findings.

**Exit gate before activation:** written API-specific clarification from DeepSeek, appropriate privacy/legal review for applicable jurisdictions, and explicit founder approval of this exact Preview-only data flow. No provider request has been made. A checkbox or founder product directive does not replace legal obligations.


## 11. Food-composition source update — 4 December 2026

Phase 3 has started with source and provenance work:
- CNF 2026 commercial reuse conditions are verified, with required attribution and no modification of source nutrient values.
- CNF 2026 is Canada-specific (5,993 foods, 173 nutrients). Read-only profile nonblocked-source coverage: sodium 97.26%, potassium 95.46%, total fat 97.68%, saturated fat 91.57%, dietary fibre 70.23%, energy 98.83%, protein 97.83%. The fibre gap and USDA-inherited source share require supplementary source review.
- A global multi-source register is maintained at `PRODUCT_DIRECTORY/FOOD_COMPOSITION_SOURCE_REGISTER.md`. USDA FDC is a CC0 candidate; FAO/INFOODS is a directory only, not a blanket licence.
- Ahuva code maps all 21 detailed CNF nutrient-source descriptions and preserves observations, standard error, source code and update date. Pot Math refuses exact totals for provisional, assumed-zero, industry-undocumented and survey-only values.
- The CNF 2026 dataset has not been ingested. The read-only profile confirms all nine CSV tables and 4,798 foods with USDA NDB codes (4,622 distinct), enabling a potential SR Legacy match. No database migration or Production write has occurred.

Current code verification: GitHub Actions run #270 completed successfully: tests, lint, dependency audit, TypeScript and full Next.js build all passed. Latest Preview for commit `2d1ef2243b52273a4324b2d9b32cbedc47d564b9` is READY.


## 12. USDA SR Legacy lineage review — 4 December 2026

A read-only comparison found 4,448 distinct CNF NDB codes matching USDA SR Legacy, covering 4,615 CNF food records. The matched source has candidate nutrient values for 1,067 CNF fibre records and 137 saturated-fat records currently missing or blocked. These are not approved replacements; validate food identity, food form, preparation state and source lineage first. SR Legacy is a final 2018 dataset and must be treated as historical. No data merge or ingestion has occurred. See `PRODUCT_DIRECTORY/CNF_USDA_SR_LEGACY_LINEAGE_PROFILE_2026-12-04.md`.


## 13. USDA Foundation Foods source review — 4 December 2026

The April 2026 Foundation Foods archive has 469 core food records; 87,990 total records include sample, sub-sample and acquisition metadata. Core nutrient coverage is sodium 85.93%, potassium 93.60%, total fat 88.06%, saturated fat 32.41%, fibre 51.39%, energy 28.78%, protein 90.62%. Use it only as a supplementary analytical source. No data import or migration occurred. See `PRODUCT_DIRECTORY/FDC_FOUNDATION_FOODS_2026_PROFILE_2026-12-04.md`.


## 14. New-chat checkpoint and current phase reconciliation — 4 December 2026

New-chat prompt: `PRODUCT_DIRECTORY/NEW_CHAT_HANDOVER_PROMPT_2026-12-04.md`.

- Current broader implementation branch: `feat/ahuva-kitchen-studio-completion`; 96 commits ahead and 0 behind `ahuva/unified-cooking-route`.
- PR #15 is a separate open draft on the older DeepSeek meal-understanding branch. Do not treat it as the current broader branch.
- Latest verified Preview: READY on commit `5c283c2015b844fd59fcdfe7d844fd17845b6f51`. Exact-head CI is not confirmed by the queried run endpoints; recheck it. Project `persifix` remains not Live.
- Phase 2 is partially implemented; DeepSeek endpoint remains fail-closed and no provider request has been made.
- Phase 3 source research has read-only CNF, SR Legacy and Foundation Foods profiles. No source merge/import or migration.
- Phases 4–7 remain incomplete: full Cooking integration and acceptance, connected Pantry/Grocery/Saved workflows, persistence/recovery and final product acceptance.
- Next: revalidate exact branch head, CI, Preview and provider gate; resolve branch/PR strategy; then complete the full vertical slice. Do not treat CI or Preview READY as product acceptance.


## 15. Latest engineering checkpoint — 4 December 2026

- **Implemented:** CNF nutrient-source description normalization now collapses repeated whitespace before exact source-type lookup.
- **Regression coverage:** Added a test for mixed case and repeated/leading/trailing whitespace.
- **CI:** GitHub Actions run #309 (`47342579080`) passed tests, lint, TypeScript and full application build on commit `49ef194ffc9da2faf11376d3938bf54c941bdb3c`.
- **Preview:** READY for that exact commit at https://persifix-1x1vlmw36-babatunmises-projects.vercel.app (deployment `dpl_2aE26yvyAZUVAfxgPKngEGs7sKxh`).
- **Branch:** 98 commits ahead, 0 behind `ahuva/unified-cooking-route`; PR #15 remains separate and unmerged.
- **Acceptance status:** This focused code correction is verified at CI/Preview level only. Full authenticated Cooking and connected Kitchen Studio acceptance remain outstanding. DeepSeek remains fail-closed; no provider request, dataset ingestion, migration, merge, Production write or release occurred.

### Next engineering actions

1. Continue the Cooking vertical slice without changing branch ancestry or PR targets.
2. Inspect and close the remaining functional gaps in ingredient identity/variants, deterministic nutrition integration, user-facing Guidance and cooking-stage support.
3. Keep nutrition totals unavailable where validated source records, food state or quantities are missing.
4. Keep DeepSeek disabled until the documented API data-handling review and exact-scope approval are satisfied.
5. Do not start database persistence or migrations until the v1.2 data model and disposable-project approval gates are resolved.


## 16. Nutrient provenance calendar validation — 4 December 2026

- **Implemented:** Strict calendar-date validation is shared by the canonical food-composition validator and CNF row adapter. Impossible dates are rejected.
- **Regression tests:** Leap-year valid date, invalid leap day, invalid day/month, malformed date, CNF row rejection and canonical record rejection.
- **Intermediate failure recorded:** CI run #311 failed because the first implementation had not yet wired the new date helper into the canonical record validator. That defect was corrected.
- **Latest CI:** Run #312 (`47343125935`) passed meal/preparation tests, lint, TypeScript and full application build on commit `5a0cc5e2a361a9a8667c82a8e269e2f2957d7965`.
- **Preview:** No Preview exists for the latest commit; Vercel rate-limited the build. The last READY Preview is commit `49ef194ffc9da2faf11376d3938bf54c941bdb3c` and must not be treated as containing the latest change.
- **Branch:** 103 commits ahead, 0 behind `ahuva/unified-cooking-route`. Legacy Short-term and Long-term routes redirect to the unified Cooking route.
- **Acceptance:** Data-integrity helper work is CI-verified only. Full Cooking/Kitchen Studio user-journey acceptance remains outstanding.



## 17. Manual Cooking fallback — 4 December 2026

- **Implemented:** Users can choose manual preparation setup directly from the Cooking entry screen, without AI-processing consent. The complete meal description is retained as one editable preparation; the system does not guess how to split dishes. Users can split or add preparations in the existing review workspace.
- **Failure recovery:** If automatic meal understanding fails, the user can continue manually without another AI request.
- **Tests:** Manual draft helper tests cover trimming, no automatic dish-boundary assumptions, empty input and oversized input.
- **CI:** Intermediate run #314 failed TypeScript due optional result narrowing; corrected. Latest run #316 (`47343946550`) passed tests, lint, TypeScript and full application build on commit `2600fb0a96bb8e019127e20bb85829b64bfb5eb8`.
- **Preview:** Vercel rate-limited the latest commit. No Preview exists for it. Last READY Preview is commit `49ef194ffc9da2faf11376d3938bf54c941bdb3c` and does not contain this feature.
- **Acceptance:** Code and CI verified; authenticated running-app journey still pending. DeepSeek remains fail-closed; no provider request, migration, Production write, merge or release.



## 18. Deterministic food-alias integrity — 4 December 2026

**Implementation branch:** `feat/ahuva-kitchen-studio-completion`. Compared with `ahuva/unified-cooking-route`: 112 commits ahead, 0 behind. Latest code commit: `d4337bb5b698decb916bc35c6b912251d25a2a14`.

**Defect corrected:** The global food resolver previously allowed a verified alias whose synonym scope was missing, and did not verify that the alias's source-record ID matched a source record retained by the canonical food identity. This could promote an unproven alternate name into an exact identity match.

**Change:** Added `src/lib/ahuva/food-reference-matching.mjs` and integrated it into `src/lib/kitchen/food-reference.ts`. A verified alias now resolves only when its synonym scope is explicitly `exact`, its source is approved for use, and its source ID plus source-record ID exactly match a provenance record on the canonical food. Missing scope, broad/narrow/related/unknown scope, unapproved source, pending alias or mismatched provenance is rejected. Canonical-name matching and ambiguity behaviour are unchanged. No fuzzy matching, translation, nutrient calculation, dataset ingestion or regional defaults were added.

**Tests:** Added `src/lib/ahuva/food-reference-matching.test.mjs`; five focused Node tests passed locally, covering positive exact match and rejection of missing/non-exact scope, mismatched provenance, unapproved sources, pending and malformed aliases. This is local helper-test evidence only; a full GitHub Actions run and integrated TypeScript/build validation have not yet been confirmed for this commit.

**Deployment / CI:** No READY Preview exists for this commit. The only reported commit status is Vercel failure due to the account build-rate limit; the queried GitHub Actions run endpoint returned no workflow run for this commit. Do not treat the Vercel quota failure as an application build failure, and do not claim full CI verification.

**Governance:** DeepSeek remains fail-closed. No provider request, data import, nutrient merge, Supabase migration, Production write, PR retarget, merge or release occurred. PR #15 and PR #17 were not changed. Authenticated Cooking/Kitchen Studio acceptance remains outstanding.


## Current execution status correction — 4 December 2026

This section supersedes any earlier status statements in this document that conflict with the evidence below.

- **Implementation branch:** `feat/ahuva-kitchen-studio-completion`.
- **Current reviewed implementation commit:** `d4337bb5b698decb916bc35c6b912251d25a2a14` — “Wire strict alias provenance validation into food resolver”.
- **TypeScript build defect:** The Vercel log showing `Cannot find name 'isEligibleFoodAlias'` belongs to an earlier deployment built from commit `1755807e595dc3b99b6c36443d49e4773a489086`. The import was subsequently added at the top of `src/lib/kitchen/food-reference.ts` in commit `d4337bb`. Do not report that earlier error as an unresolved defect in the current source.
- **Current automated validation:** GitHub Actions run #318 (`47348907052`) completed successfully for commit `d4337bb5b698decb916bc35c6b912251d25a2a14`. Its job passed meal/preparation tests, lint, TypeScript checking and the full Next.js build. This is CI evidence, not authenticated user-journey acceptance.
- **Vercel:** The current commit's Vercel status check reports the account build-rate limit. No READY Preview deployment for commit `d4337bb` was found. The last READY Preview remains commit `49ef194ffc9da2faf11376d3938bf54c941bdb3c`, which predates the recent changes. The two most recent failed deployment attempts were on older commits; one contains the now-superseded missing-import error.
- **DeepSeek:** No provider request has been made in this checkpoint. Keep all provider gates fail-closed until the API-specific data-handling review, consent/data-minimisation review and explicit test authorisation are complete. Do not infer that a configured credential means the provider is enabled.
- **No release actions:** No merge, PR retarget, Production activation, migration, dataset import, Production write or release was performed.

**Next actions:** (1) verify the current DeepSeek implementation, gates and exact outbound payload; (2) verify Preview environment-variable names and values without exposing secrets; (3) complete API-specific privacy/contractual review and document any founder decision required; (4) restore a READY Preview when Vercel permits; (5) run the authorised synthetic end-to-end test only after explicit approval; (6) complete full Cooking acceptance before Production approval.



## DeepSeek readiness and full-scope audit — 4 December 2026

### Founder-approved product direction

DeepSeek remains the selected provider for Ahuva. The founder's direction is the **full AI-enabled Cooking experience**, not a meal-decomposition-only product. Do not reopen provider selection or substitute another provider. Build the full Cooking journey in staged, testable increments: meal understanding, preparation structure, targeted clarification, ingredient identity and variants, quantities and servings, practical meal improvement, guided cooking and contextual follow-up.

### Current code scope (important limitation)

The current `POST /api/kitchen` route on `feat/ahuva-kitchen-studio-completion` is still a narrow first increment. It sends the consented, bounded meal description to DeepSeek and asks only for preparation boundaries and selective ambiguity questions. It does **not** yet implement the full conversational Cooking journey, ingredient-level intelligence, meal improvement, quantities/servings, guided cooking or contextual follow-up. Do not describe the current integration as full Ahuva functionality.

The route currently:
- authenticates the request and applies the kitchen rate limit;
- requires a meal description and explicit per-request AI consent;
- redacts direct identifiers and rejects text matching its sensitive-context guard;
- sends only the meal description plus a fixed system prompt to DeepSeek;
- requires `VERCEL_ENV=preview`, `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=true` and a server-side `DEEPSEEK_API_KEY`;
- validates the response through `validateMealDecomposition`;
- fails closed when the gate or key is unavailable.

The request must continue to exclude health profiles, BP readings, diagnoses, medications, allergies, health records, account identifiers and unrelated conversation history. Free-text detection is not a complete privacy guarantee; keep the outbound schema narrow and test adversarial/sensitive input cases.

### Vercel Preview configuration audit (values not decrypted)

- A Preview-scoped `DEEPSEEK_API_KEY` exists as an encrypted shared Preview variable. Its value was not decrypted or exposed. No Production DeepSeek key was found in the returned environment inventory.
- The current implementation branch `feat/ahuva-kitchen-studio-completion` has **no branch-specific Preview variables** in the Vercel inventory.
- Other branches have branch-specific disposable Supabase Preview URL/anon-key settings and the cooking-specific gate set to `false`; those settings are not automatically inherited by the current branch.
- The active gate in the current route is `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED`. It is absent for the current implementation branch, which means the route remains closed. Do not confuse it with the legacy `SANCTOS_EXTERNAL_AI_APPROVED` flag or copy unrelated branch approvals.
- The current route also depends on Supabase authentication/rate limiting. Before authenticated Preview acceptance, configure only the approved isolated disposable Supabase Preview values for this branch. Never copy Preview credentials into Production.

### Provider due diligence — official policy review

The DeepSeek Open Platform Terms effective 29 April 2026 apply to developer API use. They place downstream privacy disclosures, legal basis/consent, end-user rights handling and security measures on the developer (sections 3.2–3.4). The terms state that end-user processing in downstream developer applications is not covered by DeepSeek's general Privacy Policy (section 5.5). The general Privacy Policy therefore cannot be treated as a complete API data-processing agreement for Sanctos. The public materials reviewed do not settle the API's exact retention period, processing region/residency commitment, or a Sanctos-specific no-training arrangement. Obtain written API-specific answers and applicable contractual terms from DeepSeek before any real user data is transmitted.

Official references:
- [DeepSeek Open Platform Terms of Service](https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html)
- [DeepSeek Privacy Policy](https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html)

### Approval and execution boundary

No DeepSeek provider request was made in this audit. The previous one-request test window remains closed unused; it is not current authorisation. Keep the branch gate closed until API-specific privacy/contractual review, exact outbound payload review and consent wording are completed. Then present the synthetic Preview test request for fresh explicit founder approval. Production remains a separate approval gate.

### Next execution steps

1. Complete written DeepSeek API due diligence: retention/deletion, processing/storage region, training/service-improvement use and opt-out, subprocessors, security controls, incident notice, data-processing terms and cross-border transfer terms.
2. Minimise and document the exact outbound request schema; ensure the app does not send user conversation history or health/diet/allergy/medication context.
3. Prepare branch-scoped isolated Supabase Preview configuration and keep the cooking-specific AI gate false.
4. Restore a READY Preview when Vercel permits; verify authenticated manual Cooking first.
5. Request fresh approval for one synthetic meal test; verify the actual provider request and safe response handling.
6. Expand DeepSeek across the complete Cooking journey in vertical slices, with deterministic food/nutrition references and user confirmation.
7. Complete end-to-end acceptance before any Production activation request.



## Implementation scope clarification — 4 December 2026

This clarification supersedes the earlier wording that described the current Ahuva AI implementation as only meal decomposition. Two distinct DeepSeek endpoints are present in the implementation branch:

1. **Meal understanding:** `POST /api/kitchen`, gated by `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=true`. It identifies preparations and asks selective boundary questions.
2. **Full Cooking assistance:** `POST /api/kitchen/assist`, gated separately by `SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED=true`, with the client experience additionally controlled by `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_ASSISTANCE_ENABLED=true`.

The full Cooking assistant endpoint and UI are implemented in code. It supports `meal_review`, `improve`, `guided_cooking` and `follow_up`, plus Your Way/Ahuva's Way modes. The request includes the user's meal description; preparation names; intended-use choices; portion context; sodium-source and cooking-fat clarifications; ingredient names, amounts and preparation states; servings; selected mode/action; and bounded conversation turns. The UI consent text describes these categories. The endpoint authenticates and rate-limits, validates bounded inputs, redacts direct identifiers, blocks a broad set of detected sensitive medical context, validates the model's structured response, rejects unreviewed clinical/nutrient/food-safety/storage claims, and prevents model-generated pantry availability from being treated as confirmed.

**Privacy limitation:** This is a broader payload than meal decomposition. Identifier redaction is not guaranteed to remove names or addresses; the UI warns users not to submit personal details. Free-text pattern blocking is a safeguard, not proof that all sensitive context is removed. The full request schema must be reviewed as a whole before enabling it.

**Current Preview configuration:** The Vercel inventory contains an encrypted shared Preview `DEEPSEEK_API_KEY`, not decrypted. The current implementation branch has no branch-specific Supabase Preview settings, no meal-understanding gate, no full-assistance gate and no client enable flag. Missing gates keep the endpoints closed. Other branches contain separate disposable Supabase settings and false gates; do not assume they carry over or copy unrelated approvals. No Production DeepSeek key was found in the returned inventory.

**Current status:** Full Cooking assistance is implemented in source but remains unverified in an authenticated running Preview. GitHub Actions #318 passed on commit `d4337bb5b698decb916bc35c6b912251d25a2a14`; Vercel currently reports the build-rate limit and no READY Preview exists for that commit. No provider request has been made.

**Next:** Prepare the isolated branch-scoped Supabase Preview configuration and keep both server gates false; restore a READY Preview; verify the manual path and authenticated flow; complete API-specific privacy/contractual review; then request fresh explicit founder approval for a synthetic full-Cooking test. Production remains separate.



## Preview environment prepared — 4 December 2026

The current implementation branch now has an isolated, branch-scoped Vercel Preview configuration. Five variables were created and re-read to verify their names, Preview target, branch scope and fail-closed values:

- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`: copied from the existing isolated disposable Ahuva Gate B Supabase Preview configuration. Values remain encrypted and were not printed.
- `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=false`.
- `SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED=false`.
- `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_ASSISTANCE_ENABLED=false`.

The shared encrypted Preview `DEEPSEEK_API_KEY` already exists and was not decrypted. Configuration applies only to `feat/ahuva-kitchen-studio-completion`. No Production variables were created or changed. Both provider routes remain disabled and the full assistant UI remains disabled. No DeepSeek request was made.

**Remaining deployment blocker:** Vercel has not produced a deployment for the current reviewed commit; the Vercel status check reports the build-rate limit. The last READY Preview is an older commit and cannot validate the current code or this new branch-scoped configuration. Once Vercel permits a new build, verify authentication and manual Cooking first; keep the AI gates false until provider due diligence and fresh test approval are complete.


## DeepSeek contractual clarification required — 4 December 2026

A further issue was identified in the official policy review:

- DeepSeek's general Terms of Use, last updated 27 March 2026, section 4.3 says it may use Inputs and Outputs, subject to encryption and strict de-identification, to provide, maintain, operate, develop or improve services/underlying technologies. It describes an opt-out through the account setting “Improve the model for everyone”.
- The Open Platform Terms specifically govern API/developer use and section 5.5 says downstream end-user personal-data processing in developer applications is not covered by the general Privacy Policy.
- The public documents do not clearly establish whether the general Terms' section 4.3 applies to downstream API prompts, whether the account opt-out applies to API traffic, or how a developer can obtain and verify an API-level no-training/no-improvement commitment.

**Required before activation:** Obtain written confirmation from DeepSeek's API support that explicitly addresses whether Ahuva's API prompts and outputs may be used for model/service improvement, the exact opt-out mechanism and whether it covers all API requests, plus retention/deletion, processing region, subprocessors and security/incident commitments. Do not infer API protections from the consumer-app setting or general privacy policy.

The Open Platform Terms also require clear disclosure that outputs are AI-generated and may contain errors, and disclaim professional advice. Ahuva must continue to label AI suggestions, keep them as proposals, prevent unreviewed clinical/nutrition/food-safety claims and retain deterministic safeguards.

Official sources:
- [DeepSeek Open Platform Terms](https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html)
- [DeepSeek Terms of Use](https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html)
- [DeepSeek Privacy Policy](https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html)



## Clinical-output guard hardening — 4 December 2026

A review of the full Cooking-assistant response contract found that it rejected explicit clinical outcome claims and numeric nutrient figures, but did not explicitly reject several qualitative cardiovascular suitability claims (for example, “heart-healthy”, “blood-pressure-friendly”, “supports cardiovascular health”, “suitable for people with hypertension”, or “low-sodium”). These could be mistaken for clinically validated advice while the deterministic nutrition layer is still separate.

**Change:** The output guard in `src/lib/ahuva/cooking-assistant-contract.mjs` was expanded to reject those unsupported qualitative claims. Five regression cases were added to `src/lib/ahuva/cooking-assistant-contract.test.mjs`.

**Verification boundary:** A direct regex smoke check confirmed all five new examples are blocked. The code and test commits are `b7990b9b5a9d3e9aa8203e353589a1216eaa2103` and `404b8a2e8e92f1e07c005de3b5c778c1dd6203a3`. No GitHub Actions run has yet been found for the new test commit; do not report the new guard as CI-verified until a full run passes. Vercel still reports the build-rate limit, and no current READY Preview exists. Both DeepSeek gates remain false.



## Output-guard CI correction — 4 December 2026

The first attempt to expand the qualitative-claim guard used a multi-line JavaScript regex literal, which is invalid syntax. GitHub Actions run #325 (`47356331431`) correctly caught this at the Ahuva test step with `SyntaxError: Invalid regular expression: missing /`; lint, TypeScript and build were skipped. The guard was corrected to a valid single-line regex in commit `b4d9f8930f75c7c0cedb676000cd7c3f0da545de`. GitHub Actions run #326 (`47356454258`) has started against that corrected PR head and is still in progress. The five qualitative-claim examples pass a direct regex smoke check, but the full test suite and application build are not yet verified for the corrected commit. Do not mark the hardening complete until run #326 passes.



## Verified DeepSeek Preview configuration and provider due diligence — 4 December 2026

This entry corrects the earlier statement that the current implementation branch lacked branch-scoped Preview Supabase settings or a shared DeepSeek key.

### Vercel environment inventory (metadata only; secrets not decrypted)

For `feat/ahuva-kitchen-studio-completion`, Vercel now has:
- Branch-scoped Preview `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, with comments identifying the isolated disposable Ahuva Gate B Supabase Preview project. Values remain encrypted and were not viewed.
- Branch-scoped `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=false`.
- Branch-scoped `SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED=false`.
- Branch-scoped `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_ASSISTANCE_ENABLED=false`.
- A shared Preview `DEEPSEEK_API_KEY` exists at project level, with no branch override on this implementation branch. Its value was not decrypted or exposed. The inventory did not show a Production DeepSeek key.

This means the isolated Supabase Preview configuration and provider credential are present in Vercel metadata. The three branch-specific gates remain explicitly false, so no DeepSeek request or UI enablement is authorised by configuration. Do not change those values without the documented approval gate.

### Official DeepSeek policy findings (reviewed 4 December 2026)

- The Open Platform Terms effective 29 April 2026 apply specifically to API/developer use. Sections 3.2–3.4 make the downstream developer responsible for its application, user-facing privacy disclosure, consent or other legal basis, user rights handling and technical/organisational security controls.
- Section 5.5 explicitly says processing rules for end users of downstream developer applications are **not covered** by DeepSeek's general Privacy Policy; Sanctos must disclose its own processing rules.
- DeepSeek's 10 February 2026 Privacy Policy says the services are not intended to process sensitive personal data, including health data; it describes use of personal data to improve services and train technology, and identifies an opt-out right. It also says personal data is directly processed and stored in the People's Republic of China.
- The policy gives variable retention language ("as long as necessary") and an example of retaining account inputs for as long as the account exists. It does not provide a fixed API prompt retention period in the reviewed public text.
- Because the general Privacy Policy expressly excludes downstream app end-user processing, its training opt-out, retention and deletion provisions cannot be assumed to govern Sanctos end-user API payloads. The public materials reviewed do not establish a downstream API-specific no-training commitment, zero-retention mode, fixed deletion SLA, or alternative regional processing commitment.
- The API Terms also provide broad "as is/as available" disclaimers and limit DeepSeek's liability (including a cap tied to fees consumed in the preceding twelve months). This reinforces the need for Sanctos to own clinical correctness, deterministic nutrition calculations, safety and service fallback.

Official references:
- [DeepSeek Open Platform Terms of Service](https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html)
- [DeepSeek Privacy Policy](https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html)

### Readiness conclusion

**Engineering prerequisites:** Current branch has an isolated Supabase Preview configuration and a shared encrypted Preview DeepSeek credential. Current commit `d4337bb5b698decb916bc35c6b912251d25a2a14` passed GitHub Actions run #318, including tests, lint, TypeScript and Next.js build.

**Still not ready for provider testing:** Vercel has no READY Preview for commit `d4337bb`; latest implementation deployment attempts are still older failed builds, and the current Vercel status is build-rate limited. Provider API privacy/contractual answers are outstanding. The branch's two server-side AI gates and client UI flag remain false. No provider request has been made.

### Next work

1. Keep all three branch gates false.
2. Complete a focused review of the full-assistance request schema and response guard, especially free-text conversation minimisation, medical/allergy context exclusion and rejection of unreviewed nutrition/clinical claims.
3. Obtain written API-specific clarification from DeepSeek on downstream end-user payload retention/deletion, training/service-improvement use and opt-out, processing region, subprocessors, security/incident commitments and DPA/cross-border terms.
4. Restore a READY Preview from the current implementation commit when Vercel's build-rate limit permits.
5. Verify authenticated manual Cooking and AI consent UX without making provider calls.
6. Present a fresh explicit approval request for a synthetic end-to-end DeepSeek Preview test.
7. Keep Production activation separate and unapproved.



## Output-guard validation completed — 4 December 2026

The syntax issue from the first output-guard attempt was corrected in implementation commit `b4d9f8930f75c7c0cedb676000cd7c3f0da545de`. GitHub Actions run #326 (`47356454258`) has now completed successfully on the current PR head.

Verified steps: meal/preparation tests (including the five new qualitative cardiovascular/dietary-claim regression cases), lint, TypeScript checking and full Next.js build all passed. The earlier run #325 failure is retained in the history as a caught-and-corrected syntax defect; it is not the current source status.

**Remaining blocker:** Vercel's status check still reports `upgradeToPro=build-rate-limit`. No READY Preview for the corrected current implementation commit exists. The isolated branch-scoped Supabase Preview configuration is prepared; both server-side DeepSeek gates and the client assistant flag are false. No DeepSeek request was made. No Production action was taken.



## Vercel commercial-plan and data-use review — 4 December 2026

The Vercel team plan has not been confirmed through the available project metadata. Do not assume it is Hobby or Pro.

Official Vercel materials reviewed:
- The Hobby plan is restricted to personal/non-commercial use; Vercel says commercial platform usage requires Pro or Enterprise. Sanctos is intended to be a commercial SaaS, so if the connected team is on Hobby, it must not be used for Sanctos commercial production.
- Vercel's Terms of Service (last updated 19 October 2026) state that, on Hobby or trial Pro, Vercel may use “Your Content” to train its AI/ML models and share it with third parties for product development. The scope and interaction with the DPA must be reviewed before processing any real user health data or relying on this hosting arrangement for production.
- The official limits documentation lists Hobby limits of 32 builds per hour and 100 deployments per day. The current GitHub Vercel status is `upgradeToPro=build-rate-limit`, but the status alone does not identify which counter was reached or its reset time.

**Governance:** Do not upgrade, add a payment method, start a trial, or move hosting providers without founder approval. First inspect the Vercel team's actual plan and Usage dashboard. If it is Hobby, the founder must decide between an appropriate commercial plan and a separately assessed hosting alternative before commercial production. Do not circumvent rate limits or create alternate accounts to bypass them.

The current work remains Preview-only with synthetic/disposable data. No Production variables or deployments were changed.

Official references:
- [Vercel Terms of Service](https://vercel.com/legal/terms)
- [Vercel Fair Use Guidelines](https://vercel.com/docs/limits/fair-use-guidelines)
- [Vercel Limits](https://vercel.com/docs/limits)
- [Vercel Data Processing Addendum](https://vercel.com/legal/dpa)



## DeepSeek cache-isolation hardening — 4 December 2026

### Why this change was made

DeepSeek's official Chat Completions documentation exposes an optional `user_id` field. Its Rate Limit & Isolation guide states that this field can isolate KV cache per business-side user for privacy management and advises against including personal information in the value. The API Context Caching guide says disk caching is enabled by default and unused entries are usually cleared within hours to a few days.

Official references:
- [DeepSeek Chat Completions API](https://api-docs.deepseek.com/api/create-chat-completion/)
- [DeepSeek Rate Limit & Isolation](https://api-docs.deepseek.com/quick_start/rate_limit/)
- [DeepSeek Context Caching](https://api-docs.deepseek.com/guides/kv_cache/)

### Code change

On `feat/ahuva-kitchen-studio-completion`:
- `src/app/api/kitchen/route.ts` now imports Node's `randomUUID` and sends a fresh one-time `user_id` with each DeepSeek request.
- `src/app/api/kitchen/assist/route.ts` does the same for the full Cooking assistant.
- `src/components/AhuvaKitchen.tsx` updates both consent notices to disclose the temporary random request ID and explain that it is not linked to a Sanctos account.
- No Sanctos account ID, email, stable user hash or other account identifier is sent to DeepSeek.
- A fresh ID per request prioritises cross-request isolation; it intentionally does not preserve cache reuse between separate calls from the same Sanctos user. This is an explicit privacy/performance trade-off to verify in Preview.
- The change does not alter provider selection, API payload scope, endpoint gates or Production settings.

### Validation and current state

- Latest code update commits:
  - `9147ce0a90e3d40493a26114676bc66f43c91345` — meal understanding endpoint.
  - `6ec346f1c11317babaf8069c0421060c7e24b1a9` — full Cooking assistant endpoint.
  - `b93908200a8767830844523148600ac094e4d9ae` — consent UI.
- GitHub Actions run #329 (`47356850036`) is in progress. No passing result is claimed yet.
- Vercel still reports the build-rate limit; no READY Preview exists for the updated code.
- Both server-side AI Preview gates and the client enable flag remain explicitly false. No provider request has been made.

### Next actions

1. Verify run #329 completes successfully and review any lockfile/security changes it makes.
2. Continue reviewing the full Cooking assistant request/response safeguards.
3. Obtain written API-specific provider clarification on downstream end-user retention/deletion, training/service-improvement and opt-out, processing region, cache isolation defaults, subprocessors, security/incident commitments and DPA/cross-border terms.
4. Restore a READY Preview after Vercel's build-rate limit clears.
5. Verify authenticated manual Cooking and consent UX without provider calls.
6. Request fresh explicit approval for a synthetic DeepSeek Preview test. Production remains separately gated.



## Vercel health-data restriction — production gate — 4 December 2026

The Vercel legal review identified a material health-data constraint that must be resolved before Sanctos production:

- Vercel's current DPA says it applies to customers on Pro and Enterprise plans, not Hobby, and Schedule 1 §6 states that customers are prohibited from including sensitive data or special categories of data in Customer Data.
- Vercel's Terms of Service §10.3 says customers must not host Protected Health Information or HIPAA-subject information unless Vercel has first given written approval.
- Vercel offers a HIPAA BAA add-on for Pro at $350/month. This does **not** by itself establish that all global health-data categories (including non-HIPAA special-category health data) are permitted or that the DPA restriction is modified for Sanctos. The exact contract/approval scope must be confirmed in writing.
- Vercel's Terms §3 state that Hobby and trial-Pro users agree to model training and third-party sharing of “Your Content”; paid Pro has Model Training off by default unless opted in. The actual team plan and any opt-in state are not confirmed.

**Decision boundary:** Do not send real user health data, BP readings, medication records, diagnoses, or other sensitive health data through Vercel-hosted functions/logging or store it in Vercel Customer Data until the founder has approved a written Vercel response/contractual arrangement that explicitly covers Sanctos's data categories and global processing. Do not assume Pro alone or a HIPAA BAA automatically resolves non-HIPAA health-data requirements.

Before Production, map the actual data flow through Vercel (frontend, API routes, functions, logs, telemetry and support), ask Vercel Privacy/Sales for written confirmation of permitted data categories and the applicable DPA/BAA, and if the arrangement is insufficient, propose a separately assessed architecture that keeps sensitive processing on an approved backend. No provider or hosting substitution is authorised by this note.

Official sources:
- [Vercel Terms of Service](https://vercel.com/legal/terms), §§3, 4, 10.3
- [Vercel Data Processing Addendum](https://vercel.com/legal/dpa), Introduction and Schedule 1 §6
- [Vercel HIPAA compliance guide](https://vercel.com/kb/guide/hipaa-compliance-guide-vercel)
- [Vercel pricing](https://vercel.com/pricing)



## Validation result — DeepSeek cache-isolation change — 4 December 2026

GitHub Actions **run #329 (`47356850036`) completed successfully** for implementation commit `b93908200a8767830844523148600ac094e4d9ae`. The Ahuva unified Cooking job passed:
- meal and preparation recognition tests;
- Ahuva lint;
- TypeScript type-check;
- full Next.js production build.

The workflow's compatible dependency security update step completed; its optional lockfile auto-commit step was skipped, so no CI-generated lockfile commit was made.

The Vercel status check remains failed specifically because of the account build-rate limit. This is separate from GitHub CI and does not invalidate the passing source checks. No READY Preview exists for the updated commit. All three branch-scoped Preview flags remain false. No DeepSeek request was made.

**Next:** Wait for the Vercel build-rate limit to clear before creating a Preview; do not create repeated failed deployments. In parallel, complete the provider privacy/contractual inquiry and full Cooking endpoint review. Keep Production closed.



## Latest implementation validation — 4 December 2026

GitHub Actions run #328 (`47356780718`) has completed successfully on the current PR #17 head `5c00396c90170359860ad5ab54298267bb6b1467`. The run passed the Ahuva meal/preparation test suite, lint, TypeScript checking and the full Next.js build. It includes the qualitative cardiovascular/dietary-claim output guard and its five regression cases. The underlying code fix is commit `b4d9f8930f75c7c0cedb676000cd7c3f0da545de`.

Vercel remains the deployment blocker: the current status check reports `upgradeToPro=build-rate-limit`; no READY Preview for the current code is available. The Preview environment is prepared branch-scoped with the isolated disposable Supabase configuration and all DeepSeek gates/client flag false. No provider request or Production action has occurred.



## DeepSeek per-request cache isolation verified — 4 December 2026

Both DeepSeek request paths now attach a fresh `randomUUID()` as the API `user_id` for each request. No Sanctos account ID or stable user identifier is sent. The consent copy explains that this temporary ID is used to isolate the provider KV cache. DeepSeek's official API documentation states that `user_id` can be used for KVCache isolation for privacy management. Its context-caching documentation says unused cache entries are automatically cleared, usually within a few hours to a few days; this is not an immediate deletion guarantee.

The change is in commit `b93908200a8767830844523148600ac094e4d9ae`; GitHub Actions run #329 (`47356850036`) passed the full Ahuva checks. The current PR #17 head `29c400937add1a67320c8298736bb9ceb71ad1b8` also passed run #331 (`47357120276`): tests, lint, TypeScript and full Next.js build.

This is an additional cache-isolation safeguard, not a resolution of DeepSeek's API retention, processing-region or training-use uncertainty. Both DeepSeek gates and the client assistant flag remain false. No provider request was made. Vercel still blocks a current Preview deployment with `upgradeToPro=build-rate-limit`.

Official API references:
- [DeepSeek Chat Completions API — user_id](https://api-docs.deepseek.com/api/create-chat-completion/)
- [DeepSeek Context Caching](https://api-docs.deepseek.com/guides/kv_cache/)



## Founder-side confirmations required before live AI or health-data deployment

No account-owner action is needed to continue code and documentation work. Before the next gated stages, the founder will need to:

1. **Confirm Vercel plan:** Open Vercel Dashboard → Team Settings → Billing and confirm whether `babatunmises-projects` is Hobby, Pro or Enterprise. Do not upgrade, add a payment method or start a trial yet.
2. **DeepSeek API terms:** Send a written API-specific request to `api-service@deepseek.com` (also available through the Open Platform's logged-in Contact us portal). Ask whether API prompts/outputs are used for model training or service improvement; how to opt out for API traffic; exact prompt/response/cache/log retention and deletion; processing/storage regions; subprocessors; security and incident commitments; and whether a developer DPA/no-training commitment is available.
3. **Vercel health-data terms:** Ask Vercel Privacy/Sales for written confirmation of whether Sanctos's global health data categories can be processed by the current hosting architecture, how the DPA Schedule 1 §6 sensitive-data restriction interacts with a HIPAA BAA, and what written approval/contract is required. The DPA lists `privacy@vercel.com`; account plan and BAA eligibility must be checked in the dashboard.

These are not approvals to activate either provider. After written responses are available, Argus will assess them and present a specific decision for founder approval. The synthetic Preview test also requires fresh explicit approval. No spend, upgrade, provider activation or Production deployment is authorised.



## Vercel deployment quota diagnosis — 4 December 2026, 15:45 WAT

Vercel returned **100 deployment records in the preceding 24 hours**, matching the documented Hobby allowance of 100 deployments per day. The oldest record in that rolling window was created at **10:15:05 UTC on 4 December** (11:15:05 WAT). The last-hour query returned only 4 deployments, below the documented 32 builds/hour limit. No deployment is currently stuck in BUILDING. Official limit: https://vercel.com/docs/limits

**Expected earliest recovery:** approximately **11:15 WAT on 5 December 2026**, when the oldest deployment reaches 24 hours. This should release the first deployment slot; capacity returns gradually as older records age out. This is an estimate because Vercel does not expose the exact quota reset timestamp in the project API.

Do not trigger more deployment attempts. After the first slot should have returned, make one controlled Preview deployment of the latest validated commit. If still blocked, escalate to Vercel support rather than repeatedly retrying or upgrading without founder approval.



## Additional privacy regression criterion — shared endpoint screening

- [ ] Both the meal-understanding and full Cooking-assistance endpoints use the same shared sensitive-context screening helper.
- [ ] Regression tests cover clinical/care references, symptoms, diagnoses, diseases, medication, allergies/intolerances, pregnancy/breastfeeding and dietary restrictions.
- [ ] Ordinary cooking descriptions continue to pass the helper tests.
- [ ] Screening remains fail-closed but is not represented as comprehensive sensitive-data detection. User consent, data minimisation, authentication, rate limiting, provider gates and the broader privacy review remain independent requirements.

Implementation reference: commit `32b246e09076c3d34792cd6e5fe0bc55e684be57`. CI run #332 was pending at the time of documentation; do not check this criterion as fully verified until exact-head validation passes.

## Verification addendum — 5 December 2026

Run #332 (`47510022092`) has now completed **successfully** on the exact implementation commit `32b246e09076c3d34792cd6e5fe0bc55e684be57`. The single Ahuva unified Cooking job passed the meal/preparation test suite (including the new shared screening tests), lint, TypeScript checking and full Next.js build. The optional CI lockfile commit step was skipped. [Workflow run](https://github.com/Babatunmise/persifix/actions/runs/47510022092).

Vercel automatically created a Git-linked Preview deployment for that same commit and it reached **READY**: [Preview URL](https://persifix-owp5xa7jc-babatunmises-projects.vercel.app), deployment `dpl_7HtAJp15Qk4vpEUjxMdExdCw74Z7`. This was automatic Git integration, not a manually requested milestone Preview. No authenticated user journey or visual acceptance test has been performed; READY proves build/deployment readiness only.

Branch-scoped Preview metadata was rechecked without decrypting secrets: `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=false`, `SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED=false`, and `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_ASSISTANCE_ENABLED=false`. No DeepSeek request was made.

**Acceptance status:** The shared screening implementation and CI validation are complete. End-to-end Cooking/Kitchen Studio acceptance remains incomplete. Do not mark the product journey accepted or enable AI based on this build.

## Founder-approved Ahuva one-day build plan — 5 December 2026

### Objective
Deliver a genuinely usable, end-to-end Ahuva Kitchen Studio, centred on the complete AI-assisted Cooking journey. This is a working-product objective, not a UI/demo milestone. The founder's target is one focused working day. This is an execution target, not a guarantee; report hard blockers immediately and do not misrepresent partial completion.

### Explicit founder authorisation
The founder has explicitly authorised full integration of the existing DeepSeek AI into the non-production Ahuva Preview workflow and use of the currently available DeepSeek API balance to validate the complete Cooking process. This is not restricted to a single request or an arbitrary small number of calls. Meter usage, avoid wasteful retries/context, and do not top up or spend additional money without approval. Use ordinary synthetic/non-sensitive cooking examples for provider validation. Do not send personal identifiers, diagnoses, medication details, allergies, or other sensitive health information through the current Vercel/DeepSeek path. Keep consent, screening, minimisation and fail-safe behaviour. This approval permits the branch Preview AI gates necessary for the authorised workflow; it does not authorise Production activation.

This approval supersedes the earlier requirement to seek a separate founder approval for each synthetic/non-sensitive Preview request. It does not supersede the existing restrictions on Production, real sensitive health data, hosting/legal due diligence, database migrations, RLS/security changes, provider substitution, credential disclosure, paid upgrades, top-ups or irreversible actions.

### Delivery sequence
1. **Revalidate and preserve:** inspect the latest implementation branch/PR stack, actual route/UI state, DeepSeek adapter, Supabase persistence, nutrition source/provenance and current Preview configuration. Reuse working foundations; no parallel rebuild.
2. **Complete the Cooking interaction:** natural meal entry; structured interpretation into distinct preparations; one-time versus multi-day intent; contextual clarification; ingredient/quantity/unit/serving editing; correction without losing prior answers; review and explicit user confirmation.
3. **Integrate DeepSeek end-to-end:** use the existing provider adapter and current balance. Validate response schemas, malformed/empty responses, timeouts, retries, context continuity, safe errors and manual continuation. DeepSeek provides language understanding and guidance, not authoritative nutrient values or clinical decisions.
4. **Connect deterministic nutrition:** resolve ingredients against approved, provenance-backed food references; normalise practical units/quantities; calculate servings and meal totals deterministically. Preserve ambiguity and missing nutrients as unknown; never invent values or silently fuzzy-match unverified foods.
5. **Finish the user-facing Cooking loop:** useful meal-improvement suggestions and preparation guidance; ingredient/preparation edits; review; confirm; save; reopen/reuse; recover interrupted sessions. Preserve manual fallback if AI is unavailable.
6. **Connect the Kitchen Studio:** make Cooking, Pantry, Grocery Intelligence and Saved Meals coherent using existing foundations. Prioritise the complete Cooking journey; implement only the minimum connected module work needed for the Studio to be genuinely usable, rather than expanding into unrelated feature scope.
7. **Validate the product, not just the code:** use real DeepSeek requests with synthetic ordinary meal examples; exercise complete flows in the Preview UI, including composite meals, ambiguous quantities, corrections, serving changes, unavailable nutrition records, provider errors, manual fallback, saving and session recovery. Automated tests, lint, type checks and build are supporting evidence, not acceptance by themselves.
8. **Deliver and document:** provide the usable Preview for founder acceptance, list any remaining non-critical limitations, and update the GitHub Product Directory and Notion Master Handover, Development Timeline, New Chat Handover Prompt and Acceptance Checklist with exact evidence and status.

### Definition of functional delivery
- A user can start with a natural-language meal request and complete a full Cooking session without manually operating hidden tools.
- DeepSeek actually processes the request and follow-up answers in the non-production workflow.
- Composite meals are represented as separate preparations and can be corrected by the user.
- Ingredients, amounts, units, servings and cooking intent remain editable and coherent.
- Nutrition values come only from deterministic calculations over defensible source records; unknown values remain explicit.
- User reviews and confirms before saving; saved meals and sessions can be reopened where supported.
- AI failure does not trap the user; manual fallback preserves their work.
- No critical security, privacy, clinical-safety, persistence or data-integrity defect remains in the delivered Cooking path.
- CI/build success or a READY deployment alone never counts as product acceptance.

### Execution cadence and boundaries
Work in one focused sprint, batch related changes, and commit coherent checkpoints rather than every small edit. Do not create repeated previews; use the existing READY Preview where suitable and generate a new Preview only when an integrated checkpoint requires it. Automatic Git-linked deployments may still occur on branch pushes. No Production deployment, merge/release, schema migration, RLS/security-control change, hosting-plan purchase, provider substitution or additional spend without separate founder approval. Keep Production AI flags disabled.

### Current known starting point
Implementation branch: `feat/ahuva-kitchen-studio-completion`; PR #17 remains open/draft and unmerged. Latest recorded implementation commit: `32b246e09076c3d34792cd6e5fe0bc55e684be57`. GitHub Actions run #332 passed tests, lint, TypeScript and Next.js build. A Git-linked Preview for that commit reached READY, but no authenticated end-to-end user journey was accepted. All three Preview AI flags were recorded false at the last inspection; founder authorisation now permits enabling the branch Preview gates for the scoped workflow. Revalidate actual state before changing them. No DeepSeek request has yet been recorded.


## Verified checkpoint — 5 December 2026

### Completed in Gate B / Preview
- [x] CNF 2026 source import completed: 5,993 food records and 38,887 nutrient records across seven selected nutrients.
- [x] Canonical nutrient units verified: g, mg and kcal.
- [x] Blocked provenance classes excluded; zero duplicate source/food/nutrient/preparation groups found.
- [x] Gate B persistence/provenance schema and owner-scoped RLS write paths applied.
- [x] Cooking UI save-progress and save-to-Saved-Meals actions call the session API; resumable-session lookup is present.
- [x] Branch Preview flags enabled for the founder-authorised synthetic/non-sensitive workflow only.
- [x] GitHub PR validation run #47513957831 passed; latest Git-linked Preview reached READY.

### Still required before functional acceptance
- [ ] Authenticated synthetic Preview journey proving actual DeepSeek requests, decomposition, clarification, corrections, safe errors and manual fallback.
- [ ] Authenticated save, Saved Meals reopen and interrupted-session recovery test.
- [ ] Connect approved food-reference lookup and deterministic Pot Math to Cooking UI/API.
- [ ] Require explicit food identity, preparation-state match and known edible mass; never infer volume-to-mass.
- [ ] Profile/import verified CNF source-defined portions and curate exact aliases; current portion and alias tables are empty.
- [ ] Keep unknown nutrient values and unsupported food measures explicit.
- [ ] Complete user-facing Pantry/Grocery Intelligence/Saved Meals integration and validate each supported workflow.
- [ ] Re-run security review and resolve/accept documented advisor findings.
- [ ] Founder product acceptance of the Preview.

### Current constraints
- 2,681 of 5,993 imported foods have no explicit preparation state; state-specific calculations must not guess.
- The nutrition helper remains disconnected from the UI/API. No meal-level nutrient total is currently delivered by Cooking.
- No authenticated user journey or DeepSeek call has been verified. READY and CI success do not equal product acceptance.
- Production Supabase, Production AI flags, Production deployment, PR merge/release and additional spend remain outside this approval.


## Cooking nutrition backend checkpoint — 5 December 2026

### Completed
- [x] Authenticated, rate-limited food-search endpoint returns only verified foods from approved sources and the selected preparation state.
- [x] Candidate food identity remains explicitly user-selected; ingredient name/state edits clear the prior selection.
- [x] Authenticated nutrition-calculation endpoint calls deterministic Pot Math using approved source-backed nutrient records and RLS.
- [x] Strict edible-mass parsing supports g, kg, mg, oz and lb; volume/count/serving conversions are refused without verified portions.
- [x] Meal totals and numeric per-serving values are returned; missing nutrient coverage remains incomplete.
- [x] CI run #47515161700 passed 142 tests, lint, TypeScript and full Next.js build.
- [x] Latest Preview for commit d5d5e124667412b42aa05bf7f1d3ca8982ae98e6 reached READY.

### Still required before acceptance
- [ ] Authenticated founder test of food search, explicit candidate selection, calculation and visible provenance.
- [ ] Authenticated test of DeepSeek meal interpretation/follow-up using ordinary synthetic cooking data only.
- [ ] Authenticated save, reopen, Saved Meals and interrupted-session recovery test.
- [ ] Profile and import only verified CNF source-defined portions; current portion table is empty.
- [ ] Curate exact food aliases with language/region/source provenance; current alias table is empty.
- [ ] Address 2,681 CNF records with unknown preparation state only through defensible user-confirmed matches; do not infer.
- [ ] Complete remaining Pantry/Grocery Intelligence/Saved Meals user-facing integration and founder acceptance.

### Guardrails
- Current nutrition totals use seven CNF nutrients and explicit edible mass; unsupported household measures remain unavailable.
- Preview AI gates are enabled only on the authorised implementation branch. No successful DeepSeek request is verified.
- No Production database/AI/deployment, merge/release or additional spend is authorised by this checkpoint.


## Latest implementation checkpoint — 5 December 2026

### Implemented in code / Gate B

- [x] Cooking food search is authenticated, rate-limited, source-approved and restricted to explicit preparation-state matches.
- [x] Cooking nutrition UI calls deterministic Pot Math through the authenticated nutrition endpoint; explicit edible mass is required and unsupported household measures remain unavailable.
- [x] CNF 2026 Gate B import contains 5,993 foods and 38,887 nutrient records; blocked provenance classes excluded; units canonicalised.
- [x] Cooking session save-progress and resumable-session lookup are connected.
- [x] Saved Meals list and **Use this meal** action reopen an owner-filtered saved plan as a new Cooking session.
- [x] Pantry add/list/remove is connected to owner-scoped API/RPC paths.
- [x] Grocery List add/list/remove is connected; mark purchased creates a user-confirmed Pantry item.
- [x] Gate B Grocery table grants and completion RPC are restricted to authenticated users; owner RLS and SECURITY INVOKER are verified.
- [x] Latest CI [#47515817081](https://github.com/Babatunmise/persifix/actions/runs/47515817081) passed 142 tests, lint, TypeScript and full Next.js build.
- [x] Latest Preview for commit 0b9ba870 reached READY: https://persifix-29r8c56dq-babatunmises-projects.vercel.app.

### Still required before functional acceptance

- [ ] Authenticated synthetic Preview test proving actual DeepSeek requests, meal decomposition, clarification, corrections, safe errors and manual fallback.
- [ ] Authenticated test of food search, candidate selection, nutrition totals and visible source provenance.
- [ ] Authenticated save-progress, Saved Meals reuse and interrupted-session recovery test.
- [ ] Authenticated Pantry CRUD and Grocery-to-Pantry handoff test.
- [ ] Profile/import verified CNF source-defined portions; current portion table is empty.
- [ ] Curate exact food aliases with source, language and region provenance; current alias table is empty.
- [ ] Address 2,681 CNF foods with unknown preparation state only through defensible user-confirmed matches; do not infer.
- [ ] Complete product-level Grocery Intelligence only when verified product/brand/price/store data is available; the current module is a personal grocery list.
- [ ] Review remaining security-advisor findings without changing Auth settings absent approval.
- [ ] Founder product acceptance of the Preview.

### Current controls

- Preview AI flags are enabled only on the authorised implementation branch; encrypted project-level Preview DeepSeek key exists and was not decrypted.
- No authenticated DeepSeek request is verified. CI and READY deployment are not substitutes for product acceptance.
- Production Supabase, Production AI, Production deployment, merge/release and additional spend remain outside this approval.


## Kitchen Studio workflow update — 5 December 2026

### Implemented in Gate B / Preview
- [x] Basic Pantry add/remove UI and authenticated owner-scoped API.
- [x] Grocery list table, owner RLS, CRUD UI/API and purchased-to-Pantry RPC. Gate B table, policies, grants and SECURITY INVOKER function verified.
- [x] Saved Meals can reopen in Cooking as a new editable session through an authenticated, rate-limited owner-scoped API. Snapshot is validated; stale AI/nutrition state is cleared; original saved plan remains unchanged.
- [x] Cooking food search and deterministic Pot Math API are connected; explicit source-backed food selection and preparation state are required.
- [x] App CI run #47515977261 passed; latest Vercel Preview for branch head b8d415b is READY.

### Still required before full Kitchen Studio acceptance
- [ ] Founder-authenticated synthetic Preview journey covering DeepSeek, food search, nutrition, save/reopen and interrupted-session recovery.
- [ ] Complete Grocery Intelligence beyond a basic list: approved user requirements, market/product data strategy, price/stock and nutrition-aware decision support where reliable.
- [ ] Complete Pantry beyond basic add/remove (edit, expiry, stock and household workflows as approved).
- [ ] Support editing/updating an existing Saved Meal; current “Use this meal” opens a new session and saving a changed version creates a new saved plan.
- [ ] Re-run and verify CNF User-defined measure profile. First profile showed 21,207 User-defined, 7,193 Refuse, 1,468 Yield; Measure Name field mapping failed and no portions were imported.
- [ ] Import only valid, unique, positive User-defined measure weights; exclude Refuse and Yield. Use official guide's direct gram weights and per-100g calculation method.
- [ ] Review and import CNF alternate descriptions only with source/region/language provenance and explicit candidate selection; current aliases table remains empty.
- [ ] Final founder acceptance. No Production, merge/release, additional spend or sensitive-health-data testing.

### Important distinction
Grocery List CRUD is not full Grocery Intelligence. Pantry CRUD is not full pantry intelligence. Saved Meals reopen works as a new editable session, not in-place recipe editing. CI and READY deployment do not substitute for authenticated user acceptance.


## 11. Execution status update — 5 December 2026 (evening)

### Implementation and Preview
- Implementation branch: `feat/ahuva-kitchen-studio-completion`.
- Latest verified READY Preview deployment: `dpl_h43mGetGnQRLWqQYLmiLYsUssNPt`, resolving to commit `c44ced870b392176b7859dc7df9e95f7c720cbea` (`fix(ahuva): correct provider failure helper module syntax`). The branch alias used by the Preview E2E workflow resolves to this same READY deployment.
- The preceding deployment failed because TypeScript's `export type` syntax had been placed in `deepseek-failure.mjs`. The current module uses a JSDoc typedef; Vercel's subsequent build completed successfully. The build output includes the Cooking, Pantry, Grocery Intelligence and Saved Preparations routes. This is build evidence, not authenticated acceptance.
- GitHub combined status reports Vercel success for the current deployed commit. No full Ahuva CI run was found for this exact commit. The latest full Ahuva run, #47515977261, passed on earlier app commit `b531aa39396062d7d0208a5c67ce83862c38b135`; the current branch is five commits beyond that point. The current `ahuva-phase-1-validation.yml` push trigger does not include `feat/ahuva-kitchen-studio-completion`.
- A targeted local Node test of the exact current `deepseek-failure.mjs` and its test file passed 4/4 cases. This verifies the provider-failure classification helper only; it does not replace full CI.
- Runtime logs for the current Preview returned no entries in the inspected 50-minute window. No authenticated end-to-end DeepSeek success is recorded.

### Branch and PR integration
- Current implementation branch compared with `ahuva/unified-cooking-route`: 152 commits ahead, 0 behind.
- Compared with `feat/ahuva-deepseek-meal-understanding-preview`: diverged, 119 ahead and 20 behind. The 20 base-side commits touch seven files; five files are byte-identical across both branches, while the two differing files are additive in the current implementation branch (CNF profile workflow branch filter and the expanded CNF measure/alternate-description profile). This is not proof of PR mergeability.
- PR #15 and PR #17 remain open, draft and unmerged. PR #17 is documented as stacked on the DeepSeek/PR #15 work. The available GitHub issue response did not expose PR #17's actual base ref or mergeability.
- Integration recommendation: the unified Cooking branch is the cleanest candidate base because the current implementation is already 152 commits ahead of it with no commits missing. If PR #17 still targets the divergent DeepSeek branch, review its actual base and mergeability, then seek approval before retargeting. No retarget, merge or release was performed.

### DeepSeek gate and test boundary
- All three branch-scoped Preview flags are confirmed `true` for `feat/ahuva-kitchen-studio-completion`. A project-level encrypted Preview `DEEPSEEK_API_KEY` exists; its value was not decrypted. These settings do not enable Production.
- The two server endpoints remain scoped to Vercel Preview, require authenticated requests and explicit in-product consent, reject detected sensitive medical/allergy/medication context, redact detected direct identifiers, use a fresh random request ID, disable provider-side hidden reasoning, request structured JSON with the provider safety check, and use no-store/timeout handling. These controls do not resolve outstanding provider retention, processing-region, training-use or contractual questions.
- The existing authenticated E2E script sends two consented requests to DeepSeek using the synthetic meal description `Rice with vegetable soup and grilled chicken`, then checks deterministic nutrition, Grocery-to-Pantry handoff, Cooking-session save/restore and Saved Meal reopening. It creates a disposable Gate B test identity and attempts cleanup. Running it is an external provider test and requires fresh explicit founder approval for this exact synthetic Preview flow. No such request was made in this checkpoint.
- Production AI, Production data and Production deployment remain separately closed.

### CNF household-measure profile
- GitHub Actions CNF profile run #47516236457 completed successfully.
- The read-only profile found 21,206 eligible User-defined measure rows across 5,890 foods and 1,184 measure codes; zero duplicate key groups; one row rejected for a missing/unknown measure label. Refuse and Yield rows were excluded.
- Gate B tables `ahuva_food_portions` and `ahuva_food_aliases` both exist and currently contain zero rows. No portion or alias import, schema migration or Production write was performed. The acceptance checklist requires separate explicit approval before source import.

### Immediate next engineering actions
1. Obtain fresh explicit approval for the defined synthetic DeepSeek Preview E2E test; then run the existing authenticated flow against the verified branch alias and review the result.
2. Close the exact-head CI gap for `feat/ahuva-kitchen-studio-completion` without creating unnecessary Preview deployments.
3. Complete the remaining Cooking acceptance scenarios, then verify Pantry, Grocery and Saved Preparations together. Do not import CNF portions or aliases until separately authorised.
4. Update this record with exact run, deployment and acceptance evidence. No merge, retarget, Production action, migration or additional spend is authorised by this checkpoint.


## 12. E2E workflow safety and PR integration audit — 5 December 2026 (evening)

### Actual PR topology
- GitHub API confirms PR #17 is open/draft, head `feat/ahuva-kitchen-studio-completion` at `c44ced870b392176b7859dc7df9e95f7c720cbea`, base `feat/ahuva-deepseek-meal-understanding-preview` at `9eacbe63fb82ab85cd9c0505e1a84ce5c37e3274`.
- GitHub reports `mergeable=false` and `mergeable_state=dirty`. Do not merge.
- Current implementation is 152 commits ahead and 0 behind `ahuva/unified-cooking-route`. Retargeting PR #17 to that unified base is the recommended integration path to assess, but no retarget was made; obtain founder approval before changing the PR base.

### Automatic E2E workflow audit
- `.github/workflows/ahuva-preview-e2e.yml` has both a push trigger on the implementation branch and a manual `workflow_dispatch` trigger. Its script sends two consented DeepSeek requests before testing nutrition, Grocery-to-Pantry, session persistence and Saved Meal reuse. Automatic push-triggered provider requests are not compatible with the separate explicit-approval requirement.
- Run #47516112038 failed at authenticated Preview session readiness with HTTP 401. The disposable test identity was created and then removed. The script did not enter `run_e2e`; no DeepSeek request or application-record write occurred.
- Run #47521090207 failed with HTTP 401 while creating the disposable test identity. No test identity was created and the script did not enter `run_e2e`; no DeepSeek request or application-record write occurred.
- These two failed runs therefore did not transmit meal content to DeepSeek. They do not constitute authenticated product acceptance.

### E2E cleanup blocker
- The current cleanup Edge Function verifies the `ahuva_e2e` marker and `@example.invalid` address, then deletes only the Supabase Auth user.
- Read-only Gate B inspection found no foreign keys from the Ahuva application tables to `auth.users`. User-owned application records therefore are not guaranteed to cascade when the Auth user is deleted.
- Before the E2E journey is run successfully, update cleanup to explicitly remove all rows owned by the synthetic user from the relevant Ahuva tables (including Grocery, Pantry, Cooking sessions/context and Saved Recipes), then delete the test Auth user and verify zero remaining rows. No cleanup code or database change was made in this audit.

### Required sequence
1. Make the E2E workflow manual-only or add a separately approved execution gate before any further push to its watched paths.
2. Repair and test the test-user cleanup routine; verify that all synthetic application rows are removed.
3. Resolve the Preview authentication 401 without weakening authentication or deployment protection.
4. Obtain fresh founder approval for the exact synthetic DeepSeek payload and one Preview E2E run.
5. Reassess PR #17's base and mergeability; retarget only with founder approval. No merge, release, Production action, schema migration, data import or provider request was performed in this audit.


## 13. Preview authentication 401 — root cause confirmed — 5 December 2026

- Vercel project settings show SSO Protection enabled for `all_except_custom_domains`; password protection and trusted-IP restrictions are disabled.
- The E2E script calls the `.vercel.app` branch alias with only the Supabase test-user bearer token. That token authenticates the application user but does not bypass Vercel's deployment-level SSO protection. The observed 401 at `/api/kitchen/session` is therefore consistent with the Preview being blocked before the application route is reached.
- Do not disable Vercel SSO or weaken deployment protection. The E2E workflow needs a narrowly scoped, time-limited Vercel automation bypass or an approved trusted-source/OIDC mechanism, with the credential held only in the CI secret store. The existing IP-bypass feature is not available on the current Vercel team plan and is not the recommended path.
- No bypass secret, share link, protection override or SSO setting was created or changed.


## 14. CI checkpoint correction — 5 December 2026

- The latest completed **Ahuva Phase 1 validation** on the implementation branch is run [#47516115262](https://github.com/Babatunmise/persifix/actions/runs/47516115262), which passed on commit `fd3e30a109d8e59ae32e602f4cefe694644de207`.
- Run #47515977261 on `b531aa39396062d7d0208a5c67ce83862c38b135` also passed, but it is an earlier run and should not be described as the latest.
- The current deployed PR head `c44ced870b392176b7859dc7df9e95f7c720cbea` has no matching full Ahuva Phase 1 validation run. The targeted `deepseek-failure.mjs` unit test passed 4/4 locally.
- E2E runs #47516112038 and #47521090207 both failed before entering the test's provider-request sequence, as documented above.


## Founder acceptance addition — semantic multi-preparation meals and per-preparation lifecycle — 5 December 2026

This is a required Cooking acceptance scenario, not an optional enhancement.

- [ ] Input “Jollof rice and tomato chicken soup” resolves into two distinct preparations: Jollof rice and Tomato chicken soup.
- [ ] Tomato and chicken remain components of the soup; the parser does not split natural dish ingredients into separate preparations.
- [ ] Each preparation has independently editable ingredients, amounts, method, serving/portion context and lifecycle.
- [ ] Ahuva clarifies one-occasion versus multi-day intended usage separately for each preparation when missing.
- [ ] Different lifecycle states can coexist in one meal and persist correctly through save, navigation and restore.
- [ ] Resultant guidance is scoped to the correct preparation; lifecycle does not alter deterministic nutrient calculations or generate unsupported clinical claims.
- [ ] Storage/cooling/reheating guidance is limited to validated food-safety rules; no invented durations or safety guarantees.
- [ ] Ambiguous dish boundaries prompt a focused clarification.
- [ ] Provider errors, invalid JSON, contract rejection and timeout are distinguishable in sanitised diagnostics; generic fallback does not conceal the internal failure category.

**Observed defect:** founder's test input returned “Ahuva couldn't process this meal just now. Please try again.” Preview runtime log at 19:21:41 UTC on 5 December records HTTP 400 from DeepSeek, category provider_rejected. Exact provider rejection detail is not yet known. This scenario is not accepted until the failure is diagnosed, corrected and the full acceptance flow is verified with authorised Preview testing.

**Handover instruction:** next chat must read the Master Handover and New Chat Handover Prompt, inspect current source/runtime/CI evidence, continue from the current branch without rebuilding, and respect all provider, data, deployment and merge approval gates.


## 15. V2 workspace branch checkpoint — 17 December 2026 (not founder-accepted)

Implementation is isolated on `feature/ahuva-kitchen-studio-v2`, draft PR #18, base `ahuva/phase-1-short-term-cooking`. This checklist addition records implementation evidence only; it does not replace the acceptance requirements above or authorise a merge.

### Implemented and CI-verified on the V2 branch
- [x] Progressive meal → preparations → ingredients → clarifications → intended batch quantity → workspace flow.
- [x] Clear dish-pair decomposition while preserving common compound dishes for review.
- [x] Ingredient alias recognition with unknown ingredients retained as entered.
- [x] Preparation-specific ingredient lists, amounts, method notes, clarifications and cooking steps.
- [x] Preparation-specific lifecycle state with explicit recognition and selective clarification; no inference from dish type, cuisine or quantity.
- [x] Lifecycle edit in workspace and persistence in bounded local drafts.
- [x] Preparation-aware shopping list, explicit purchase status and copy action.
- [x] Optional user-controlled batch scaler with manual-review exclusions for seasonings, fats, sweeteners, liquids, unknown items and descriptive amounts.
- [x] Latest full CI run #81 passed 116 tests, ESLint, TypeScript and Next.js production build on commit `1b03a43559474153bb7c7f317ffa2f6226bc80c3`.

### Still required before the V2 experience can be considered complete
- [ ] Integrate the existing consent-gated Cooking assistant contract and `/api/kitchen/assist` route into the V2 workspace; keep provider gates closed until fresh founder approval.
- [ ] Do not connect the V2 UI to the legacy `/api/kitchen/route.ts`; it contains unvalidated sodium fallback logic.
- [ ] Implement source-backed recipe quantity recommendations; current batch scaler only scales user-entered amounts.
- [ ] Implement validated, preparation-specific cooking guidance; current cooking steps are user-entered.
- [ ] Preserve per-preparation lifecycle through the assistant request/response contract.
- [ ] Complete authenticated browser/device QA and founder acceptance.
- [ ] Create a Preview deployment for the latest code commit only when authorised/appropriate; current READY Preview is for earlier commit `fc12ceaf03033cfc82b51e0d2bffa57c7fb14749`, not the latest code commit.
- [ ] Resolve PR #18 branch/base divergence and mergeability only with founder approval.
- [ ] No provider request, AI flag change, test identity, SSO bypass, migration, Production deployment or spend without the applicable fresh approval.

**Acceptance reminder:** Intended batch quantity and ingredient measurements are about the meal being prepared. They must never become instructions about how much the user is allowed to eat.


## 16. V2 AI integration checkpoint — 17 December 2026 (implementation only; not accepted)

The following items are now implemented on `feature/ahuva-kitchen-studio-v2`. This does not authorise provider activation, Preview testing, or merging.

### Implemented and CI-verified
- [x] Add `/api/kitchen/understand` with auth, rate limiting, direct-identifier redaction, sensitive-context rejection, explicit consent and a separate fail-closed Preview gate.
- [x] Add optional AI meal understanding UI with manual fallback, editable preparation review and ambiguity clarification/recheck.
- [x] Add `/api/kitchen/assist` with strict response contract, sensitive-context filter, sanitised provider diagnostics and separate fail-closed Preview gate.
- [x] Add “Your Way” / “Ahuva's Way”, meal review, optional improvements, guided cooking, follow-up and user-controlled ingredient additions.
- [x] Reject `servings` and `portionContext` from the V2 assistant request; carry intended batch size per preparation only.
- [x] Reject unverified numeric ingredient amounts, amounts transferred between different ingredients, invented numeric quantities in narrative text, unverified cooking times/temperatures, clinical claims and food-safety/storage claims.
- [x] Explicit consent discloses DeepSeek processing location/caching/retention uncertainties. No Sanctos profile or health records are sent.
- [x] Keep general and scoped AI approval gates closed; no provider request or environment change.
- [x] Latest CI run #136 passed 166 tests, ESLint, TypeScript and Next.js production build on `4975f187310ca94b19747ac280b444c5a8d0d5a8`.

### Still required before founder testing
- [ ] Build a source-backed recipe-template and quantity-guidance engine; current scaler only scales user-entered amounts.
- [ ] Add verified preparation-specific cooking instructions, sourced times/temperatures and food-safety guidance.
- [ ] Deploy the latest head to Preview when appropriate; current known Preview is an earlier ERROR build for `a3eaca8aabec7a5b963aadcdd018b772a7d5773e`, not the latest head.
- [ ] Complete authenticated browser/device QA and founder acceptance.
- [ ] Fresh approval before any synthetic provider request, AI flag change, test identity, SSO bypass, merge, migration, Production deployment or spend.

**Boundary:** Intended batch size is the amount being cooked. Ahuva must never prescribe how much the user is allowed to eat.


### Vercel Preview limit — 17 December 2026
- [x] Project unpaused by account owner.
- [ ] Latest V2 Preview deployment still outstanding: Vercel rejected the request with HTTP 402 `api-deployments-free-per-day` limit exceeded (retry after 24 hours).
- Current usable Preview is earlier commit `fc12ceaf03033cfc82b51e0d2bffa57c7fb14749`, without latest assistant integration.
- No deployment was created by the rejected request; no billing/plan change or Production action occurred.
- Continue with CI and implementation; do not upgrade or incur spend to bypass the limit without approval.


### Latest verification correction — 17 December 2026
- [x] Latest branch head `f692717dcd25a22b7582dc741f8144fe3b4a667f` passed CI run #140: 166 tests, ESLint, TypeScript and Next.js production build.
- The latest code commit is `4975f187310ca94b19747ac280b444c5a8d0d5a8`; commits after it are documentation-only.
- [ ] Latest Preview still outstanding: current usable Preview is `fc12ceaf03033cfc82b51e0d2bffa57c7fb14749`; Vercel rejected a new deployment with HTTP 402 `api-deployments-free-per-day` (24-hour retry window). No deployment or billing change occurred.


---

# New governing acceptance direction — nutrition intelligence workspace (27 December 2026)

These criteria supersede earlier acceptance expectations centred on Ahuva directing the cooking process, generating cooking sequences or managing recipe workflows. These are requirements to test; none are marked passed by this decision.

## Product experience
- [ ] User can describe a complete meal in ordinary language and enter ingredients with minimal friction.
- [ ] Multiple dishes/preparations remain distinguishable while the final assessment covers the complete meal.
- [ ] Ahuva explains each ingredient's relevant nutritional composition and cardiovascular relevance in plain language.
- [ ] Ahuva identifies meaningful ingredient interactions and cumulative nutrient sources (for example, sodium from salt plus seasoning cubes).
- [ ] Ahuva provides a standard household reference quantity only when a reliable food-specific conversion exists.
- [ ] Reference quantities distinguish food state (dry/cooked), variety, edible portion and preparation.
- [ ] Nutrient values are tied to the selected food record and measurement conversion, with units, provenance and estimate/confidence labels.
- [ ] User-supplied quantities are used when available; absent quantities are not silently invented.
- [ ] Whole-meal totals and per-serving estimates are calculated only when recipe yield/servings support them.
- [ ] Final verdict identifies strengths, limitations and possible excesses without moralising or issuing commands.
- [ ] Recommendations are practical, optional and consistent with user agency.

## Personal requirement comparison
- [ ] Relevant profile and goal data are obtained with consent and only when needed.
- [ ] Weight-management targets use validated methods and a user-stated goal; BMI alone never triggers weight loss.
- [ ] Meal contributions are compared with appropriate daily targets without misrepresenting daily limits as per-meal limits.
- [ ] Missing profile/quantity/serving information is disclosed; only material clarifications are requested.
- [ ] Special clinical contexts (including kidney disease/potassium restrictions, pregnancy, frailty, underweight and eating-disorder risk) trigger appropriate safeguards or professional referral rather than generic advice.

## Calculation and data integrity
- [ ] Food identity matching is traceable and ambiguity is surfaced.
- [ ] Nutrient calculations are deterministic and tested independently of DeepSeek.
- [ ] Household conversions are food-specific and preparation-state-specific.
- [ ] Recipe totals and per-serving calculations reconcile mathematically.
- [ ] Combined sodium and other cumulative nutrients are not double-counted.
- [ ] Missing nutrients are not represented as zero.
- [ ] Estimates communicate source, assumptions and uncertainty.

## Governance
- [ ] Current code, food data, household conversions, personalisation and provider integration are audited before implementation.
- [ ] Existing assets are reused only when fit for the new experience.
- [ ] Product acceptance, clinical/safety review, privacy review and founder approval remain separate gates.
- [ ] No feature is marked passed without observed test evidence.
