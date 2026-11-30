# AHUVA — Actionable Meal Improvement
## Product and implementation acceptance specification

**Status:** Approved product direction; implementation requirements  
**Scope:** Existing Ahuva Cooking Studio / Kitchen Studio  
**Approval boundary:** This document authorises specification and implementation planning. It does not authorise merging PR #10, production deployment, database migration, or expansion of external-AI data processing.

---

## 1. Product outcome

Ahuva must do more than assess a meal. It must help the user make the meal they intend to eat healthier, using the ingredients, equipment and circumstances they actually have.

**Product promise:** Ahuva understands what the user wants to cook, identifies practical opportunities to improve it, and explains exactly how to make those improvements without unnecessarily sacrificing the meal's identity, flavour or enjoyment.

Ahuva is a compassionate cooking and heart-health companion—not a calorie tracker, food critic, restrictive diet coach or generic recipe feed.

## 2. Experience principles

1. **Preserve meal intent.** Improve the requested dish rather than replacing it with a different meal. Do not assume the user wants a different recipe.
2. **Work with what is available.** Prioritise confirmed ingredients and equipment. Never write as though an unconfirmed ingredient or appliance is available.
3. **Give executable advice.** Say what to do, with which ingredient or method, when to do it, and briefly why it helps.
4. **Offer realistic fallbacks.** If the preferred ingredient or appliance is unavailable, offer a practical alternative using confirmed resources. If no suitable fallback is known, say so; do not invent one.
5. **Respect the user's level of change.** Support the user's stated intent: cooking help, a health-oriented improvement, or a review. Do not push unnecessary optimisation.
6. **Keep advice proportionate.** Prioritise up to three meaningful actions. Distinguish important food-safety concerns from optional health improvements.
7. **Teach without lecturing.** Briefly explain the reason behind recommendations so users build confidence and cooking knowledge.
8. **Remain globally inclusive.** Recognise diverse cuisines, ingredients, equipment, household practices and food traditions. Do not treat one cuisine as the default or imply that traditional dishes are inherently unhealthy.

## 3. End-to-end workflow

1. The user describes the intended meal or lists ingredients. Either entry route must remain supported.
2. Ahuva builds a structured understanding from explicitly supplied information.
3. Ahuva identifies only material unknowns that could change the assessment or recommendation.
4. Ahuva presents all necessary clarification questions together in one batch (maximum five). Each question offers an explicit “I don't know” response where appropriate.
5. After the user submits that batch, Ahuva completes the review. No second clarification round or generic “continue the conversation” prompt.
6. Ahuva presents a prioritised, actionable cooking directive in a layout usable while preparing food.

Do not ask for details that do not change the advice. Do not ask the user to quantify a routine ingredient merely to collect data if safe, useful guidance can be given from confirmed recipe yield and context.

## 4. Meal understanding: facts, unknowns and inferences

The Meal Intelligence layer must distinguish:

- **Confirmed facts:** explicitly supplied by the user or captured through a clearly labelled, user-confirmed input.
- **Unknowns:** not supplied or not reliably established.
- **Conditional possibilities:** relevant only if a stated condition is true.

A dish name must not be treated as proof of its ingredients, quantities, seasoning formulation, cooking method or regional variant. Ahuva must not turn a plausible recipe convention into a confirmed fact.

Where technically feasible, preserve provenance for meal facts (for example, user-entered ingredient, user-confirmed answer, or structured session field). Do not rely solely on free-form model-generated summaries as the source of truth.

## 5. Resource-aware recommendation logic

For every proposed adjustment:

1. Check whether the required ingredient or equipment is confirmed as available.
2. If available, explain how to use it, including a quantity or timing only when supported.
3. If unavailable, offer an appropriate alternative that is already confirmed as available.
4. If that is unavailable too, provide a safe and realistic fallback using known resources where possible.
5. If availability is unknown and materially affects the recommendation, ask in the single clarification batch or phrase the option conditionally.

