# Ahuva AI Foundation — Engineering Plan

Status: Approved to begin foundation alignment; provider activation is not authorised by this document.

Working branch: `feature/ahuva-ai-foundation-v1`
Base: `feature/ahuva-kitchen-studio-v2`

## Objective

Make Ahuva's Cooking assistant contract match the founder-approved experience before enabling an external model. Keep the provider gate closed and do not add or configure secrets in this phase.

## Findings from the current implementation

The existing `src/app/api/kitchen/assist/route.ts` still:
- carries `intendedUse` / lifecycle assumptions in its request and response contract;
- tells the model to ask lifecycle questions for ambiguous multi-occasion use;
- treats `batchSize` as the only quantity context, although the current experience captures one conversational note describing both total preparation and the user's expected amount;
- models ingredients under each preparation, while the UI accepts one free-form whole-meal list and currently anchors parsed entries internally to a preparation;
- contains a prompt rule to preserve separate preparation plans, which must not cause meal-wide ingredients to be falsely attributed to one dish.

The response validator in `src/lib/ahuva/cooking-assistant-contract.mjs` still requires and validates `intendedUse`, and the provider route has a separate fail-closed gate. Eating Outside is currently UI-only and has no connected analysis route.

## Approved product rules to encode

1. Remove intended-use / lifecycle questions and fields from the assistant request, prompt, response and tests. Do not ask whether a meal is short-term, long-term, for today or for multiple days.
2. Accept the user's natural-language quantity context: how much they are making and how much they expect to eat. Preserve the original wording. Do not force exact measurements or prescribe portions.
3. Accept one free-form, meal-wide ingredient list. Do not require dish labels, colons or per-preparation entry.
4. The model may associate ingredients with a preparation only when the relationship is clear from the meal description. Otherwise ask one concise, high-value clarification if the ambiguity materially changes the guidance. Never silently assign the entire list to the first preparation.
5. Give useful, practical guidance for the actual meal and ingredients, respecting cuisine, flavour, budget, equipment and user agency.
6. Do not invent ingredients, ingredient quantities, nutrition figures, clinical outcomes, cooking times, temperatures, pantry availability or food-safety/storage claims.
7. Distinguish user-supplied facts from typical recipe knowledge and uncertain restaurant/meal details.
8. Preserve the existing authentication, rate limiting, explicit consent, sensitive-context rejection, response validation and fail-closed provider gate.
9. Keep Cooking and Eating Outside as separate experiences. Eating Outside needs a separate analysis contract for meal understanding and menu interpretation; do not route restaurant/menu content through the Cooking contract.
10. Do not activate DeepSeek, configure API keys, process real user data or incur provider spend without a separate explicit approval after explaining data handling.

## Implementation sequence

### A. Cooking contract alignment
- Inspect all callers and UI payload construction before changing types.
- Remove lifecycle fields and rules end-to-end.
- Add raw conversational quantity context to the request and validator.
- Introduce an explicit meal-wide ingredient field rather than representing all entries as belonging to the first preparation.
- Update the response schema so meal-wide guidance can refer to the complete meal while preparation-specific guidance remains correctly scoped.
- Ensure clarification is limited to one material question at a time.
- Update unit tests for new accepted payloads and rejected legacy/lifecycle assumptions.

### B. Safety and quality validation
- Test multiple preparations with a single unlabelled ingredient list.
- Test ambiguous ingredient-to-dish assignments.
- Test quantity notes such as “a medium pot for four; I'll eat one plate”.
- Test no quantity, vague quantity and user-provided ingredient amounts.
- Test that model output cannot invent amounts, nutrient values, medical claims, availability, times, temperatures or food-safety advice.
- Test consent, authentication, rate limits and sensitive-context rejection remain fail-closed.

### C. Provider connection (separate approval)
- Keep provider adapter isolated and replaceable.
- Configure credentials only after approval.
- Verify retention/data-use settings and disclose that meal text is sent to the selected provider.
- Start with synthetic test meals; do not send sensitive or clinical information.
- Confirm cost limits, timeout handling, rate limits and error behaviour before enabling Preview access.

