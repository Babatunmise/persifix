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
