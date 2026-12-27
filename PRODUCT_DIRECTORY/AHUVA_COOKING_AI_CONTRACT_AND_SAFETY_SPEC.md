# Ahuva Cooking AI — Contract and Safety Specification

Status: Approved product rules; implementation in progress. This document is normative for the AI foundation branch and supersedes legacy lifecycle assumptions in the old provider prompt. It does not authorise external processing.

## 1. Purpose and boundaries

Ahuva Cooking AI is intended to help a person understand and improve the meal they already want to prepare. The AI is a language-understanding and explanation layer. It is not a clinical decision engine, nutrient calculator, food-safety authority, pantry inventory, recipe replacement engine or autonomous meal planner.

The user experience is primary. The assistant should absorb complexity internally and return concise, actionable guidance in plain language.

Cooking and Eating Outside remain separate product surfaces and must use separate service contracts.

## 2. Founder-approved interaction rules

### 2.1 Meal identity and preparations
- User describes the meal in ordinary language.
- The system may identify distinct preparations from that description.
- Preserve distinct preparations; do not silently merge, split, rename or invent them.
- The meal is assessed as a whole, while preparation-specific details remain correctly scoped.

### 2.2 Ingredient capture
- The user enters one unrestricted, free-form ingredient list for the whole meal.
- Accept comma-separated, semicolon-separated, newline-separated, bullet-style or otherwise natural text.
- Do not require dish labels, colons, structured ingredient forms or one ingredient per preparation.
- Preserve original ingredient wording and order.
- The UI's current internal association of entries to a preparation is a legacy implementation detail, not evidence of actual dish assignment. The API must transmit the list as meal-wide data.
- The model may associate an ingredient with a preparation only when the relationship is clear from the meal description. If uncertain and the assignment changes useful guidance, ask one focused question. Never silently assign every ingredient to the first preparation.

### 2.3 Quantity context
- The user can provide one natural-language note per preparation explaining both the total amount being made and the amount they expect to eat.
- Example: “A medium pot for four; I’ll eat one plate.”
- Preserve the raw note. Do not require exact measurements, force separate forms, prescribe portions or infer exact quantities.
- The quantity note is context, not an instruction to calculate nutrient values or portion prescriptions.
- Do not ask how many days, whether the meal is for one occasion, or whether it is for meal prep. Lifecycle/intended-use questions and fields are retired.

### 2.4 Clarifications
- Ask only when a missing or ambiguous detail materially changes the safety, correctness or usefulness of the next response.
- Ask at most one high-value question per assistant turn.
- Generic ingredient identity may require clarification (for example, “fish”, “stock”, “greens”, “seasoning”, “sauce”).
- Generic cooking fat may require clarification; if the user has named the oil/fat, do not ask again.
- Do not routinely ask spoon-measured quantities when household-measure education in the response is enough.
- Never guess when the user does not know a material ingredient.

### 2.5 Guidance and user agency
- Review the meal as a whole and the preparations that are actually known.
- Offer practical, optional changes that preserve the meal's identity, flavour and user's method.
- Fit guidance to the user's stated ingredients, culture, budget, equipment and realistic access to alternatives.
- Explain how to proceed if an ingredient is already on hand and what alternative could be considered on a future shopping trip, without requiring pantry-status input.
- No guilt, shaming, portion policing, unsolicited meal replacements or unnecessary shopping requirements.
- Keep Your Way focused on the user's chosen method. Ahuva's Way may offer an optional approach, not override user choice.

## 3. Data contract requirements

### 3.1 Request
The request must contain:
- explicit consent for this external AI request;
- meal description;
- mode and action;
- distinct preparation identity and only relevant preparation-specific context;
- one raw quantity-context note per preparation;
- one meal-wide ingredient collection, not dish-labelled input;
- bounded conversation context.

