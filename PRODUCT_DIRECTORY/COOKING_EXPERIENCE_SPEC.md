# Cooking Experience — Ahuva

**Status:** Founder-approved unified Cooking direction updated on 2 December 2026.  
**Scope:** One unified Cooking journey, preparation-level intended-use classification, multi-preparation handling, heart-health assessment, Guidance, batch management, and shared preparation records.  
**Implementation status:** Unified Cooking route and preparation-level lifecycle clarification are authorised for isolated-branch implementation and validation under the 2 December 2026 founder direction recorded in `EXECUTION_AUTHORIZATION_2026-12-01.md`. Database changes, external AI activation, merge, production changes, and deployment remain unauthorised.  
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

## 3. One unified Cooking journey

Cooking has one entry route and one continuous experience. Users describe what they want to prepare; they are never asked to choose between “Short-term Cooking” and “Long-term Cooking”. Those labels are internal planning concepts only and must not appear as separate user-facing modes or destinations.

Ahuva identifies the distinct preparations in the meal, understands their ingredients and context, and asks relevant clarification questions. During clarification, Ahuva determines whether each preparation is intended for one eating occasion or to be kept and eaten across multiple occasions or days. This classification is attached to each preparation independently, not to the entire meal or session.

For example, a meal containing white rice and fish stew may have rice classified for one occasion and stew classified as an extended-use batch. Ahuva should ask about the stew's intended use when that information is not already clear; it should not force the user to classify the whole meal or answer irrelevant questions about every preparation.

Both immediate-use and extended-use preparations use the same Cooking journey, intelligence, cardiovascular purpose, clinical safeguards, low-friction principles, and Guidance philosophy. The user's intended use determines which additional batch, storage, cooling, and food-safety details are relevant.

One session may contain several distinct preparations with different intended-use classifications. Each preparation retains its own ingredients, ingredient uses, amounts, lifecycle intention, batch/yield details where relevant, and assessment.

## 4. Shared meal understanding and multiple preparations

### 4.1 Meal entry

The user describes what they intend to prepare. They may describe the entire eating occasion in one entry, including several dishes, for example: “Jollof rice, vegetable soup and grilled chicken.”

Ahuva must understand the description before asking the user to organise it manually. The description is context, not proof that ingredients are available, selected, or used.

Handle unfamiliar, culturally specific, ambiguous, or vague meal descriptions honestly. Do not pretend to recognise a dish or invent a recipe.

### 4.2 Identify distinct preparations and allow correction

Ahuva identifies the distinct preparations implied by the user's description and makes the interpretation easy to review and correct before continuing.

For example, Ahuva should recognise that chicken might be part of a vegetable soup or a separate grilled preparation. It must not silently decide when the distinction changes ingredient ownership, preparation handling, or nutritional assessment.

Keep this review concise. Do not force an additional confirmation action when the interpretation is clear and the user has an easy way to correct it. Do not make users repeat their original description.

### 4.2.1 AI-led meal decomposition and preparation-specific understanding

The meal-understanding layer must interpret the user's natural-language meal description and identify the distinct preparations that make up the meal before asking detailed clarification questions. This is a core Ahuva capability, not a manual organisation task delegated to the user.

For example, when a user enters **“rice with vegetable soup”**, Ahuva should recognise rice and vegetable soup as two distinct preparations and carry them forward separately. It must not create one combined preparation merely because the user entered both in one sentence.

For each identified preparation, the system must:
- Maintain a separate preparation identity and its own ingredient, seasoning, amount, method, lifecycle-intention, batch, and assessment context.
- Preserve the relationship that the preparations belong to the same meal or eating occasion without merging their records.
- Determine whether intended-use clarification is necessary for that preparation, using the information already supplied and the consequences for subsequent handling.
- Ask about intended use separately where needed. For example, rice may be intended for one occasion while vegetable soup is intended to be eaten across several days. The answer for one preparation must never be copied to another.
- Avoid asking users to classify every preparation when the intention is already clear or the answer would not change the next steps.
- Ask a concise follow-up when the description does not provide enough information to distinguish separate preparations or determine a material preparation boundary.
- Allow the user to correct the decomposition naturally, without requiring them to re-enter the meal.

