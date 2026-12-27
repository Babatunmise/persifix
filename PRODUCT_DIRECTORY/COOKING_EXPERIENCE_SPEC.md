# Cooking Experience — Ahuva

**Status:** Founder-agreed functional direction consolidated on 1 December 2026.  
**Scope:** Short-term Cooking, Long-term Cooking, multi-preparation handling, heart-health assessment, Guidance, and shared preparation records.  
**Implementation status:** Phase 1 Short-term Cooking implementation is authorised by the founder for isolated-branch implementation and validation only. This specification defines product requirements; the current scope of engineering authority is recorded in `EXECUTION_AUTHORIZATION_2026-12-01.md`. Database changes, external AI activation, merge, production changes, and deployment remain unauthorised.  
**Authority:** This is the current authoritative Cooking experience specification. Where earlier Cooking descriptions in the Product Directory conflict with this document, this document takes precedence. The broader Pantry, Grocery Intelligence, Saved Preparations, and Food History ownership rules in `KITCHEN_STUDIO_INTEGRATION_SPEC.md` remain applicable unless explicitly superseded here.

---

## 1. Product identity and governing purpose

**Ahuva is a Heart Health Guardian that works through the user's cooking experience. She is not a recipe assistant, general kitchen manager, or cooking tutor.**

Heart health is the purpose; cooking is the environment.

Ahuva helps people understand the cardiovascular implications of the meal they intend to prepare and make practical, evidence-based improvements while preserving the meal they want to enjoy.

Her work should:
- Understand the user's intended meal and the preparations that make it up.
- Assess relevant cardiovascular considerations using confirmed information and reliable evidence.
- Recognise what is already supportive; do not manufacture a problem or recommend change for its own sake.
- Offer realistic, proportionate ways to improve the meal where a meaningful opportunity exists.
- Explain what to change, why it matters, and how to make the change.
- Preserve the user's food culture, flavour, preferences, practical circumstances, and control.
- Be clinically careful, transparent about uncertainty, and appropriately escalate questions requiring individual clinical judgement.

Ingredient organisation, preparation recognition, quantity clarification, and cooking-stage prompts are supporting capabilities. They exist to make Ahuva's heart-health guidance accurate and useful; they are not the product's purpose.

Ahuva must not become a recipe feed, calorie tracker, restrictive diet tool, generic meal planner, or long cooking questionnaire. Do not provide general cooking instructions unrelated to cardiovascular benefit unless the user explicitly asks for them.

## 2. Non-negotiable experience standard: simple, direct, low-friction

Users should not spend 30 minutes answering questions before they can start cooking.

- Get the user to useful heart-health guidance quickly.
- Reuse relevant information already supplied or reliably available with consent.
- Ask only for missing information that could materially change cardiovascular assessment, safety, or practical guidance.
- Do not ask a question merely because a field exists or because a workflow normally collects it.
- Do not make number of people, servings, batch yield, or exact ingredient quantities mandatory by default.
- Do not require users to calculate unfamiliar measurements.
- Accept everyday descriptions and allow “I don't know” where a detail is genuinely useful but unavailable.
- If information is insufficient for a precise estimate, give the useful guidance that is supported and explain the limitation. Do not block the user or invent precision.
- Avoid repeated confirmations, repeated questions, unnecessary pages, and exhaustive ingredient catalogues.
- Complexity in a meal may justify a little more clarification, but not a generic interrogation.

**Decision test for every question:** Could the answer meaningfully change the cardiovascular assessment, a safety decision, or practical guidance? If not, do not ask.

Unnecessary questions and delays are product failures, not evidence of thoroughness.

## 3. Cooking entry: two distinct user journeys

At the start of Cooking, the user chooses the journey that matches their intention:

1. **Short-term Cooking** — preparing food for now or a near-term eating occasion.
2. **Long-term Cooking** — preparing a larger batch intended to provide food across multiple meals or days.

These are distinct entry journeys, not an advanced setting hidden inside one generic workflow. The choice should be immediately understandable so the user can select the right path without explanation-heavy onboarding.

Both journeys use the same Ahuva intelligence, cardiovascular purpose, clinical safeguards, low-friction principles, and Guidance philosophy. Their information needs differ because the intended use and batch context differ.

A single cooking session may contain multiple distinct preparations. Long-term Cooking explicitly supports several different dishes prepared within the same session. Short-term Cooking also supports a complete eating occasion made up of several distinct preparations.