The request must not contain:
- intendedUse, lifecycle, short-term/long-term or occasion classification;
- serving-count or portion-prescription fields;
- pantry ownership or purchase-status assertions;
- fabricated preparation-to-ingredient mappings.

The API must validate input size, shape and allowlisted keys. It must redact direct identifiers and reject sensitive medical, allergy, medication or personal context under the current Preview policy. Authentication, rate limiting and explicit consent remain mandatory.

### 3.2 Response
The response must:
- preserve the exact supplied preparation IDs and names;
- provide meal-level interpretation and recommendations;
- provide preparation-level guidance only where the preparation is known;
- return at most one focused clarification at a time;
- distinguish optional suggestions from user-confirmed ingredients;
- preserve the user's quantity note rather than generating a new quantity;
- avoid assigning an ingredient to a preparation unless grounded in the request.

The response must not invent:
- ingredients or ingredient identity;
- numeric ingredient amounts or unit conversions;
- nutrient values, sodium/potassium amounts or calorie totals;
- clinical effects, diagnoses, treatment advice or claims of suitability;
- pantry availability;
- cooking times or temperatures;
- food safety, storage, cooling, refrigeration or reheating instructions.

The validator is a presentation/safety boundary, not a clinical review. It must fail closed on unknown fields, malformed output, unsupported claims and unverified quantities. Do not weaken existing safeguards merely to make model output pass.

### 3.3 Meal-wide ingredient attribution
The service must model the meal-wide list as its own top-level collection. Do not encode the entire list as if it belonged to the first preparation. Do not use UI grouping metadata as a substitute for user-confirmed assignment.

If the existing UI state stores a temporary preparationId for every ingredient, the API adapter must remove that false association when serialising the meal-wide request. A follow-up data-model migration may be required so the UI itself no longer displays a misleading per-preparation count or shopping-list grouping.

## 4. Safety and privacy controls

- External processing remains disabled unless both explicit environment gates and the separate founder approval are present.
- No provider credentials are to be added or enabled in this phase.
- No user meal content is to be sent to a provider during contract development.
- Synthetic fixtures may be used for tests.
- Do not log meal text, ingredients, quantity notes, conversation text, direct identifiers or provider prompts.
- Keep request payloads bounded and use no-store responses.
- Preserve authentication, rate limiting, consent, identifier redaction, sensitive-context rejection, timeout handling and safe provider error messages.
- Provider choice, data retention, privacy terms, costs and Preview activation require a separate decision.

## 5. Eating Outside boundary

Eating Outside is a separate Ahuva destination outside Kitchen Studio. It requires a distinct service contract and prompts for:
1. “I want to eat this” — meal understanding, typical ingredients/preparation, what to expect, questions to ask, informed choice.
2. “Help me choose from a menu” — typed/pasted menu or image input, craving context, shortlist, trade-offs and ordering tips.

Do not route Eating Outside content through the Cooking assistant contract. Do not claim knowledge of a restaurant's actual recipe based only on a dish name. Menu image extraction and external analysis remain unimplemented and disabled until separately approved.

## 6. Test matrix

| Area | Required test |
| --- | --- |
| Legacy retirement | Requests containing intendedUse, lifecycle, servings or portionContext are rejected or explicitly migrated; no lifecycle question is generated. |
| Quantity | Preserve “A medium pot for four; I’ll eat one plate” exactly; accept vague/familiar estimates; do not invent exact values. |
| Meal-wide list | A long unlabelled list is accepted as one collection; no automatic first-preparation assignment. |
| Parsing | Commas, semicolons, newlines, bullets and mixed natural text are accepted where supported. |
| Multiple preparations | Preparation IDs/names remain exact; separate preparations are not merged. |
| Ambiguous attribution | Ambiguous fish/stock/greens/sauce assignment prompts one focused clarification only when material. |
| Ingredient identity | Generic ingredient labels trigger only relevant clarification. |
| Cooking fat | Unknown generic oil/fat asks a concise question; a named fat does not trigger repeat questioning. |
| Amounts | No model-invented numeric ingredient amounts or unit conversions. |
| Health claims | Reject unsupported nutrient figures, cardiovascular outcome claims, diagnoses, treatment advice and dietary suitability claims. |
| Safety | Reject model-generated cooking times/temperatures and food storage/safety claims unless a separately reviewed deterministic source is introduced. |
| Privacy | Sensitive-context rejection, redaction, auth, consent, rate limiting and bounded payload tests remain passing. |
| UI contract | Loading, clarification, ready, error and follow-up states render without losing the user's meal or ingredients. |
| Provider gate | Provider remains disabled when either approval gate is absent, regardless of key presence. |
| Eating Outside | Separate contract and tests; no accidental Cooking endpoint reuse. |