The AI understanding layer may propose the preparation structure and identify which clarification is relevant; structured application logic must validate and preserve preparation identities, ingredient associations, and explicit user-confirmed lifecycle choices. AI inference is not user confirmation. Never infer that a preparation is intended for extended use from its dish type, cuisine, quantity, or customary practice alone.

This is a required future product capability. It does not authorise activation of DeepSeek or any other external AI provider. Provider integration and activation remain subject to a separate approval gate, with deterministic validation and clinical/safety safeguards retained.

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

## 5. Unified Cooking flow

One Cooking journey supports a single meal, multiple dishes, immediate eating, and extended-use batches. The system determines the relevant preparation lifecycle during clarification rather than asking the user to choose a cooking mode at entry.

The functional sequence is:

1. **Meal entry:** The user describes the complete meal or preparations in their own words.
2. **Preparation understanding:** Ahuva identifies distinct preparations and allows concise correction.
3. **Ingredients and seasonings:** Ingredients are associated with the preparation they belong to; shared ingredients retain independent uses.
4. **Servings and proportions:** Ahuva uses what is already known and asks only when missing context materially affects assessment, safety, or a useful estimate.
5. **Contextual clarification and lifecycle classification:** Ahuva asks only relevant questions. Where intended use is unclear and relevant, it asks whether that preparation is for one occasion or will be kept for multiple occasions/days. The answer classifies that preparation as immediate-use or extended-use.
6. **Preparation-specific batch and safety context:** For extended-use preparations, collect only the additional batch, yield, cooling, storage, handling, and food-safety details needed for safe, useful guidance.
7. **Guidance:** Once enough reliable information is available, Ahuva provides useful heart-health guidance. Guidance follows clarification directly; there is no separate Nutrition Results stage.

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

Clarification presentation (sequential versus grouped questions) remains a separate interaction decision. Regardless of presentation, lifecycle classification must happen within clarification, before Guidance, and must be specific to each relevant preparation.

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

## 8. Preparation lifecycle, batch and food-safety support

Extended-use preparation is a capability within the unified Cooking journey, not a separate route or mode. The lifecycle intention is established per preparation during contextual clarification.

- Ask whether a preparation is intended for one eating occasion or to be kept and eaten across multiple occasions/days only when the intention is not already clear and the answer changes the next steps.
- Do not require the user to classify the entire meal when its preparations have different intended uses.
- Preserve separate ingredient associations, amounts, batch quantities and yields for each preparation.
- Keep servings and batch yield distinct. Do not infer one from the other.
- Assess each preparation individually and assess the combined meal when the user intends to eat preparations together.
- Provide nutrition estimates per preparation and per serving only when the relevant data supports them.
- Coordinate preparation steps across dishes when useful, without imposing an unnecessarily rigid cooking timetable.
- For extended-use preparations, provide relevant cooling, storage, handling, reuse, and food-safety guidance.
- Never guarantee that food is safe for a planned number of days based on age alone. Food type, handling, cooling, storage conditions, and reliable food-safety guidance matter.
- Do not infer that a planned batch was actually prepared. Only user-confirmed prepared food can be offered for saving.
- On confirmation that food was prepared, allow the user to save each relevant preparation with its confirmed details and appropriate batch identity.