## 4. Shared meal understanding and multiple preparations

### 4.1 Meal entry

The user describes what they intend to prepare. They may describe the entire eating occasion in one entry, including several dishes, for example: “Jollof rice, vegetable soup and grilled chicken.”

Ahuva must understand the description before asking the user to organise it manually. The description is context, not proof that ingredients are available, selected, or used.

Handle unfamiliar, culturally specific, ambiguous, or vague meal descriptions honestly. Do not pretend to recognise a dish or invent a recipe.

### 4.2 Identify distinct preparations and allow correction

Ahuva identifies the distinct preparations implied by the user's description and makes the interpretation easy to review and correct before continuing.

For example, Ahuva should recognise that chicken might be part of a vegetable soup or a separate grilled preparation. It must not silently decide when the distinction changes ingredient ownership, preparation handling, or nutritional assessment.

Keep this review concise. Do not force an additional confirmation action when the interpretation is clear and the user has an easy way to correct it. Do not make users repeat their original description.

### 4.3 Keep each preparation distinct

Each distinct preparation has its own:
- Food/preparation identity.
- Ingredient and seasoning selection.
- Relevant quantity or proportion information, where known or necessary.
- Preparation method, where it materially changes cardiovascular assessment.
- Batch/yield context, where relevant.
- Nutritional assessment and confidence.

Ingredients must remain associated with the preparation in which they are intended to be used. Do not merge separate dishes or split a combined preparation incorrectly.

The same ingredient may appear in more than one preparation. Track each use separately so the system does not assign all of that ingredient to one dish or accidentally merge quantities.

Where possible, make it easy for the user to specify multiple uses and their respective quantities in one simple interaction rather than forcing the ingredient to be entered repeatedly. The quantities and preparation associations must nevertheless remain distinct. Selecting an ingredient for one preparation does not imply that it is selected for another.

### 4.4 Ingredient suggestions and selection

For each identified preparation, Ahuva offers a concise, relevant set of likely ingredients and seasonings, organised under that preparation.

- Suggestions should reflect the described meal and recognised variations, not a single canonical recipe.
- Use **Common ingredients** and **Other options** where useful to make the choices understandable without overwhelming the user.
- The user can select suggestions, enter missing ingredients, or reject suggestions.
- A suggestion is not a confirmed ingredient. Preserve the distinction between suggested, selected, and later confirmed as actually used.
- Preserve the meal's identity, flavour, and cuisine. Do not turn ingredient selection into unsolicited recipe generation.
- If the preparation is not understood well enough to make useful suggestions, ask for a brief explanation rather than fabricate one.

## 5. Short-term Cooking flow

Short-term Cooking supports the user's intended meal for now or a near-term eating occasion. One meal may contain several preparations.

The functional sequence is:

1. **Meal entry:** The user describes the complete meal or eating occasion.
2. **Preparation understanding:** Ahuva identifies its distinct preparations and allows concise correction.
3. **Ingredients and seasonings:** The user selects, adds, or rejects suggestions separately for each preparation.
4. **Servings and proportions:** Ahuva uses what is already known. It asks for a serving, amount, or proportion only when the missing information materially affects cardiovascular assessment, safety, or a useful estimate. This is not a mandatory measurement questionnaire.
5. **Cardiovascular clarification:** Ahuva asks only necessary, meal-specific questions that could change the cardiovascular assessment or practical guidance.
6. **Guidance:** Once enough reliable information is available, Ahuva provides useful heart-health guidance. Guidance follows clarification directly; there is no separate Nutrition Results stage.

### 5.1 Servings and proportions — minimal by default

Do not automatically ask how many people will eat, how many servings the user intends, or how much of every preparation they are making.

Do not infer batch quantity from the number of people or infer number of servings from a batch quantity. Equally, do not require either fact when it is not needed.

Use existing information and reasonable, clearly stated assumptions only where appropriate. Ask for a quantity or serving detail only if it could materially change the assessment or recommendation. Use familiar measures and allow the user to continue when they do not know.

Ahuva may still provide a useful qualitative assessment when exact quantities are unavailable. Nutrition estimates must be limited to what the available information supports.

## 6. Cardiovascular clarification

Clarification exists only to obtain missing information that can affect the meal's cardiovascular assessment, safety, or practical cardiovascular guidance.