## 7. Current engineering findings (19 December 2026)

Inspection of the existing implementation on the base branch identified:
- `src/app/api/kitchen/assist/route.ts` still contains lifecycle/intendedUse instructions, validates intendedUse and serialises `batchSize` and `eatingAmount` separately.
- The route currently maps meal-wide ingredients through preparation-level arrays. The prompt warns against first-preparation assignment, but the transport shape still creates ambiguity.
- `src/lib/ahuva/cooking-assistant-contract.mjs` requires intendedUse on each preparation response and has strict numeric quantity, nutrient/clinical and food-safety rejection checks.
- `src/components/AhuvaKitchenStudio.tsx` constructs preparation-level ingredient arrays and sends separate batch/eating values even though the UI stores the original conversational quantity note.
- The route has authentication, rate limiting, consent validation, sensitive-context rejection, a fail-closed feature gate, missing-key handling, timeout handling and output normalisation. Preserve these controls.
- The current provider is DeepSeek, but provider activation is not approved. No key configuration or external request has been made by this work.

## 8. Implementation status

- [x] Dedicated working branch created: `feature/ahuva-ai-foundation-v1`.
- [x] Initial implementation plan committed.
- [x] Existing route, client payload, response contract and gate inspected.
- [x] Product and safety requirements consolidated in this specification.
- [ ] New request/response schema implemented and tested.
- [ ] Client payload adapted to the new contract.
- [ ] Provider prompt rewritten and integrated.
- [ ] Automated tests, lint, type-check and build pass on this branch.
- [ ] Notion handover and acceptance checklist updated with commit and test evidence.
- [ ] Separate founder decision on provider, privacy/data processing and Preview activation.
- [ ] Separate Eating Outside service contract and implementation.

## 9. Governance and release

This branch is foundation work only. It does not authorise provider activation, API key changes, external data processing, production deployment, merge or release. Founder review is required after automated validation and before any provider is enabled.


## 10. Implementation update — request/response contract and UI adapter (19 December 2026)

The following code has now been added or updated on `feature/ahuva-ai-foundation-v1`:

- `src/lib/ahuva/cooking-assistant-v2-contract.mjs`
  - Strict request normalisation with allowlisted keys.
  - Explicit meal-wide `mealIngredients` collection with no preparationId.
  - Per-preparation `quantityContext` raw conversational note.
  - Meal-wide clarification context for generic ingredient details and cooking fat.
  - Rejects lifecycle/intended-use, serving/portion, pantry-status and unknown fields.
  - Response normalisation validates preparation identity, exact quantity-context preservation, meal-wide ingredient membership, user-supplied ingredient amounts, one clarification maximum, and existing health/safety boundaries.
  - AI output does not include pantry availability or purchase status.
- `src/lib/ahuva/cooking-assistant-v2-contract.test.mjs`
  - Tests free-form meal-wide ingredient lists, conversational quantity context, retired fields, meal-wide clarification context, response identity, ingredient membership, amount integrity, health claims, cooking times and clarification count.