The unified journey must remain a heart-health companion experience, not a general meal-prep planner or kitchen inventory manager.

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
2. The user enters one unified Cooking route without choosing a short-term or long-term mode.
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
23. Ahuva classifies intended use independently for relevant preparations during clarification, distinguishing one-occasion use from extended use.
24. Extended-use preparations retain separate batch/yield information and receive cautious, evidence-based cooling, storage, handling and food-safety guidance without guaranteeing safety from age alone.
25. Planned, prepared, saved, and consumed states remain distinct.
26. An unaccepted recommendation is never treated as a confirmed change.
27. Known clinical safety context is handled appropriately, and unresolved high-risk questions are escalated rather than guessed.
28. The experience works across global cuisines and food environments without regional stereotyping.

29. Ahuva's meal-understanding layer identifies distinct preparations from a natural-language multi-dish entry (for example, rice and vegetable soup) without merging them into one preparation.
30. Each identified preparation retains its own ingredient associations, amounts, method, lifecycle intention, batch context, and assessment while remaining linked to the same meal.
31. Intended-use clarification is evaluated independently for each preparation; one preparation may be immediate-use while another is extended-use, and an answer is never copied between them.
32. Ahuva asks only the preparation-specific follow-up questions needed to resolve material uncertainty, and users can correct the preparation structure without re-entering the meal.
33. AI-proposed meal decomposition and inferred intent are not treated as user-confirmed facts; explicit user confirmation is required wherever the structured record or safety decision depends on it.

## 12. Remaining validation and approval gates

This specification consolidates the founder-agreed functional direction. It does not claim that every detailed interaction or acceptance threshold has been validated.

Before product acceptance or release:
- Complete representative end-to-end tests for the unified Cooking journey, including mixed immediate-use and extended-use preparations.
- Validate ingredient/preparation recognition across combined, separate, and mixed meal structures and diverse global cuisines.
- Validate nutritional calculation methods and data provenance with appropriate clinical/nutrition review.
- Validate food-safety guidance for long-term preparation with appropriate expertise.
- Test task completion time, unnecessary questions, correction effort, accessibility, and recovery from incomplete input.
- Resolve any material gap found in testing and obtain founder acceptance of the functional specification.

**Implementation authorisation:** The founder authorised the unified Cooking route and preparation-level lifecycle clarification for isolated-branch implementation and validation on 2 December 2026. This does not authorise database changes, external AI activation, merge, production changes, or deployment. Testing must evaluate the actual user experience, not merely code completion or passing unit tests.


---

# Founder-approved product decision — Ahuva Kitchen Studio becomes cardiovascular nutrition intelligence (27 December 2026)

**Decision status:** Founder-approved product direction. This supersedes the earlier cooking-process assistant direction. It does not claim implementation, testing, founder acceptance of the build, or release.

## Product identity

Ahuva Kitchen Studio is a digital self-care experience: a personalised cardiovascular nutrition intelligence workspace. It helps users understand what goes into the food they intend to prepare, what each ingredient contributes nutritionally, how those contributions relate to cardiovascular health and personal goals, and what the complete meal means for them.

Ahuva is not a recipe director, cooking workflow manager, portion police or autonomous meal planner. The user remains in control of the kitchen. Ahuva informs, explains, evaluates and advises; the user decides.

## Governing experience

1. Meal and ingredient input: user describes the meal and supplies intended ingredients in a low-friction interaction. Preserve multiple dishes/preparations where relevant.
2. Ingredient education: explain relevant nutritional properties and cardiovascular relevance for each ingredient.
3. Standard quantity reference: provide familiar household references where supported (for example, one cup cooked beans or one tablespoon oil), the food-specific gram/ml equivalent and estimated nutrient values.
4. Ingredient interactions: identify meaningful combinations and cumulative contributions, such as sodium from added salt plus sodium-containing seasoning.
5. Personal comparison: compare supplied or estimated quantities with relevant personal targets and goals only where sufficient profile information and validated rules exist.
6. Whole-meal assessment: aggregate ingredients into estimated full-recipe totals and, where yield/servings are known, per-serving values.
7. Verdict and advice: explain strengths, limitations and potential excesses, then offer practical optional adjustments without commanding the user.

## Quantity and personalisation rules