Potentially relevant factors include:
- Sodium sources, including salt, stock products, sauces, seasonings, and other ingredients where relevant.
- Cooking fats and fat quality.
- Processed meat and other ingredients with meaningful cardiovascular implications.
- Preparation methods that materially change nutritional characteristics.
- Ingredient quantities or proportions when they materially affect the assessment.
- Portion context when it changes the practical advice.

This is not a mandatory checklist. Ahuva must assess the actual meal and what the user has already provided.

Before asking, internally establish:
1. What cardiovascular or safety factor does this question address?
2. Could the answer change the assessment or guidance?
3. Is the information already known or reliably available?
4. Is asking worth the user's time?

Use plain, direct language and simple controls or examples where helpful. Do not make users perform nutrition calculations. Do not ask retrospective questions as though the meal has already been cooked. If the user does not know, preserve that uncertainty and proceed as far as safely possible.

The founder has not selected whether any necessary clarification should appear all at once or sequentially. Do not treat either presentation as approved by this specification.

## 7. Guidance — the heart-health value

Guidance is the point at which Ahuva delivers the value of the experience. It must not read like a medical report or a generic recipe.

The two primary areas are:

### 7.1 Understand my meal

Explain, concisely and in plain language:
- What the meal and its individual preparations contribute nutritionally, based on available information.
- The cardiovascular relevance of those contributions.
- What is already supportive and worth keeping.
- Any meaningful concerns that are actually supported by the information.
- Nutrition estimates where the data is sufficient.

Assess individual preparations separately and the combined meal as appropriate. Do not treat an entire batch as one serving.

### 7.2 How can I make it better?

Offer practical, proportionate improvements where they can make a meaningful difference.

Every recommendation should explain:
- **What** to change.
- **Why** it matters for heart health.
- **How** to make the change in this meal.

Preserve the intended dish, flavour, cuisine, and user's control. Do not recommend pointless substitutions, inaccessible or expensive default ingredients, unrealistic quantities, unnecessary restrictions, or changes that offer no meaningful benefit. If the meal is already a suitable choice, say so.

Both areas should be concise, organised, and scannable. They may reveal more detail when the user wants it, but should not become long pages of text.

### 7.3 Nutrition estimates and uncertainty

Nutrition estimates must be based only on information that is confirmed or clearly identified as estimated: ingredients and variants, quantities where provided, preparation method, batch/yield context where known, and servings/portion context where known.

- Do not invent missing quantities, nutrient values, sodium amounts, or false precision.
- Distinguish estimates from verified product or laboratory data.
- Give per-preparation, combined-meal, or per-serving estimates only when the available information supports that calculation.
- If an estimate is incomplete or too uncertain to be useful, say what is missing and provide the supported qualitative guidance instead.
- Do not force the user to supply exact measurements merely to populate a nutrition panel.

### 7.4 Cooking-stage heart-health directives

Ahuva may provide simple, timely directives during preparation when they help the user apply an agreed heart-health improvement.

- Directives must relate to a relevant cardiovascular benefit or safety consideration.
- Present them at the moment they are useful, not as a long generic list before cooking begins.
- Keep them short, actionable, and proportionate.
- Do not interrupt the user unnecessarily or turn Ahuva into a general cooking instructor.
- Do not assume the user followed a recommendation. Reflect a change in later estimates or guidance only after it is confirmed.

### 7.5 User choice and adaptation

Recommendations are optional. The user may accept, reject, or ignore each one without pressure. Ahuva should adapt subsequent guidance to confirmed choices. An unaccepted or unconfirmed recommendation must never be treated as an ingredient or preparation fact.

## 8. Long-term Cooking flow

Long-term Cooking supports preparation of larger batches intended for multiple meals or days. One session may contain several different preparations, each with independent ingredients, quantities, yield, and nutritional assessment.

It uses the shared meal-understanding and ingredient-association rules above, with these additional requirements:

- Establish the long-term intention at entry, without making the user complete a lengthy setup.
- Support multiple distinct dishes in one session.
- Keep each preparation's ingredient associations and batch quantity/yield separate.
- Keep servings and batch yield distinct. Do not infer one from the other.
- Assess each preparation individually and assess the combined meal when the user intends to eat them together.
- Provide nutrition estimates per preparation and per serving only when the relevant data supports them.
- Coordinate preparation steps across dishes when useful, without imposing an unnecessarily rigid cooking timetable.
- Provide relevant cooling, storage, handling, and food-safety guidance.
- Never guarantee that food is safe for a planned number of days based on age alone. Food type, handling, cooling, storage conditions, and reliable food-safety guidance matter.
- Do not infer that a planned batch was actually prepared. Only user-confirmed prepared food can be offered for saving.
- On confirmation that food was prepared, allow the user to save each relevant preparation with its confirmed details and appropriate batch identity.