Clearly distinguish:
- **Available now:** confirmed resources the user has.
- **Alternative:** a substitute the user has confirmed they can use.
- **Optional future purchase:** something they could obtain later; never a prerequisite for improving the current meal.

Do not present an optional purchase as the default solution.

## 6. Recommendation domains

### A. Ingredient adjustments
Assess relevant ingredients and recommend retaining, reducing, replacing, preparing differently or adding an ingredient when there is a defensible reason.

Recommendations must be specific to the confirmed ingredient and formulation. For example, do not assume curry powder, tomato paste, stock products or sauces contain a meaningful amount of sodium without reliable formulation/label evidence.

### B. Cooking-process adjustments
Assess the actual or intended preparation method, not just the ingredient list. Consider suitable changes to frying, grilling, baking, roasting, steaming, sautéing, oil use, cooking sequence, temperature, preparation and storage.

Do not recommend a method that is incompatible with the user's confirmed equipment. Offer an equipment-aware alternative or fallback. Preserve food quality and cultural character where possible.

### C. Serving and meal-balance adjustments
Consider the complete meal, recipe yield, number of people eating and user's intended portion when supplied. Suggest practical additions or serving changes only when relevant and available, or label them clearly as optional alternatives.

### D. Food safety
Identify relevant unsafe handling, storage or cooking practices and give clear safety-first instructions. Healthier preparation advice must never compromise food safety. For meat and other higher-risk foods, use appropriate evidence-based doneness guidance; do not invent safe temperatures or times.

## 7. Quantity, yield and nutrition integrity

Ahuva must distinguish:
- Total recipe yield.
- Number of people eating.
- User's intended portion.
- Amounts already added.
- Prospective amounts it is recommending.

Never confuse a household batch with one person's serving. Never infer what has already been added from the number of people eating.

Give practical quantities only when the ingredient, recipe context, yield and evidence support them. Do not invent grams, millilitres, teaspoons, nutrient totals, sodium values, calorie values or percentage improvements.

Exact nutrient calculations require appropriately reviewed and licensed food-composition data and deterministic application calculations. Until that capability is implemented and validated, give transparent qualitative guidance and state when a precise calculation cannot be responsibly made.

## 8. Clinical, privacy and safety boundaries

- General meal review is not diagnosis or personalised medical suitability assessment.
- Do not infer a condition, allergy, medication use or clinical restriction.
- Respect explicitly provided dietary restrictions and allergies within the approved safe workflow; escalate or decline to make a suitability claim when necessary information is missing.
- Do not make unsupported claims that a meal or substitution prevents, treats or cures a condition.
- Keep sensitive health context out of the general external-AI meal-review path under the existing screening and approval rules.
- No expansion of third-party data processing, consent scope, provider permissions or retention assumptions is authorised by this specification.
- Preserve existing server-side validation, authentication, rate limiting and privacy controls.

## 9. User-facing output contract

The completed review should render relevant sections only. It must not fill empty sections with generic advice.

Recommended conceptual structure:

```json
{
  "status": "ready",
  "meal_summary": {},
  "confirmed_facts": [],
  "unknowns_or_limitations": [],
  "assessment": {
    "strengths": [],
    "priority_opportunities": []
  },
  "ingredient_adjustments": [
    {
      "ingredient": "",
      "availability_basis": "confirmed | conditional",
      "observation": "",
      "action": "",
      "quantity_or_timing": null,
      "reason": ""
    }
  ],
  "cooking_adjustments": [
    {
      "current_or_intended_method": "",
      "recommended_method": "",
      "equipment_basis": "confirmed | conditional",
      "instructions": "",
      "fallback": null,
      "reason": ""
    }
  ],
  "serving_adjustments": [],
  "food_safety_actions": [],
  "final_cooking_directive": {
    "priority_actions": [],
    "what_to_keep": [],
    "overall_guidance": ""
  },
  "limitations": []
}
```

This is a conceptual contract, not an instruction to blindly add a new API schema or duplicate existing fields. Hephaestus must inspect the current route, types and UI, then evolve the existing contract compatibly where possible. Validate every field server-side and render only validated content.