- A standard household measure is a nutritional reference, not a universal recommendation or safe portion.
- Distinguish dry versus cooked foods, variety, edible portion, preparation state, brand/product variation and added ingredients. One cup of dry beans is not equivalent to one cup cooked beans.
- Household conversions must be food-specific and state-specific; never apply a generic cup-to-gram conversion across foods.
- Use the user's actual amount when supplied. If absent, show a clearly labelled reference quantity and disclose that the meal estimate is incomplete. Never silently assume the reference amount was used.
- Nutrient calculations must use matched food-composition records and deterministic code. DeepSeek must not invent values or perform authoritative nutrient arithmetic.
- Personal targets must use documented standards and relevant user context. Weight-management personalisation requires a user-stated/consented goal; BMI alone must never trigger weight loss.
- Do not turn daily nutrient limits into per-meal limits. Explain meal contributions in the context of appropriate daily targets.
- Disclose uncertainty when food identity, quantity, cooking state, yield, serving count or profile data is missing. Ask only material clarifying questions.

## Initial nutritional scope

Prioritise energy, protein, carbohydrates, dietary fibre, total fat, saturated fat, trans fat where available, sodium and potassium. Expand the catalogue as reliable coverage allows. Explain cardiovascular relevance without implying that one ingredient or meal independently determines health outcomes.

## Required architecture

1. Ingredient identity and food-record matching, including preparation state and confidence.
2. Verified food-composition database with source, version, units, provenance and coverage metadata.
3. Household-measure conversion dataset linked to food identity and state.
4. Deterministic nutrient calculation engine for ingredient, recipe-total and per-serving values.
5. Personal requirement engine using validated equations/guidelines, consented goals and safety exclusions.
6. Ingredient interaction and cumulative nutrient assessment (including combined sodium sources).
7. Meal aggregation and verdict engine.
8. DeepSeek language layer for free-text understanding, material clarifications and explanation of validated results.
9. Traceability, uncertainty handling, tests and clinical/safety review.

DeepSeek is not the food database, conversion authority, deterministic calculator or clinical rules engine. It may explain validated outputs but must not fabricate missing values or present estimates as exact.

## Safety, evidence and trust

- Show source/matching confidence and label estimates.
- Never fabricate nutrient values, household conversions, portion limits, clinical effects or food suitability.
- Account for food varieties, brands, seasoning formulations and preparation differences.
- Apply safeguards for contexts that materially change dietary advice (including kidney disease/potassium, pregnancy, frailty, underweight and eating-disorder risk).
- Do not diagnose, replace a clinician/dietitian or advise stopping/changing medication.
- Avoid shame, moralising and guilt-based language.
- Minimise personal data and use only profile fields needed for the requested comparison.

## Product boundary and reuse

This decision governs Kitchen Studio. Eating Out remains a separate user experience, but may later reuse verified ingredient/nutrition and personal-requirement foundations where appropriate. This decision does not approve an Eating Out redesign.

## Status and next step

- Product direction: **FOUNDER-APPROVED — 27 December 2026.**
- Technical architecture: target design for discovery and implementation planning; detailed sources, formulas, clinical rules, schemas and acceptance criteria still require validation.
- Implementation: **NOT YET VERIFIED.** Audit current code, database records, household conversions and DeepSeek integration before deciding what to reuse.
- No code change, migration, provider configuration, external data processing, spending, merge, deployment or release is authorised merely by this product decision.
- Next engineering step: audit the current feature branch and nutrition foundation, produce a reuse/gap matrix, then present a sequenced implementation plan before changing code.

## Supersession

This decision supersedes the 17–19 December 2026 Kitchen Studio direction that positioned Ahuva primarily as a cooking-process companion with cooking sequence, cooking notes and recipe-management workflows. Preserve existing foundations only where they serve the new nutrition-intelligence experience. Reassess legacy workflow acceptance criteria rather than assuming they remain current.