The long-term flow must retain the same heart-health purpose and low-friction standard. It is not a general meal-prep planner or kitchen inventory manager.

## 9. Shared records and boundaries

The existing ownership and state rules in `KITCHEN_STUDIO_INTEGRATION_SPEC.md` continue to apply.

In particular:
- Planned ingredients are not proof of ingredients actually used.
- Selecting a Pantry ingredient does not deduct it from Pantry.
- A planned Cooking session is not a prepared meal.
- A prepared batch is not proof of consumption.
- A saved preparation is not proof that it was eaten.
- Consumption is a separate, optional, user-confirmed event.
- Consuming part of a batch does not mark the batch Finished.
- Finished and Discarded remain distinct user-confirmed outcomes.
- Use confirmed Available Saved Preparations to reduce repeated entry, without assuming their current quantity, freshness, or safety.
- Preserve source, confirmation state, time, uncertainty, and corrections. Do not invent missing information.

## 10. Clinical, safety, privacy, and global requirements

- Apply evidence-based cardiovascular nutrition guidance and appropriate clinical safeguards.
- Use personal health context only when relevant, available, and appropriately consented.
- Do not infer diagnoses, medications, allergies, restrictions, or individual clinical needs.
- Do not present general nutrition guidance as a personalised medical prescription.
- Do not make treatment claims or promise a clinical outcome.
- Account for known allergies, restrictions, and material medication–food or condition–food safety concerns.
- If a serious or unresolved clinical safety concern exists, do not improvise; explain the uncertainty and recommend appropriate professional advice.
- Preserve privacy and share only information needed for the task.
- Support global cuisines, ingredient names, food environments, measurement conventions, and practical access. Do not default to a single region or cuisine.
- Never shame, moralise, or imply that one meal determines a person's health.

## 11. Functional acceptance criteria

The Cooking experience is not ready for product acceptance or release until representative tests demonstrate that:

1. Ahuva is experienced and behaves as a Heart Health Guardian, not a recipe assistant or general kitchen manager.
2. The user can choose Short-term or Long-term Cooking through clear, distinct entry journeys.
3. A user can describe a complete eating occasion containing multiple preparations in one meal entry.
4. Ahuva identifies distinct preparations accurately and lets the user correct misunderstandings without a burdensome confirmation step.
5. Ingredient suggestions and selections remain associated with the correct preparation.
6. A combined preparation is not incorrectly split, and separate preparations are not incorrectly merged.
7. The same ingredient can be used in multiple preparations without its uses or quantities being merged.
8. The user can specify shared-ingredient uses without being forced through repetitive duplicate entry when one simple interaction can capture them distinctly.
9. Suggestions remain unconfirmed until the user selects or enters them.
10. Unfamiliar or ambiguous meals are handled honestly rather than with invented recipes or ingredients.
11. Number of people, servings, batch yield, and exact ingredient quantities are not mandatory by default.
12. Ahuva asks for a quantity or serving detail only when it could materially change assessment, safety, or useful guidance.
13. Ahuva does not repeat known information or ask questions that do not change cardiovascular assessment or practical guidance.
14. Users can say they do not know a relevant detail and continue without fabricated data.
15. Users reach useful guidance without a long questionnaire or avoidable delay.
16. Clarification is cardiovascular- and safety-led, not a generic recipe interview.
17. Guidance explains what is already supportive and does not manufacture problems.
18. Each recommendation explains what to change, why it matters, and how to do it.
19. Recommendations are realistic, proportionate, culturally adaptable, and preserve user choice.
20. Nutrition estimates use only supported information, distinguish estimates from confirmed data, and avoid false precision.
21. Preparations are assessed individually and as a combined meal where appropriate; a batch is not treated as one serving.
22. Cooking-stage directives are timely, short, relevant, and not generic cooking instruction.
23. Long-term Cooking supports multiple different preparations with separate batch/yield information.
24. Long-term Cooking provides cautious, evidence-based storage and food-safety guidance without guaranteeing safety from age alone.
25. Planned, prepared, saved, and consumed states remain distinct.
26. An unaccepted recommendation is never treated as a confirmed change.
27. Known clinical safety context is handled appropriately, and unresolved high-risk questions are escalated rather than guessed.
28. The experience works across global cuisines and food environments without regional stereotyping.