The final cooking directive must be concise, prioritised and executable. Where possible, order instructions by when they are needed: before cooking, during preparation, during cooking and serving. Omit stages that do not apply.

## 10. Cooking Studio interface requirements

- Keep the experience inside the existing Cooking Studio; do not add another guardian or destination.
- Present the final directive prominently, not buried in a long AI response.
- Make the directive easy to scan while cooking.
- Show ingredient and process recommendations as distinct, understandable actions.
- Clearly mark conditional alternatives so users do not mistake them for available resources.
- Do not show a generic follow-up form after a completed review.
- Preserve the user's ability to choose which suggestions to follow.

## 11. Acceptance tests

The feature is not accepted until automated tests and manual review demonstrate the following:

| Scenario | Required behaviour |
|---|---|
| User names a dish but gives no ingredient list | Do not assume a canonical ingredient list; ask only material questions or keep advice conditional. |
| Ingredient is confirmed available | Recommend a practical use, with supported quantity/timing where possible. |
| Suggested ingredient is not available | Do not prescribe it as though present; use a confirmed alternative or provide a fallback. |
| Equipment is unavailable | Do not recommend a method requiring it as the only path; offer a feasible alternative. |
| Product formulation is unknown | Do not assert its sodium or other nutrient content; ask if material or state the uncertainty. |
| Oil use appears high and quantity is confirmed | Give a proportionate, practical adjustment; do not fabricate nutrient savings. |
| Recipe serves a household | Base batch guidance on the confirmed yield; do not confuse it with the user's portion. |
| Amount already added is unknown | Never infer it. Distinguish prospective guidance from retrospective facts. |
| A safer cooking method is feasible | Explain the process change and preserve food safety and meal identity. |
| Preferred method is unavailable | Offer an equipment-aware alternative based on confirmed resources. |
| Meal is already reasonably balanced | Recognise strengths; do not invent changes to fill the response. |
| Different cuisine or regional variation | Preserve the user's dish and avoid imposing a single cuisine's assumptions. |
| Allergy or sensitive clinical context appears | Apply existing safeguards; do not route sensitive context through an unapproved general AI path. |
| User chooses review-only or cooking help | Respect the requested level of intervention. |
| Clarification is needed | Ask one consolidated batch of no more than five material questions. |
| Clarification batch is submitted | Produce the complete review; do not start a second questioning round. |
| Completed review | Show a clear final cooking directive and no generic continuation form. |
| Unsupported nutrition precision requested | Explain the limitation; do not invent figures. |

## 12. Out of scope for this milestone

- Comprehensive global food-composition database.
- Claims of validated, comprehensive macro- and micronutrient calculation.
- Automated barcode, label or image-based ingredient verification.
- Grocery ordering or mandatory shopping recommendations.
- A new guardian, separate destination or standalone recipe feed.
- Production database migrations or schema changes unless separately proposed, reviewed and approved.
- Production provider activation, deployment or release.

These may be considered as later milestones after validating user value, feasibility, evidence quality and safety.

## 13. Implementation and release gates

1. Hephaestus inspects the current PR #10 implementation, route, types, prompt, clarification contract and Cooking Studio UI before changing code.
2. Hephaestus maps each requirement to existing behaviour, a proposed change and a test. Avoid duplicating existing capabilities.
3. Implement on the existing authorised feature branch unless a technical conflict is reported.
4. Add tests for grounding, resource availability, equipment fallbacks, quantities/yield, cooking-process recommendations, one-batch completion and safety boundaries.
5. Run lint, typecheck, unit/integration tests and production build; report exact results.
6. Verify the Preview deployment reaches READY before requesting founder testing.
7. Conduct real, diverse meal tests and review recommendation quality, usability, accessibility and safety.
8. Report remaining limitations honestly.

**PR #10 remains draft and unmerged. No production deployment, production database change, migration, or external-AI approval expansion is authorised by this document. A separate approval is required for each applicable release gate.**