- `src/app/api/kitchen/assist/route.ts`
  - Uses the V2 request/response contract.
  - Sends the free-form ingredient list as meal-wide data.
  - Sends raw quantity notes without lifecycle fields.
  - Sends generic ingredient/cooking-fat clarification at meal scope.
  - Request body limit raised from 12 KiB to 64 KiB while remaining bounded to support long ingredient lists.
  - Preserves auth, rate limiting, explicit consent, identifier redaction, sensitive-context rejection, provider gate, timeout and safe error handling.
- `src/components/AhuvaKitchenStudio.tsx`
  - Serialises the new request shape.
  - Adds the Cooking AI controls and validated response display to Ahuva's guidance page. Controls remain hidden behind the existing public feature flag; the Preview notice says no data is sent externally while disabled.
  - Clears stale AI output when relevant meal details are edited.
  - Displays ingredients as one meal-wide list, not falsely grouped under the first preparation.
  - Clarification for generic ingredient details/cooking fat is meal-wide.
  - Preserves meal-wide ingredient entries if the user removes the first preparation.
- `src/lib/ahuva/shopping-list.mjs` and its tests
  - The current interim list is flat and meal-wide. It does not falsely claim dish ownership while the AI has not yet returned a validated ingredient-to-preparation association.
  - This is an interim truthfulness safeguard. The earlier desired per-preparation shopping-list grouping remains a product acceptance requirement when and only when the assignment is explicit or reliably established. The AI response-to-workspace mapping for validated dish-level associations remains outstanding.

### Important inspection correction

The earlier UI already contained an assistant request handler and response state, but code inspection found no rendered caller for that handler. A user-facing control and response display have now been added to the guidance page, behind the existing feature flag. This is not evidence of live AI operation: the feature flag and server-side provider gate remain disabled.

### Current verification state