## 12. Remaining validation and approval gates

This specification consolidates the founder-agreed functional direction. It does not claim that every detailed interaction or acceptance threshold has been validated.

Before product acceptance or release:
- Complete representative end-to-end tests for both journeys.
- Validate ingredient/preparation recognition across combined, separate, and mixed meal structures and diverse global cuisines.
- Validate nutritional calculation methods and data provenance with appropriate clinical/nutrition review.
- Validate food-safety guidance for long-term preparation with appropriate expertise.
- Test task completion time, unnecessary questions, correction effort, accessibility, and recovery from incomplete input.
- Resolve any material gap found in testing and obtain founder acceptance of the functional specification.

**Implementation authorisation:** The founder explicitly authorised Phase 1 Short-term Cooking implementation on 1 December 2026. Engineering may proceed on the isolated feature branch against this specification. This does not authorise database changes, external AI activation, merge, production changes, or deployment. Testing must evaluate the actual user experience, not merely code completion or passing unit tests.


## Founder product clarification — Kitchen Studio as informed meal consultation (27 December 2026)

**Decision status: Founder-agreed product direction; detailed experience design pending.** This clarification supersedes conflicting requirements in this specification that make proactive improvement recommendations, cooking-stage directives, portion guidance, or meal correction the primary value of Kitchen Studio. It does not authorise implementation. The founder will complete a further experience review before interaction design or engineering changes are approved.

### Core promise

Kitchen Studio is an informed meal-preparation consultation. The user brings a meal and its ingredients; Ahuva helps the user understand what goes into that meal, what the ingredients contribute, and the relevant implications for cardiovascular health. Ahuva should feel like a knowledgeable consultant who helps the user discover useful facts while they prepare food.

### User-led flow (product logic, not final UI)

1. User describes the meal and provides the ingredients.
2. Ahuva understands the meal, ingredient roles and preparation context.
3. Ahuva explains meaningful ingredient contributions and cardiovascular relevance.
4. Ahuva surfaces concise, useful, evidence-grounded facts and explains why they matter.
5. User decides whether to act on the information. No action or meal change is required to complete the consultation.

### Behavioural requirements

- Inform rather than command. Ahuva does not direct, police, shame, or take control of the user's meal.
- Do not presume the user wants to improve, replace, reduce, remove, or optimise an ingredient. Do not make recommendations the default endpoint.
- The primary output is understanding: what is present, what it contributes, what is relevant to cardiovascular health, and what is known or uncertain.
- Explain facts in the context of the whole meal and its preparation. Avoid disconnected ingredient definitions and generic health lectures.
- Prioritise meaningful discoveries over exhaustive nutrient dumps. Keep the information digestible and useful at the moment of meal preparation.
- Explain the reasoning and cardiovascular connection in plain language. Distinguish evidence, estimates, general associations, and unknowns.
- Never invent nutrient amounts, ingredient quantities, health effects, clinical conclusions, or source-backed facts. Preserve uncertainty explicitly.
- Ask only a necessary clarification when ambiguity materially changes the explanation. Do not create a staged questionnaire for its own sake.
- Optional alternatives may be discussed when the user asks or when they are clearly useful to understanding a choice; present them as information, never as instructions or requirements.
- The user retains control over the ingredients, preparation, amount, taste, culture, budget, and final meal.
- Do not imply that a single meal determines a person's cardiovascular health or present general information as an individual medical prescription.

### Superseded emphasis

The earlier sections titled “How can I make it better?” and “Cooking-stage heart-health directives” should no longer be interpreted as mandatory primary outputs. They are not approved as default behaviours. Any future optional comparison or alternative must remain subordinate to the informational consultation and requires experience design review. The previous functional acceptance criteria must be read in light of this clarification; criteria that require Ahuva to recommend changes or issue directives are pending revision, not implementation instructions.

### Design and implementation boundary

This is a product-principle update only. The consultant-like tone, conversational pattern, screen structure, information hierarchy, fact presentation, source/citation treatment, and detailed acceptance criteria remain to be designed with the founder. Do not change UI, code, AI prompts, backend, data model, provider activation, or deployment until the founder returns with further direction and approves the revised scope.
