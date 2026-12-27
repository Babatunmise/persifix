# Ahuva Kitchen Studio — founder decision addendum (19 December 2026)

**Decision status:** Founder-directed product requirements. This addendum records the latest interaction decisions. It does not claim these requirements are implemented, tested, accepted, or live.

## Governing experience

Ahuva is an intelligent, global kitchen companion. The user should be able to describe what they are cooking in ordinary language. Ahuva should understand the meal as a whole, recognise distinct dishes/preparations where appropriate, and keep the interaction conversational. The complexity belongs inside Ahuva, not in the user's experience.

## Ingredient collection

- Collect the ingredients for the meal in one simple, consolidated interaction, even when the meal contains multiple dishes.
- Do not force the user through a separate ingredient form for each dish.
- Preserve the distinction between dishes internally so guidance can account for each preparation and the meal as a whole.
- Do not silently invent ingredients or treat likely ingredients as confirmed. Make uncertainty visible and ask only when the missing detail materially changes the guidance.

## Minimal-question policy

Ask a question only when the answer could materially change safety or the usefulness of the guidance.

- Do not routinely ask users to quantify ordinary ingredients that can be addressed through practical household-measure education (for example, teaspoons or tablespoons). Instead, explain useful, proportionate practices in the guidance output, using familiar measures where helpful.
- Ask about materially relevant variables such as cooking fat/oil when needed. Phrase questions in everyday language and give recognisable examples (for example: “What do you usually cook with — palm oil, vegetable oil, olive oil, or something else?”). This is an example of plain-language phrasing, not a fixed mandatory script or a recommendation that one oil is universally safe.
- If the user does not know or cannot identify an ingredient, do not guess. Adapt the guidance to the uncertainty and provide safe, practical advice without pretending to know the composition.
- Do not ask for details merely because the system could collect them. Avoid routine quantity, lifecycle, serving, or preparation questionnaires unless a specific answer is necessary.

## Contextual meal and preparation review

Ahuva should understand the meal's typical ingredients and preparation methods as context, without treating a typical recipe as proof of what this user used. Review the user's stated ingredients and methods, then identify realistic changes that could improve heart-health suitability.

All guidance must remain within the user's actual circumstances and available resources:
- Use ingredients, equipment, budget and methods the user has or says are accessible.
- Preserve the meal the user wants to cook, its identity, preferences and practical constraints.
- Offer achievable modifications; do not make healthier guidance depend on unavailable or unaffordable purchases.
- Explain what the user can do differently in plain language. Keep suggestions optional and the user in control.
- Never infer exact amounts, nutrient values, cooking times, temperatures or food-safety assurances without adequate evidence.

## Output expectation

The user describes the meal; Ahuva understands it; it asks only essential questions; it gives concise, practical, contextual guidance on how to prepare that meal more heart-consciously using what the user has. It educates rather than interrogates.

## Engineering and validation implications

These are product requirements to implement and test, not evidence of existing capability:
1. Rework meal understanding so multiple dishes can be recognised while ingredients are collected together.
2. Separate internal meal/preparation structure from the user-facing ingredient collection.
3. Replace routine quantity questioning with education in the guidance output where precise quantities are not necessary.
4. Implement a relevance threshold for clarifying questions, with plain-language prompts for genuinely material unknowns.
5. Ensure unknown oil/fat or other material ingredients lead to cautious, useful guidance rather than fabricated identification.
6. Evaluate preparation methods against the user's stated context and available resources.
7. Add tests for multi-dish meals, low-friction ingredient capture, unnecessary-question suppression, oil/fat uncertainty, household-measure education, global cuisines and affordability/resource constraints.
8. Keep all external AI/provider gates closed. No provider activation, request, secret/configuration change, merge, Production deployment, migration or spending is authorised by this addendum.

## Current implementation status at this decision point

- Existing code branch: `feature/ahuva-kitchen-studio-v2`.
- Draft PR #18 remains unmerged.
- Latest previously recorded source checkpoint: commit `7a6a265d98bca2038b3b592f93b0da2b4bf144c4`; verify the live branch head before engineering work.
- The existing simplified manual path and optional clarification work are prior implementation, but the complete conversational, consolidated multi-dish flow described above has **not been verified as implemented**.
- DeepSeek is not connected for live Ahuva use. Provider approval and data-processing safeguards remain unresolved; do not bypass them.
- Browser/mobile founder review and acceptance remain outstanding. A deployment being READY is not proof that this interaction works end-to-end.

## Required next sequence

1. Recover the current branch head, PR state, source files, CI and Preview status.
2. Map the existing implementation against this addendum; preserve useful work and identify the smallest necessary changes.
3. Propose/implement the interaction refinements on the existing feature branch only.
4. Add automated tests for the cases above and run full CI.
5. Present a current, accessible Preview for founder review when deployment quota permits.
6. Record actual QA results and founder acceptance separately.
7. Keep the GitHub handover, this decision addendum, the Notion master handover and acceptance checklist aligned after material progress.

## Instructions for incoming assistants and agents