### D. Eating Outside (separate implementation)
- Define a separate contract for a meal the user wants and for menu text/photo input.
- Support text menu first; add image extraction only with explicit, tested handling.
- Never claim knowledge of a restaurant's actual recipe when only typical dish knowledge is available.
- Compare options against the user's craving, explain uncertainty and provide practical questions/customisations.
- Keep this feature disabled until its own contract and tests pass.

## Acceptance criteria

- No lifecycle/intended-use question or field remains in the active Cooking assistant flow.
- The quantity note preserves both preparation amount and expected eating amount without enforcing exact units.
- Meal-wide ingredients are not falsely displayed or processed as belonging to the first preparation.
- The assistant can ask one focused clarification when ingredient identity or assignment materially affects advice.
- Tests demonstrate safe, useful advice without invented facts or unsupported health claims.
- External provider gate remains off until separately approved.
- No production deployment, merge or release occurs as part of this foundation work.


## Progress update — 19 December 2026

### Implemented
- V2 Cooking request and response contract created in `src/lib/ahuva/cooking-assistant-v2-contract.mjs`.
- Request schema accepts meal-wide ingredients and raw quantity context, plus meal-wide clarification context.
- Legacy lifecycle/intended-use, portion, serving and pantry fields are rejected.
- Response validator preserves preparation identities and quantity notes, checks ingredient membership and supplied amounts, limits clarification and rejects unsupported health/safety claims.
- Cooking route and system prompt migrated to the V2 contract.
- Frontend payload, AI controls and response display added behind the existing feature flag.
- Ingredient and Shopping List views remain meal-wide and unassigned until a preparation association is explicitly supplied or validated.
- Stale AI output invalidates on relevant meal edits; removing the first preparation preserves the ingredient list.
- Detailed contract/safety specification and Notion Engineering Log created.

### Validation evidence
- GitHub Actions run #3 (commit `7e6e960`): 204 Ahuva tests passed; repository-wide lint failed on unrelated Gym/Home baseline errors and three Kitchen Studio warnings.
- The three Ahuva warnings were removed; workflow lint was narrowed to changed Ahuva files.
- GitHub Actions run #9 (commit `d51418f`): Ahuva tests, changed-file lint and TypeScript all passed.
- Two additional response-contract tests were added afterwards.
- GitHub Actions run #15 (commit `43fbc54`): tests, changed-file lint and TypeScript had all passed their individual steps at last check; final job conclusion was still pending.
- Vercel Preview for commit `7e6e960` reached READY with application compilation, TypeScript and static page generation passing.
- Vercel Preview for commit `43fbc54` was still BUILDING at last check.

### Outstanding
- Confirm final GitHub Actions run #15 conclusion.
- Confirm Vercel build for the latest code reaches READY.
- Browser/device QA on the Preview.
- Implement validated ingredient-to-preparation mapping into the preparation-grouped Shopping List; do not trust the legacy first-preparation anchor.
- Build the separate Eating Outside service contract.
- Obtain separate founder approval for provider choice, data handling/retention, credentials, cost limits and external processing.
- Founder review and acceptance before merge or Production deployment.

### Governance
The provider gate remains closed. No provider key was added or changed. No real meal data was sent externally. Draft PR #19 remains unmerged. No Production deployment is authorised by this plan.


### Latest validation result

GitHub Actions run #15 (`50545961511`) on commit `43fbc5465bd0d4715bbd76af35ce58aef69d3d98` completed successfully:
- Ahuva Node tests: passed, including the new clarification-consistency tests.
- ESLint on changed Ahuva files: passed.
- TypeScript: passed.

Vercel Preview deployment `dpl_A96mADbvscqEiJsAnxAKcaSbC2Xj` for the same commit reached READY. Application compilation, TypeScript and static page generation passed. Interactive browser behaviour remains unverified.

The automated foundation validation is green for commit `43fbc54`. Do not mark the product accepted or release-ready: browser/device QA, ingredient-to-preparation assignment mapping, Eating Outside service implementation, provider approval and founder acceptance remain outstanding.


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