- Draft PR: [#19 — Align Ahuva Cooking AI foundation with approved UX](https://github.com/Babatunmise/persifix/pull/19)
- Latest recorded code commit at this update: `e981b2a4e99b6a3960de6bf61804afc3baeda393` (additional later commits may supersede this SHA).
- Vercel Preview deployment for the branch was queued at last inspection; no successful build result is yet recorded.
- Automated Node test suite, lint, type-check and successful Vercel build are not yet verified.
- Browser/device QA and founder acceptance remain pending.
- Provider activation, credentials, external data processing, merge and Production deployment remain unauthorised.

Do not mark any acceptance criteria passed until the relevant evidence is captured.


## 11. Additional validation and continuity update (19 December 2026)

- Added `.github/workflows/ahuva-foundation-validation.yml` to run the Ahuva Node test suite, ESLint and TypeScript checking on the working branch and draft PR.
- Added a response-contract test for a meal-wide ambiguity that must not be falsely attributed to a preparation.
- Updated the prompt so meal-wide clarifications are top-level; preparation-specific clarifications are attached only to the relevant preparation.
- Deferred cooking plans while a material clarification is unresolved.
- Expanded stale-response invalidation to include meal, ingredient, quantity, clarification, cooking-note and cooking-step edits.
- Created a detailed Notion child page: [Ahuva AI Foundation — Engineering Log](https://app.notion.com/p/43bacb0c9e2c81f6981cf02196037434). This records data contracts, route safeguards, UI behaviour, tests, build history, unresolved work and governance.

### Latest evidence at time of update

- Working branch: `feature/ahuva-ai-foundation-v1`.
- Latest code commit: `7e6e96026c4f0390d49f79129a8b5d2adf6e61f5`.
- Vercel Preview deployment for this commit: `dpl_9GfeGg6R2wrshLJkpE9A7NHxuxci`; state was BUILDING at last check. No successful result yet.
- The prior Vercel build reached successful application compilation but failed TypeScript due to a broad inferred type from the JavaScript contract module. The route now has an explicit TypeScript boundary. The next build is the verification of that correction.
- GitHub Actions run for the new workflow has not yet been observed.
- No automated test suite, lint, type-check, browser QA or founder acceptance is claimed passed.

Continue to record actual evidence, including failures and corrective commits. Do not mark the foundation complete until the outstanding criteria pass.


## 12. CI evidence and lint correction (19 December 2026)

- GitHub Actions run #3, ID `50545745059`, on commit `7e6e96026c4f0390d49f79129a8b5d2adf6e61f5`:
  - Ahuva Node test suite: 204 passed, 0 failed.
  - Repository-wide ESLint failed due to pre-existing unrelated errors in Gym and Home pages, plus three warnings in the changed Kitchen Studio component.
  - TypeScript CI step was skipped after lint failure.
- Corrected the three Ahuva component warnings and narrowed the new workflow's lint scope to the six changed Ahuva source/test files. Unrelated Gym/Home pages were not modified.
- New GitHub Actions run #9, ID `50545871853`, on commit `d51418f38a309a8f63e7cdfb82b6b151c3d6819a`, was queued at last check. It reruns tests, changed-file lint and TypeScript.
- Vercel Preview build for commit `7e6e96026c4f0390d49f79129a8b5d2adf6e61f5` reached READY. Compilation, TypeScript and static page generation passed.
- The latest code after warning cleanup still requires a fresh Vercel build result and completed CI run.

The full test suite pass and the failed repository-wide lint run are both preserved as separate facts. Do not report the entire pipeline as green until the scoped rerun passes.


## 13. Dedicated CI result (19 December 2026)

- GitHub Actions run #9, ID `50545871853`, on commit `d51418f38a309a8f63e7cdfb82b6b151c3d6819a`: **success**.
- Dependency installation: passed.
- Full Ahuva Node test suite: passed.
- ESLint on the changed Ahuva files: passed.
- TypeScript check: passed.
- The earlier repository-wide lint failure remains documented as unrelated baseline errors; the dedicated workflow now scopes lint to the files changed in this workstream.
- After this successful run, two more response-contract tests were added to ensure a preparation-specific clarification exactly matches the top-level question. A fresh run #15, ID `50545961511`, was queued for commit `43fbc5465bd0d4715bbd76af35ce58aef69d3d98`.

Vercel Preview for commit `43fbc5465bd0d4715bbd76af35ce58aef69d3d98` was still building at the time of this entry. Browser/device QA and founder acceptance remain outstanding.


## 14. Latest verification — 19 December 2026

- GitHub Actions run #15, ID `50545961511`, commit `43fbc5465bd0d4715bbd76af35ce58aef69d3d98`: **success**.
  - Full Ahuva test suite passed, including new clarification-consistency tests.
  - Changed-file ESLint passed.
  - TypeScript check passed.
- Vercel Preview deployment `dpl_A96mADbvscqEiJsAnxAKcaSbC2Xj` for the same commit: **READY**.
  - Application compilation passed.
  - TypeScript passed.
  - Static page generation passed.
- Hosted route responded over HTTP, but the returned HTML included a client-side loading shell. Interactive browser behaviour is not yet verified.
- No provider was activated, no API key was changed and no user meal data was sent externally.

The automated foundation checks and Preview build are green for commit `43fbc54`. Browser/device QA, validated ingredient-to-preparation mapping, Eating Outside service implementation, provider approval and founder acceptance remain outstanding.


## Founder milestone and workstream decision — 20 December 2026

### Founder-run Preview result
The founder tested the current Preview with “rice and chicken soup for just yourself” (rice and chicken soup as distinct preparations; ingredients included chicken, blended tomatoes and pepper with onions, salt, curry and thyme). Ahuva asked a clarification and then returned a complete structured response that understood the meal as two preparations and provided coordinated suggestions for both. The founder confirmed that it worked and accepted this as a successful foundational milestone.

**Evidence boundary:** one successful founder-run Preview case only. This does not establish broad reliability, comprehensive browser/device QA, full product acceptance or Production readiness.

### Known quality gap — explicitly deferred
The founder observed that the returned guidance still reads more like generic recipe guidance than cardiovascular-health guidance. This remains a known product-quality gap. Do not describe cardiovascular-health-specific guidance as complete or verified.

### Founder-approved sequence
1. Pause Kitchen Studio refinement. Do not continue modifying or testing Kitchen Studio unless the founder resumes that work.
2. Make Eating Outside the next active workstream. First inspect its current interface and architecture, understand the intended user problem and identify foundational gaps. The existing interface is not evidence that meal analysis, menu OCR or option comparison is connected.
3. After all foundational Ahuva aspects are complete, revisit the current architecture and refine the experience, including cardiovascular-health-specific guidance.

### Governance and release status
- Cooking AI provider integration: one founder-confirmed Preview case passed; broader reliability is not established.
- Kitchen Studio: paused by founder.
- Cardiovascular-health guidance quality: known gap, deferred.
- Eating Outside: next active workstream; foundational implementation and service connection not yet verified.
- Provider gates and existing privacy/safety controls remain in force.
- No merge, Production deployment, broader activation or additional external data-processing scope is authorised by this milestone.


---

## Founder-approved product direction change — 27 December 2026

Kitchen Studio's governing product direction is now a personalised cardiovascular nutrition intelligence workspace, not a cooking-process assistant. The user remains in control of what they cook. Ahuva explains ingredients, quantifies their nutritional contribution using verified data, identifies ingredient interactions, compares the meal with relevant personal requirements, aggregates the complete meal and gives a balanced verdict with optional advice.

### DeepSeek boundary

DeepSeek is the language-understanding and explanation layer only. It may parse free-form meal descriptions and ingredient lists; identify candidate food identities and preparation states with confidence; ask concise clarifying questions when ambiguity materially affects calculations; and explain deterministic nutritional results in plain language.

DeepSeek must not invent food-composition values or household conversions, perform authoritative nutrient arithmetic, invent personal targets or clinical rules, claim exact values where data are incomplete, or independently determine medical suitability.

### Required deterministic services

1. Food identity matching against a versioned, provenance-tracked composition database.
2. Food-specific household-measure conversion (cup/tablespoon/teaspoon/other measure to gram/ml) with preparation-state distinction.
3. Ingredient nutrient calculation.
4. Recipe aggregation and per-serving calculation, with explicit yield/serving assumptions.
5. Personal requirement calculation using validated standards and consented profile data.
6. Cumulative ingredient interaction assessment, including combined sodium from salt, seasoning products and other sources.
7. Safety/uncertainty rules and traceable output validation.

### Target response contract

The eventual structured response should separate meal identity and preparations; confirmed ingredients, quantities, food state and matched food records; ingredient education and standard reference quantities; nutrient estimates with units, sources and confidence; interaction/cumulative nutrient findings; personal target comparison and assumptions; whole-meal totals and per-serving estimates; verdict, strengths, concerns and optional recommendations; and missing data/uncertainty.

This is a target contract, not a claim that the existing API schema supports it. Audit and redesign the current cooking-assistant contract where necessary.

### Safety and privacy

Personal requirements must be consent-based and minimal. A user-stated weight goal is required before weight-loss personalisation; do not infer it from BMI. Do not convert daily nutrient limits into per-meal limits. Apply safeguards for clinical contexts that change dietary advice, including kidney disease and potassium. Never diagnose or advise changing medication. Clinical rules and calculations must be deterministic, evidence-based and reviewed.

### Engineering status

Product direction is founder-approved. Architecture is the target for discovery and implementation planning. Current implementation, nutrition database integration, household conversion coverage, calculations, personalisation and DeepSeek request/response alignment are **NOT YET VERIFIED** against this direction. Next step is a code/data audit and reuse-gap matrix. No provider activation, new data processing, migration, spending, merge or Production deployment is authorised by this decision.