Read this addendum together with the Sanctos Master Product & Engineering Handover and Ahuva Kitchen Studio V2 Preview Acceptance Checklist before making changes. Treat this addendum as the latest founder direction for Ahuva's interaction. Do not interpret it as authorisation to activate AI, merge, deploy to Production, spend money or bypass safety/privacy controls. Distinguish product requirements from implemented behaviour and verified results.


## Implementation checkpoint — Kitchen Studio flow revision

**Status: implemented on feature branch; build and founder preview verification pending.**

On 19 December 2026, the Cooking UI was revised to reduce forced intake:
- The ingredient step now uses one meal-level text entry. For multiple preparations, users group each line under the preparation name (for example, `Rice: rice, onions`). Ingredient names remain associated with the preparation the user labels; the interface does not guess which dish an ingredient belongs to.
- The main ingredient transition now proceeds through only the clarification queue that remains relevant, then directly to the meal workspace.
- Routine salt/stock-cube quantity interrogation was removed. Salt guidance is intended for the practical output, not a mandatory quantity questionnaire.
- The workspace no longer sends the user back to a forced batch-size screen to edit details. Optional batch scaling remains a workspace tool.
- Oil/fat clarification remains when the entered ingredient is too generic to identify the cooking fat. The user may remain unsure; Ahuva must not guess.

Code branch: `feature/ahuva-kitchen-studio-v2`. Latest commit at documentation time: `149f24f0d8f7ab6984fde783e54469f516ebc9e9`.

**Not yet verified:** successful Vercel build for the latest commit, automated CI, authenticated mobile/browser flow, and founder acceptance. Earlier intermediate Preview build attempts included a failed build caused by a JSX interpolation typo; that typo was corrected in the subsequent commit. The latest deployment is queued/building and must be checked before presenting it as usable. PR #18 remains draft and unmerged. No Production deployment, merge, DeepSeek activation, or external provider request was made.


## Implementation checkpoint — simplified quantity, guidance and workspace pages (19 December 2026)

**Status: implemented on feature branch; automated validation passed; founder/browser acceptance pending.**

This checkpoint supersedes the earlier note above that optional batch scaling remains a workspace tool.

- Removed the preparation “intended use” / lifecycle question from the active Cooking journey, its UI handlers, and saved-draft data model. The retired lifecycle stage is no longer accepted for new drafts.
- Removed the confusing “Scale your own recipe” workspace panel and its active scaling state/handlers. The user is not asked to scale a recipe.
- Replaced the old batch-only quantity step with two simple per-preparation context fields: the total amount the user is making and the amount they expect to eat. Familiar household descriptions are accepted; estimates are sufficient. This context is saved locally and included in the future assistant request payload.
- After any genuinely material clarification, the flow continues to quantity context and then opens Ahuva’s guidance first.
- Split the former long workspace into separate destinations: **Ahuva’s guidance**, **Ingredients**, **Shopping list**, **Cooking sequence**, and **Cooking notes**. The old technical meal-workspace sidebar is hidden while using these pages. Cooking notes are editable on their own page.
- Removed the AI-disabled placeholder panel from the workspace. This does not mean AI is enabled; external AI remains disabled and no provider request has been made.

**Validation:** latest feature-branch commit at this checkpoint: `37546ed6622b38dc48f6b4d48af05a04f5382650`. GitHub Actions run [#191](https://github.com/Babatunmise/persifix/actions/runs/50541151544) passed the Ahuva test suite, ESLint, TypeScript and Next.js production build. Vercel Preview deployment `dpl_BB62LQvHwSmQYgMrCtgizCBkpiYu` is READY for this commit: https://persifix-hq0gqihg3-babatunmises-projects.vercel.app/kitchen/cooking/short-term .

**Still not verified:** authenticated browser/mobile interaction, visual usability of the five-page navigation, end-to-end relationship between total batch and personal eating amount, and founder acceptance. AI integration remains a later, separately approved step; the current backend assistant contract still needs to be aligned with the new quantity context before AI is enabled. PR #18 remains draft/unmerged. No Production deployment or provider activation occurred.


## Founder refinement — ingredient clarification, conversational quantities and pantry-free substitutions (19 December 2026)

**Status: implemented on the feature branch; final automated validation and browser acceptance pending.**

The founder approved three refinements after reviewing the Preview:

- **Ingredient clarification:** retain focused follow-up questions for generic or materially ambiguous ingredient labels (for example fish, stock, meat, seasoning, vegetables, greens, spices or sauce). Cooking-fat clarification remains when the user only says “oil” or gives another generic fat label. Do not turn this into a routine questionnaire or ask for details that do not materially affect the guidance.
- **One conversational quantity note:** replace two separate amount inputs with one natural-language note per preparation. Example: “A medium pot for four; I’ll eat one plate.” The interface accepts familiar estimates, preserves the raw wording locally, and separates preparation/eating context for the existing internal fields where recognisable.
- **No pantry-status interrogation:** remove the “already have / need to buy” selector from ingredient entry. The shopping page now lists all entered ingredients by preparation. Guidance should explain conditional substitutions: how to use an ingredient the user already has, and what alternative to consider if they are shopping. Do not make a new purchase a prerequisite for improving a meal.

Guidance copy now frames salt/seasoning and cooking-fat suggestions around what the user already has versus what they might choose on a future shop.

**Engineering checkpoint:** code changes are on `feature/ahuva-kitchen-studio-v2`. Latest known code commit: `42628b8e9cec5dbe0e6c29a8db177033cf63c574`. New tests cover conversational quantity parsing, saved-draft compatibility, broader generic-ingredient clarifications and complete ingredient-list output. An intermediate CI run (#204) failed on the quantity parser test's old expected value; the expectation was corrected in a later commit. No CI run has yet been confirmed for the latest code commit, so validation is **pending**, not passed.

The existing external AI/provider gates remain closed. No AI provider request, environment change, PR merge, Production deployment or spend was authorised or performed by this refinement.


### Preview build verification — 19 December 2026

Vercel Preview deployment `dpl_AHWxAtRbaj3JLvyLLRha5sAw4thV` for code commit `42628b8e9cec5dbe0e6c29a8db177033cf63c574` is **READY**. The Next.js production build compiled successfully and TypeScript completed successfully. This does not establish that the Ahuva test suite or ESLint passed. The only confirmed GitHub Actions run for this refinement is intermediate run #204, which failed on the then-outdated expected value in the quantity parser test; that test was corrected in a later commit. No full CI pass has been confirmed for the latest commit. Authenticated browser/mobile testing and founder acceptance remain outstanding.

Preview route: https://persifix-ct2uwdoid-babatunmises-projects.vercel.app/kitchen/cooking/short-term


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


---

# Final founder-approved Kitchen Studio interaction — lean build (27 December 2026)

**Status: FOUNDER-APPROVED FINAL BUILD DIRECTION.** This is the governing user journey for the next Kitchen Studio build. It supersedes the earlier multi-page cooking-workspace and cooking-process interaction proposals. It does not claim implementation, testing, founder acceptance or release.

## Final user journey

1. **“What do you want to cook today?”**
   - User describes the intended meal in ordinary language.
   - AI is active from this first step and understands the meal immediately.
   - It recognises the meal and relevant component dishes/preparations without a prescribed input format.

2. **Available ingredients**
   - User enters the ingredients they have available.
   - Accept natural language, lists and familiar household descriptions.
   - Preserve the user's stated ingredients. Do not silently add inferred ingredients as confirmed.

3. **Necessary clarification only**
   - AI asks only when an unknown could materially change food identity, preparation understanding, safety or the nutrition assessment.
   - If an uncertainty is not material, proceed and disclose it where appropriate.
   - No repetitive questionnaire, unnecessary exact weights or cosmetic questions.

4. **Meal intelligence panel**
   - After clarification, open one polished, visually rich results panel with the reveal/recap quality of Spotify Wrapped.
   - Present ingredient insights, nutritional composition, cardiovascular relevance, meaningful cumulative interactions, whole-meal assessment, strengths/limitations and useful optional recommendations.
   - Make the panel concise, scannable and mobile-first. It is a finished assessment, not another chat screen or a cooking instruction sequence.
   - Spotify Wrapped is a visual/interaction reference only; do not copy its branding or assets.

## Product principle

**AI understands the meal. The user supplies available ingredients. AI clarifies only what matters. Ahuva reveals useful meal intelligence. The user decides.**

Ahuva is a cardiovascular self-care and nutrition intelligence companion in the kitchen — not a recipe director, portion police, cooking-sequence manager or generic chatbot.

## Lean build boundary

- Build only the four-step journey above: meal prompt, ingredient capture, material clarifications, one meal intelligence panel.
- Do not build separate shopping, pantry, recipe-scaling, cooking-notes, cooking-sequence or multi-page workspace features for this final build unless the founder explicitly re-approves them.
- Preserve verified food data, deterministic calculations, provenance, uncertainty and safety requirements from the 27 December product decision.
- AI may interpret free text and explain validated results; it must not invent nutrient values, conversions, calculations or clinical rules.
- Audit current code and data first. Reuse only components that support this final flow and meet accuracy requirements.

## Acceptance criteria

- [ ] Meal can be entered in ordinary language at the first screen.
- [ ] AI meal understanding begins from that first step and produces a useful interpretation.
- [ ] User can enter available ingredients in one low-friction step.
- [ ] AI asks only material clarifying questions and proceeds when remaining uncertainty is non-critical.
- [ ] One complete meal intelligence panel opens after clarification.
- [ ] Numerical nutrition claims are grounded in traceable food data and deterministic calculations.
- [ ] Panel is understandable, visually coherent and useful on mobile.
- [ ] User agency is preserved; no cooking commands or portion policing.
- [ ] End-to-end testing covers normal, uncertain and failure cases.
- [ ] Founder explicitly accepts the tested Preview before release.

## Immediate next action

Complete Phase 1 engineering and product-foundation audit. Produce an evidence-based reuse/gap/replace matrix and present the smallest build sequence. No rebuilding, migrations, provider activation, external data processing, spending, merge or production deployment is authorised by this decision alone.
