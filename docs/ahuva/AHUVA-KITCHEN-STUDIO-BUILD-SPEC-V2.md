> **Implementation update (17 December 2026):** The lean path is implemented in the existing Kitchen Studio component: manual meal → ingredients → workspace. AI meal interpretation, when enabled and approved, goes to ingredients unless a genuine ambiguity needs review. Ingredient clarification is no longer a mandatory checkpoint. Preparation reconciliation preserves existing ingredient and workspace data for preparations that still match by name and removes orphaned data for removed preparations. Restored drafts from retired clarification/lifecycle/quantity stages open the workspace. Latest CI run [#169](https://github.com/Babatunmise/persifix/actions/runs/50089824728) passed Ahuva tests, ESLint, TypeScript and production build on `b5d7685de8d1c33e254b84808e33862d4cc6d2c5`. Browser/mobile QA and founder acceptance remain outstanding. No AI provider was activated and no deployment or merge occurred.

> **Founder decision — current governing direction (17 December 2026):** Ahuva is a global cooking companion, not a country-specific recipe product or recipe database. The core flow is simple: the user describes the meal, provides the ingredients, Ahuva understands both in context, offers practical optional improvements, and helps with preparation. Do not force lifecycle, batch-size, or ingredient-clarification questionnaires before the user can reach the workspace. Ask only when a missing detail materially changes the guidance. Keep batch scaling and preparation details optional tools. Preserve the meal's identity and the user's preferences. No cuisine selector, recipe catalogue, regional dataset, or external recipe API is required for this core experience. This decision supersedes any earlier staged journey in this document that conflicts with it.

# Ahuva Kitchen Studio — Build Specification V2

**Status:** Founder-approved product direction; implementation not yet authorised by this document alone  
**Product:** Sanctos → My Sanctos → Ahuva → Kitchen Studio  
**Repository:** `Babatunmise/persifix`  
**Working implementation branch:** `ahuva/phase-1-short-term-cooking`  
**Document purpose:** Authoritative continuity record for future chats, product decisions and engineering work  
**Commercial constraint:** Bootstrapped. No new paid subscriptions, upgrades, trials, or recurring services without explicit founder approval.

> **Continuity rule:** Read this document before proposing changes to Ahuva Kitchen Studio. It captures the current agreed direction. Do not restart discovery, revert to an older flow, or treat historical proposals as current decisions unless the founder explicitly changes direction.

---

## 1. Executive product definition

Ahuva is the food and consumption companion inside Sanctos. It helps people make better everyday decisions about what they consume and how they prepare it.

Kitchen Studio is Ahuva's cooking environment. It helps a person make the meal they already want to eat better through practical ingredient choices, quantities, substitutions and cooking guidance.

**Core principle: Ahuva is a guardian of the meal, not a director of the eater.**

Ahuva does not take control of what the user wants to eat, shame them, impose rigid portions or turn cooking into a clinical consultation. It understands the user's intention, works with their appetite and desired quantity, then helps improve the meal at the ingredient and preparation level.

Working expression: **Your meal, made better.**

## 2. Product experience principles

1. **Understand before advising.** Identify the meal and intended preparation before suggesting changes.
2. **Respect the user's meal.** Preserve its identity, cultural context, taste and preferred cooking style wherever practical.
3. **Respect appetite and satisfaction.** Understand how much the user wants to prepare and eat. Do not make portion enforcement the centre of the experience.
4. **Improve at the source.** Help users choose better ingredients, proportions, cooking fats, seasonings and substitutions, including what to buy next time.
5. **Be practical.** Give usable quantities and instructions, not vague advice such as “eat healthier”.
6. **Ask progressively.** Ask only the next necessary question, naturally and one at a time. Do not front-load a long form.
7. **Keep the user in control.** Recommendations are optional; the user confirms decisions.
8. **No guilt or moralising.** Do not label foods or people as good, bad, disciplined or undisciplined.
9. **Be truthful.** Never invent ingredients, quantities, nutrient values, food safety assurances or clinical benefits.
10. **Make the workspace useful.** The user should not need to search a long chat transcript to find the current ingredient list, measurements or cooking steps.

## 3. Agreed core journey

The experience is conversational, progressive and stateful.

1. **Meal intention:** The user says what they want to cook or eat, in their own words.
2. **Meal understanding:** Ahuva identifies the likely meal and preparation. If ambiguous in a way that changes the advice, it asks a concise clarifying question.
3. **Ingredients:** Ahuva asks what ingredients the user has or intends to use. It must distinguish confirmed ingredients from suggested additions.
4. **Context and quantity:** Ahuva learns the relevant preparation details and how much the user wants to make/eat. It asks only for details that affect the next recommendation.
5. **Ingredient guidance:** Ahuva proposes practical quantities for relevant ingredients, scaled to the user's intended preparation, and explains important choices.
6. **Meal improvement:** Ahuva identifies useful improvements or substitutions while preserving taste, satisfaction and meal identity. It distinguishes essential safety constraints from optional improvements.
7. **Cooking guidance:** Ahuva presents a clear ingredient list and practical preparation steps. The user can ask for more detail when needed.
8. **Shopping clarity:** Clearly identify optional ingredients or substitutions the user does not currently have, so the user can use the guidance when shopping.

The interaction should feel like a capable cooking companion guiding a real cooking session, not a rigid multi-page wizard.

## 4. The Kitchen Studio workspace

**Product requirement:** This must feel like a digital cooking workspace, not merely a chatbot.

Conversation drives the experience; the workspace organises it. The interface should progressively maintain a structured, glanceable meal workspace as information is confirmed.

The workspace should be able to show:

- Meal name and selected preparation.
- User's intended cooking method and desired quantity.
- Confirmed ingredients and their quantities.
- Suggested additions and substitutions, visibly separate from confirmed ingredients.
- Clarifications still needed, if any.
- A concise summary of recommended improvements and why they matter.
- Items the user may need to buy.
- Cooking steps and relevant timings, when requested or useful.

The user should be able to correct a meal detail or ingredient without restarting the whole session. Do not build a complex workspace framework before the smallest useful experience works. On mobile, prioritise a clear current conversation and a compact, easy-to-open meal summary.

## 5. Quantity and portion philosophy

Ahuva must understand quantity, but quantity guidance serves the meal rather than policing the eater.

- Ask how much the user intends to prepare when this is needed to calculate ingredient amounts.
- Where relevant, ask how much they personally intend to eat, without making this a mandatory calorie or portion-control step.
- Calculate and explain ingredient amounts in practical units the user can use.
- Scale ingredients consistently when the intended batch size changes.
- Do not silently assume serving counts or invent measurements.
- Do not impose a prescribed portion as the primary health intervention.
- Where total quantity materially affects a nutritional consideration, explain the trade-off neutrally and honestly.
- Preserve the user's freedom to decide what and how much to eat.

## 6. Ingredient improvement philosophy

Ingredient-level improvements are central to Ahuva's value.

Potential areas include:

- Cooking fats: type, amount and practical alternatives.
- Salt and sodium sources: identify where relevant, including seasoning mixes, stock cubes, sauces and packaged ingredients.
- Added sugar and sweetness: identify sources and practical ways to adjust.
- Ingredient proportions and balance.
- Vegetable, legume, whole-grain or other useful additions where appropriate to the meal.
- Preparation method and cooking technique.
- Substitutions that preserve the dish's intended role, taste and texture.

Recommendations must be culturally aware, affordable where possible and realistic for the user's location and food availability. Do not assume a Western pantry or require expensive specialty products. Do not recommend a substitution unless Ahuva understands the ingredient's identity and functional role sufficiently.

Every recommendation should make clear:
- What to change.
- A practical amount or method, when supportable.
- Why the change may help.
- Whether it is optional or necessary.
- What trade-off in taste, texture, convenience or cost may result.

## 7. AI and deterministic architecture

Use the simplest architecture that can deliver the experience reliably. Avoid unnecessary services, abstractions and duplicated orchestration.

**AI is appropriate for:**
- Understanding natural-language meal descriptions.
- Resolving meal/preparation ambiguity through concise follow-up questions.
- Interpreting ingredient descriptions and cooking context.
- Producing clear, contextual explanations and cooking instructions.
- Suggesting ingredient improvements where supported by reliable rules and evidence.

**Deterministic application logic must own:**
- Request validation, authentication and rate limits.
- Session state and confirmed-versus-suggested ingredient status.
- Quantity scaling and unit conversion.
- Ingredient identity and alias matching where possible.
- Allergy and restriction checks.
- Nutrition calculations and evidence/provenance handling.
- Output schema validation and safe failure behaviour.
- Cost controls, usage limits and data minimisation.

The model must not be the clinical guard or the source of truth for nutrient calculations. Validate model output against a strict server-side schema before returning it to the interface. Treat user text and model output as untrusted input.

Prefer one provider-independent AI boundary, not provider-specific logic spread through the UI. Do not send full profiles or full conversation histories by default; send only the minimum context needed for the current turn.

## 8. Bootstrapped operating constraints — mandatory

The founder is bootstrapping and has explicitly directed that money must not be wasted on subscriptions at this stage.

- Do not purchase or recommend a paid subscription as a prerequisite for progress.
- Do not upgrade hosting, databases, AI providers, analytics, email, design or other services without explicit founder approval.
- Do not start free trials that may convert to paid plans without approval.
- Prefer existing infrastructure, free tiers and free/open-source tools where they meet the actual requirement.
- Before introducing any service, check whether the current stack already solves the problem.
- Avoid adding a new vendor for a convenience that can be handled with a small amount of application code.
- Make cost and free-tier limits visible, including usage caps, inactivity pauses, storage, bandwidth, rate limits and commercial-use restrictions.
- Design for provider portability and low variable cost.
- Use deterministic logic where it is cheaper, more reliable and more appropriate than AI.
- Set usage limits and monitor per-session/per-user AI cost before any live AI activation.
- Never weaken privacy, security, data integrity or clinical safeguards merely to stay on a free tier.

**Default decision rule:** No new recurring cost. If a feature cannot be delivered safely within the current free/approved stack, defer it or present a costed decision to the founder. Do not silently spend.

## 9. Clinical, nutrition and safety boundaries

- Do not diagnose, prescribe treatment or claim a meal is safe or suitable for a medical condition without appropriate validated rules and evidence.
- Distinguish allergy, intolerance, medical restriction, religious restriction, dislike and personal preference. Never conflate them.
- Ambiguous ingredient identity or derivative information must not produce a safety assurance.
- Nutrition values require traceable food records, preparation state, quantity conversion, source/version and calculation method.
- Missing data remains missing. No fabricated values, generic fallbacks presented as facts, or false precision.
- Any clinical rule requires appropriate review before it is used to make user-facing health claims.
- External AI processing of sensitive health data remains subject to provider, privacy, retention, security and consent review and explicit approval.
- Preserve existing authentication, validation, rate-limit, privacy and fail-closed controls.

## 10. Data and persistence

The cooking session should be temporary by default.

- Do not persist every meal or full AI transcript automatically.
- Persist only what is necessary for the active session, explicit user saves, or a clearly justified user-facing function.
- Saved meals/favourites or reusable meal templates are future options, not assumed launch requirements.
- Do not add database tables or migrations without a demonstrated need and explicit review.
- Keep data minimised and make confirmed user input distinct from AI suggestions.
- Do not use client-supplied user IDs or client assertions as trusted safety classifications.

## 11. Existing implementation: retain, simplify, replace, defer

The existing code is a starting point, not a reason to preserve unnecessary complexity. Audit the current branch before changing it.

| Existing capability / pattern | V2 direction |
| --- | --- |
| Meal identification and decomposition | Retain useful logic; improve natural-language understanding and ambiguity handling. |
| Multiple preparations | Retain only where it genuinely helps; simplify presentation and session management. |
| Ingredient collection | Retain; make it conversational and progressively confirmed. |
| Ingredient quantities | Retain and strengthen; make quantity guidance central to the workspace. |
| Separate proportions stage/form | Replace with contextual quantity questions and live workspace updates. |
| Shared ingredient assignment complexity | Remove from the initial experience unless a tested user need requires it. |
| Salt and cooking-fat clarification | Retain as contextual, selective questions. |
| Meal/session validation | Retain and preserve security boundaries. |
| Strict output validation and fail-closed behaviour | Retain; do not weaken. |
| Nutrition calculation | Connect only when traceable data and validated conversions are available. |
| Long-term cooking journeys, extensive recipe discovery and nonessential features | Defer until the core cooking session is useful and tested. |

Known implementation reference points from the inspected project include `src/components/AhuvaKitchen.tsx`, `src/components/CookingHub.tsx`, the Ahuva meal/session/clarification modules under `src/lib/ahuva/`, and the Kitchen API routes under `src/app/api/kitchen/`. Confirm exact current contents and branch state before editing; file names and behaviour may differ across branches.

The older `docs/ahuva/AHUVA-COOKING-INTELLIGENCE-CONTRACT-v1.md` remains useful for request validation, response contracts, evidence, safety and security principles. Its older fixed `Your Way / Ahuva's Way` and serving-count-first journey are historical design choices where they conflict with this V2 experience. Do not discard its safety requirements.

## 12. Lean implementation sequence

Build in small, testable slices. Do not begin a broad rewrite.

1. **Branch and code audit:** Confirm the working branch, current component boundaries, API routes, existing tests and reusable deterministic logic. Record what is actually present.
2. **Experience skeleton:** Reshape the current screen into a simple conversational cooking workspace with a persistent meal summary. Use existing styling and dependencies where possible.
3. **Meal understanding:** Implement the meal-intention turn, meal/preparation identification and only necessary ambiguity questions.
4. **Ingredient and quantity understanding:** Collect ingredients progressively, confirm intended quantity, and maintain clear confirmed/suggested state.
5. **Improvement guidance:** Add evidence-aware ingredient recommendations, substitutions and practical measurements. Keep unsupported nutrition claims out.
6. **Cooking output:** Present the agreed ingredients, shopping additions and clear cooking steps.
7. **End-to-end validation:** Test representative meals, ambiguity, missing ingredients, quantity changes, restrictions, failure paths, mobile usability and cost limits.
8. **Founder review:** Demonstrate the complete journey before any release or paid-service decision.

Do not implement all stages in one oversized change. Keep each slice reviewable and reversible.

## 13. Minimum acceptance criteria

The first useful Kitchen Studio release is not complete until:

- A user can describe a meal naturally.
- Ahuva correctly identifies the likely meal/preparation or asks a useful clarification.
- Ahuva asks for ingredients without assuming pantry contents.
- The user can clarify how much they want to prepare.
- Ahuva gives coherent, practical ingredient quantities for that intended amount.
- Confirmed ingredients are visibly distinct from suggested additions.
- Improvements preserve the meal's identity and are explained without judgement.
- The user can see what to buy, what to use and how to cook the meal.
- The workspace remains understandable without rereading the full conversation.
- Changing a key detail updates the relevant guidance without forcing a full restart.
- Missing evidence is disclosed; no invented nutrient values or clinical assurances appear.
- Authentication, validation, rate limiting, privacy and fail-closed behaviour remain intact.
- The core journey works within the existing approved infrastructure and does not introduce unapproved recurring costs.
- Mobile usability and normal/error/edge cases have been tested.

## 14. Governance and current status

**Approved by founder in this conversation:**
- Create this V2 continuity/build specification in GitHub and record it in the existing Notion master handover.
- The cooking experience principles and progressive meal → ingredients → clarification/quantity → improvement → cooking flow described here.
- Bootstrapped cost discipline: do not waste money on subscriptions; no new paid service or upgrade without explicit approval.

**Not approved by this document:**
- Any production deployment or release.
- Any database migration or schema change.
- Any new paid plan, subscription, upgrade or trial.
- Any provider activation or sending sensitive health data to an external AI service.
- Any destructive removal of existing code or data.
- A wholesale rewrite before the code audit and founder review.

**Implementation status:** Not started by creation of this document. This document records direction; it is not evidence that code has changed or tests have passed.

**Founder authority:** The founder retains final approval. Argus coordinates; engineering executes only against approved requirements. If a future conversation proposes a conflicting direction, surface the conflict and ask the founder rather than silently replacing this specification.

## 15. Change log

- **2026-12-17 — V2 created:** Consolidated the founder's updated Kitchen Studio experience, ingredient-first improvement philosophy, conversational workspace requirement, quantity-respecting approach, safety boundaries and bootstrapped cost constraints. V2 supersedes conflicting V1 interaction-flow choices, while retaining V1's applicable validation, security and evidence safeguards.


---

## 16. Implementation log — 17 December 2026

**Active implementation branch:** `feature/ahuva-kitchen-studio-v2`  
**Review:** [Draft pull request #18](https://github.com/Babatunmise/persifix/pull/18) targeting `ahuva/phase-1-short-term-cooking`.

### Implemented in this first slice

- Added `src/components/AhuvaKitchenStudio.tsx` as a new V2 experience; the prior `AhuvaKitchen.tsx` remains in place as a fallback/reference.
- Updated the short-term cooking route to render the V2 component.
- Added a progressive journey: meal description → ingredient entry → intended batch quantity and cooking preference → organised workspace.
- Added a persistent meal summary with identified preparations, ingredient list, editable ingredient amount fields and intended quantity.
- Added deterministic ingredient prompts for salty seasonings, cooking fats, added sweeteners and possible vegetable additions.
- Added clear disclosure that verified cooking instructions and precise ingredient quantity guidance are not connected yet.

### Deliberately not implemented yet

- No live AI meal understanding or AI-generated follow-up questions.
- No validated ingredient quantity recommendations or recipe-specific cooking instructions.
- No nutrition calculations, food database integration or clinical claims.
- No database persistence, schema changes or new external services.

The deterministic ingredient prompts are lightweight reminders only. They are not a substitute for clinically validated rules or AI reasoning.

### Verification and deployment status

- The Vercel preview attempt was blocked because the existing `persifix` project is paused. It was not reactivated, to avoid unapproved usage or cost.
- No GitHub Actions workflow runs were found for this branch.
- Automated build, lint and test results are therefore **not yet verified**.
- Pull request #18 is open as a draft; it has not been merged.
- No production deployment has occurred.

### Next engineering priorities

1. Run the project build, lint and existing Ahuva tests in a runnable environment without enabling paid services.
2. Review the new screen on mobile and desktop; correct any UX or accessibility issues.
3. Extract and test deterministic ingredient guidance if it is retained.
4. Design a provider-independent, cost-controlled AI boundary and decide the minimum data sent per turn. Do not activate an external provider until the existing privacy and data-processing approval gate is explicitly cleared.
5. Implement reliable ingredient identity, quantity conversion and evidence-backed recipe guidance before presenting precise recommended amounts.
6. Continue in small slices and update this log after each verified change.


### Follow-up implementation slice — 17 December 2026

**Kitchen Studio component commit for this slice:** `8d664534ad2c0e95567762adb4d3df1ddd7a05ff`

- Added a targeted clarification stage after ingredient entry.
- When a generic cooking-fat label such as “oil” is entered, Ahuva asks which oil/fat the user means; it does not assume the type.
- When recognised salty seasonings are entered without usage context, Ahuva asks how they are used; “I’m not sure” is accepted.
- Clarification answers remain visible in the meal workspace.
- The existing `clinical-clarification.mjs` helper is reused; its tests already cover the relevant prompt-triggering and suppression behaviour.
- No nutrient totals, ingredient quantities or cooking directions are inferred from these answers.

**Still unverified:** TypeScript compilation, lint, automated test execution, browser behaviour and Vercel preview. The repository's existing Ahuva validation workflow does not target this PR's current base branch, and no workflow runs were found. No paid service or paused Vercel project was activated.


### Preparation-specific ingredient workspace — 17 December 2026

- Ingredient entry now targets one identified preparation at a time.
- Ingredients are stored with a preparation assignment; the same ingredient may be added to multiple preparations and keeps a separate amount in each.
- The entry screen groups added ingredients by preparation.
- The workspace presents each preparation with its own confirmed ingredient list and editable amount fields.
- Ingredient improvement prompts are evaluated and displayed per preparation rather than across the entire meal, so one dish's ingredients do not suppress another dish's prompts.
- Added a dedicated, read-only GitHub Actions workflow for this PR target. It runs the existing Ahuva test suite, ESLint, TypeScript checking and the Next.js build using the lockfile. It does not modify dependencies or the lockfile and does not require secrets or paid services.

**Validation evidence:** The first CI attempt ran all 72 existing Ahuva tests successfully, then caught one JSX apostrophe lint error. That issue was corrected. The follow-up CI run is pending; TypeScript and build have not yet been confirmed on the latest commit.


### CI verification completed — 17 December 2026

**Verified head commit:** `9a51504c04ccc142cf7c3bf2fd48f6561ceee0f6`  
**GitHub Actions run:** [Ahuva Kitchen Studio V2 checks — passed](https://github.com/Babatunmise/persifix/actions/runs/50047082422)

All stages completed successfully:
- `npm ci` using the committed lockfile
- `npm run test:ahuva` — 72 tests passed
- ESLint on the V2 component and Ahuva logic
- `npx tsc --noEmit`
- `npm run build`

This verifies the automated code checks and production build for the current PR head. It does not replace browser/device QA or user testing. Vercel remains paused; no deployment was performed.

## Ingredient measurement capture — implementation increment

- The preparation workspace now lets the user enter an amount and choose a unit independently for each ingredient in each preparation.
- Available units include g, kg, ml, L, tsp, tbsp, cup, piece, handful, ladle, serving spoon, cube, to taste and other. These options support common kitchen and locally familiar measures without assuming every ingredient is best measured by weight.
- Amounts and units are explicitly user-entered. The interface does not calculate, infer or prescribe ingredient quantities.
- This is ingredient measurement for the intended preparation, not portion control or a recommendation about how much the user should eat.
- No serving-size targets, calorie targets, nutrient estimates, recipe measurements or clinical claims are generated.
- Future verified cooking guidance must be separately sourced, clearly labelled and optional; it must never overwrite the user's own amounts.
- No new dependency, provider, paid service, database change or external AI activation.

## Ingredient measurement CI verification

- Code commit: `f2282c86d35b13205a7398313a681c0db0a5c78e`.
- GitHub Actions run #11 completed successfully: locked dependency installation, all 72 Ahuva tests, ESLint, TypeScript checking and Next.js production build all passed.
- [Successful CI run](https://github.com/Babatunmise/persifix/actions/runs/50047807889).
- This verifies automated checks and production compilation only. Browser/device QA and real-user testing remain outstanding.

## User-confirmed preparation review — implementation increment

- After the user describes a meal, the existing preparation identifier supplies an initial interpretation.
- Before ingredient entry, the user now reviews that interpretation and can rename preparations, add missing preparations, or remove incorrect ones.
- Preparation IDs remain stable while names are edited, so later ingredient assignments attach to the confirmed preparation rather than a parser-generated list index.
- Removing a preparation also removes ingredient assignments belonging to it; the UI prevents removing the final remaining preparation.
- The batch-size question is explicitly about how much food the user intends to cook (for example, cups of rice or a pot size), not how much anyone should eat.
- This remains a user-confirmed deterministic interpretation step. It is not represented as AI understanding.
- No new provider, dependency, subscription, paid service, database change or deployment.
- Automated CI for this increment is pending.


## Conservative ingredient recognition — implementation increment

- Added a deterministic, provider-independent ingredient recognition helper with a curated alias catalogue for common staples, vegetables/aromatics, proteins, legumes/nuts, cooking fats, seasonings/flavourings, liquids and sweeteners.
- Included familiar Nigerian and West African ingredient names and aliases such as ugu, waterleaf, ata rodo, tatashe, garri, eba, pounded yam, olóyìn/honey beans, crayfish, stockfish, palm oil and groundnut oil.
- Recognition is deliberately exact after safe text normalisation. It does not infer compound ingredients, ingredient amounts, nutritional values, preparation method or clinical effects.
- Recognised items receive a broad ingredient category label in the ingredient list and workspace. Unrecognised items remain accepted as custom ingredients and are displayed as entered; no user wording is silently replaced.
- Added automated tests for local ingredient aliases, normalisation, unknown names and the no-inference boundary.
- No external AI, new dependency, food-data provider, database, subscription or paid service introduced.

**Code commits:** `a627cb07c5fa2fbda69d7ca14ac4023010270cee` (recognition helper), `f8c56c8bac7dcdd4d1617dc8d26a97cc57c8a409` (tests), `d9e7ecfe3fd2ece79bcad95055ea82a1445f16e7` (UI integration).

**Validation:** GitHub Actions run #17 was triggered for this increment and is in progress. Do not treat it as passed until it completes. The previous preparation-review increment passed run #15 (all workflow stages successful).

**Preview:** Founder reports that the Vercel project has been unpaused. The old paused deployment remains blocked, but a fresh Preview deployment for commit `d9e7ecfe3fd2ece79bcad95055ea82a1445f16e7` has been created and is queued. No Production deployment has been requested or performed.


## Meal workspace expansion — 17 December 2026

### Ingredient recognition
- A curated deterministic catalogue recognises common ingredients and aliases, including Nigerian and West African foods and terms.
- Recognised ingredients receive a broad category label. Unknown ingredients remain accepted and retain the user's wording.
- Recognition does not infer amounts, nutrient values, recipe methods or clinical effects.

### Preparation-aware shopping list
- Each ingredient can be marked as already available, needing to be bought, or undecided.
- The shopping list is derived only from ingredients explicitly marked "Need to buy".
- It remains grouped by preparation and carries forward only user-entered amounts and units. Missing amounts are clearly shown as unset.

### Preparation-specific cooking notes and sequence
- Cooking method preferences are now captured separately for each preparation.
- Users can add, edit, remove and tick off their own cooking steps for each preparation.
- Steps remain attached to stable preparation IDs; removing a preparation removes its associated steps and method notes.
- This is a user-controlled cooking checklist, not AI-generated instructions. The interface does not invent cooking times, temperatures or food-safety assurances.

### Preparation-specific clarifications
- Generic cooking-fat and unquantified salty-seasoning questions are evaluated separately for each preparation.
- Clarification answers are stored and displayed against the preparation they refer to. One dish's answers do not resolve another dish's missing context.

**Code commits:** ingredient recognition helper `a627cb07c5fa2fbda69d7ca14ac4023010270cee`; alias tests `f8c56c8bac7dcdd4d1617dc8d26a97cc57c8a409`; recognition UI `d9e7ecfe3fd2ece79bcad95055ea82a1445f16e7`; shopping list `c951912a9bca6bf85e984764737a1af21a0826b1`; cooking sequence `d9bc789de2ca7a1d363deca1a9049ee999f7d220`; shopping markup correction `341526eb562517ca0fadda1761007fbab32d0bf6`; preparation-specific clarifications `fb276e75c3cb975a0e38768ef8b7d712dfd27d51`.

**Validation status:** The ingredient-recognition helper and tests passed run #20 on commit `5012fb8b397ff354721573368d634efb12dc39e3` (78 tests, ESLint, TypeScript and production build). Runs #23 and #24 are checking the later workspace UI changes; run #23 is checking commit `341526eb562517ca0fadda1761007fbab32d0bf6`, and run #24 is checking `fb276e75c3cb975a0e38768ef8b7d712dfd27d51`. The later changes are not yet marked validated.

**Vercel Preview:** The project is unpaused per founder confirmation. A fresh Preview deployment for commit `fb276e75c3cb975a0e38768ef8b7d712dfd27d51` is building. No Production deployment, merge or release has occurred.


## Per-preparation quantities and clearer meal decomposition — 17 December 2026

- Intended batch quantity is now captured independently for each preparation, rather than applying one batch-size answer to an entire multi-dish meal.
- Each preparation may have its own amount or remain undecided. The user can describe amounts in familiar kitchen language; no eating portions or serving-size limits are prescribed.
- The deterministic meal parser now separates clearly named dish pairs when both sides end in recognised preparation types, for example “Jollof rice and tomato chicken soup”.
- Ambiguous compound dishes such as “Rice and beans” and “Macaroni and cheese” remain together for user review. The parser does not claim AI-level understanding.
- Added tests for clear dish-pair decomposition and compound-dish preservation.

**Code commits:** per-preparation batch size `f48af9fe2cf7440b0b271a43255908078b666b23`; meal parser `d1e00562d786ac38149438ea00b480ccbe1f956a`; parser tests `52a3453ad368387f19056c77cd25f719ecfd8e02`; clarification TypeScript contract `c779ed60977e61bcb2b23eb472d4990cf2129874`.

**Validation:** Run #23 passed the shopping/cooking workspace UI and markup on commit `341526eb562517ca0fadda1761007fbab32d0bf6`. Runs #28 and #29 are checking the preparation-specific clarification, batch-size and parser changes. Do not treat these later changes as validated until both runs complete.

**Vercel Preview:** A fresh Preview deployment for commit `52a3453ad368387f19056c77cd25f719ecfd8e02` is building. No Production deployment, merge or release has occurred.


## Latest automated validation — 17 December 2026

- Run #28 passed on code commit `c779ed60977e61bcb2b23eb472d4990cf2129874`: 78 Ahuva tests, ESLint, TypeScript and Next.js production build.
- Run #29 passed on code commit `52a3453ad368387f19056c77cd25f719ecfd8e02`: 79 Ahuva tests (including the new dish-pair parsing coverage), ESLint, TypeScript and Next.js production build.
- [Run #28](https://github.com/Babatunmise/persifix/actions/runs/50049844639) · [Run #29](https://github.com/Babatunmise/persifix/actions/runs/50049918342).
- These checks validate the code snapshot at the stated commits. The documentation-only commit after them does not change application code.
- Browser/device QA remains outstanding. The Vercel Preview deployment is still building; no Production deployment has occurred.


## Ingredient-specific clarifications — 17 December 2026

- Added focused clarification prompts for generic ingredient labels whose identity or form can materially change cooking guidance, including fish, meat, stock, flour, milk, beans and generic seasoning.
- Specific ingredient names such as mackerel, groundnut oil and ugu do not trigger unnecessary follow-up questions.
- Duplicate generic ingredient labels are de-duplicated within a preparation.
- Answers are stored against the relevant preparation. Removing a preparation also clears its preparation-specific quantities, cooking notes, clarification answers and steps.
- The clarification stage remains progressive: only preparations with a genuine unresolved question are shown.

**Validation:** Run #32 passed the helper increment; run #33 passed the helper and tests; run #34 passed the integrated component update. All three completed Ahuva tests, ESLint, TypeScript and Next.js production build. [Run #32](https://github.com/Babatunmise/persifix/actions/runs/50050239350) · [Run #33](https://github.com/Babatunmise/persifix/actions/runs/50050255045) · [Run #34](https://github.com/Babatunmise/persifix/actions/runs/50050328910).

**Vercel Preview:** Deployment for commit `1d366f258a3c0ca6e80f429a41d5c3b3f1575541` is building. Browser/device QA is still outstanding.


## Local draft recovery and workspace editing — 17 December 2026

### Explicit device-local draft save
- Added a versioned, bounded cooking-draft format with strict validation before restore.
- The user chooses when to save. The draft is stored only in the current browser's local storage; it is not sent to Sanctos servers or an external AI provider.
- The user can restore or delete the saved draft from the meal entry screen. A visible status message confirms the local-only storage boundary.
- Draft validation rejects malformed JSON, unknown versions, oversized collections and unsupported state values. No conversation transcript or account profile is stored.
- This is one saved draft per browser origin/device, not cross-device sync or account-backed persistence. Browser storage may be cleared by the user or browser.

### Workspace editing
- Ingredient names can be corrected directly in the workspace.
- Users can add ingredients to an individual preparation without returning to the earlier ingredient-entry stage.
- Preparation names can be corrected in the workspace while stable preparation IDs retain their associations.
- Clarification notes, including ingredient-specific details, remain visible in the cooking notes area.

### Implementation notes
- New helper: `src/lib/ahuva/cooking-draft.mjs`; tests: `src/lib/ahuva/cooking-draft.test.mjs`.
- Local persistence is explicit, local-only and versioned. No database migration, cloud storage, new dependency, paid service or subscription was added.
- Automated validation is pending for the latest UI and local-draft commits. An initial lint failure identified a synchronous state update inside an effect; the implementation was changed to a `useSyncExternalStore` subscription. Do not mark this slice validated until the latest CI run passes.
- Browser/device QA remains outstanding. Preview is not yet considered user-test ready.


## User-controlled batch quantity scaling — 17 December 2026

- Added an optional batch scaler for a preparation when the user already has a recipe and its ingredient measurements.
- The user supplies the original batch size and intended new batch size in the same selected measure. A deterministic ratio is calculated; no serving-size target or eating portion is requested.
- Ingredient amounts are scaled only when the entered amount is a simple positive number, decimal, fraction or mixed fraction.
- Free text, descriptive measures, ranges and "to taste" remain unchanged. The UI previews the calculation and requires the user to apply it; source amounts are not silently overwritten.
- The helper does not convert between units, invent missing recipe amounts, infer ingredient roles or provide nutrition/clinical calculations.
- Helper: `src/lib/ahuva/quantity-guidance.mjs`; tests: `src/lib/ahuva/quantity-guidance.test.mjs`.
- An initial test caught an unsafe parse of numeric ranges (e.g. "1-2 cups"); the parser was tightened to leave ranges unchanged. The corrected implementation is awaiting CI.
- This is an optional scaling aid for the amount being cooked, not portion policing or a prescription for how much the user should eat.


### Conservative scaling boundary refinement
- Batch scaling is now limited to recognised staples, vegetables, proteins and legumes.
- Cooking fats, seasonings, sweeteners, liquids and unclassified ingredients remain unchanged for the cook's manual judgement, even when a numeric amount is present.
- Batch size inputs must be explicit positive quantities; ambiguous ranges and approximate descriptions are not accepted as scale baselines.
- Added tests for category restrictions and ambiguous batch-size inputs. Latest CI for this refinement is pending.


### Latest quantity-guidance validation — 17 December 2026
- CI run [#61](https://github.com/Babatunmise/persifix/actions/runs/50051689929) passed on code commit `7569b9a6d3e24dc16a5873c5b2b786d2969d7294`.
- All 94 Ahuva tests passed, including batch ratio parsing, fraction scaling, range rejection and category restrictions.
- ESLint, TypeScript checking and the Next.js production build also passed.
- The category guard leaves cooking fats, seasonings, sweeteners, liquids and unknown ingredients for manual adjustment; only recognised staples, vegetables, proteins and legumes are automatically scaled.
- This confirms automated tests and production compilation, not browser/device QA. The current Preview deployment is still being built.


## Quantity scaling and local draft validation — 17 December 2026

### User-controlled batch scaling
- Optional scaler lets the user supply an original batch size and a new batch size using the same measure.
- It calculates a deterministic ratio and previews ingredient changes before the user applies them.
- Only numeric amounts for recognised staples, vegetables, proteins and legumes are scaled.
- Seasonings, cooking fats, sweeteners, liquids, unclassified ingredients, free text, ranges and "to taste" remain unchanged for the cook's judgement.
- It does not convert units, invent missing recipe quantities, recommend serving sizes or prescribe how much anyone should eat.
- After applying, the new batch becomes the current baseline to prevent accidental repeated scaling from the old batch.

### Local save and editable workspace
- Explicit Save meal / Restore saved meal / Delete saved meal controls use a versioned, bounded local draft.
- Data stays in this browser's local storage and is not sent to the server. This is one local draft, not account sync or cross-device storage.
- Ingredients and preparation names can be edited directly in the workspace; ingredients can be added to the correct preparation without returning to the earlier stage.
- Removing a preparation also removes its attached ingredients, quantities, clarifications, cooking notes, scale plan and steps.

### Verified checks and preview
- [CI run #61](https://github.com/Babatunmise/persifix/actions/runs/50051689929) passed on commit `7569b9a6d3e24dc16a5873c5b2b786d2969d7294`: 94 Ahuva tests, ESLint, TypeScript and Next.js production build.
- Vercel Preview deployment for that same commit is READY: [Preview](https://persifix-p1huq87fx-babatunmises-projects.vercel.app/kitchen/cooking/short-term).
- The preview route is protected and could not be inspected by the public web fetch. Browser/device QA and authenticated user testing remain outstanding.
- No Production deployment, merge, database migration, new dependency, paid provider or subscription has been activated.

### Remaining capability boundary
- Meal decomposition and ingredient recognition remain deterministic, reviewable first-pass helpers—not AI-level meal understanding.
- The scaler only scales quantities the user already supplied; it is not a recipe database and does not generate recipe-specific ingredient amounts.
- Cooking steps are user-entered and checkable. Ahuva does not yet generate verified cooking instructions, times or temperatures.
- External AI remains disabled. The legacy API route is not connected to this V2 experience; do not reuse it without a separate safety and data-processing review.


## Progressive clarification sequence — 17 December 2026

- Replaced the multi-question clarification screen with a one-question-at-a-time sequence.
- Each question is attached to the preparation it concerns: generic ingredient identity, salty-seasoning use or cooking-fat identity.
- The user can answer, say they are unsure, or leave the answer blank and continue. Ahuva does not block the flow or invent a missing answer.
- Previously answered questions are skipped when the user returns from ingredient editing.
- Clarification progress is included in the validated local draft, so restoring a saved session returns to the correct question.
- Component commit: `63c4b0c7ecb7ae9287cfc42d9b732a542d7bbed6`; draft validation/test updates: `d752bbb2d435590be26382e9a9039e780c103e80`, `62d7781c194656195e56e8212d957d303c06b4e3`.
- CI run #65 passed the component changes. Run #66 is checking the follow-on draft-validation changes; do not mark the entire clarification slice complete until it passes.


## Preparation intended-use clarification — 17 December 2026

- When the user's meal description signals meal prep, batch cooking, leftovers, cooking ahead or multi-day use, Ahuva asks how each preparation is intended to be used.
- The question is preparation-specific: one eating occasion, more than one occasion, or undecided. It does not infer intent from cuisine, dish identity, pot size or household size.
- Explicit wording in the meal description can prefill an intended-use classification when it clearly refers to that preparation; the user can review it.
- The selected intent is retained in the preparation workspace and local draft. Removing a preparation removes its associated intent.
- This records intended use only. It does not determine safe storage duration, reheating requirements or food safety. Ahuva does not invent such instructions.
- Added tests for explicit single/multiple-occasion wording, ambiguous descriptions, multi-day triggers and saving/restoring the lifecycle stage.
- Helper files: `preparation-lifecycle.mjs`, `preparation-lifecycle-understanding.mjs`; draft validation supports the lifecycle stage and intent value.

### Validation and preview status
- CI run #66 passed the one-at-a-time clarification and draft validation changes.
- CI run #70 passed the preparation-level intended-use UI integration.
- CI run #74 passed on commit `01a767629acab3053157d6da85d47b3336fe4003`: tests, ESLint, TypeScript and Next.js production build.
- Runs #75 and #76 are validating the final multi-day trigger and lifecycle draft tests; await their results before declaring the latest lifecycle slice fully validated.
- Vercel Preview is READY at commit `fc12ceaf03033cfc82b51e0d2bffa57c7fb14749`: [Preview deployment](https://persifix-1rdbp3b3x-babatunmises-projects.vercel.app).
- The preview route is not accessible through public web fetch. Authenticated browser/device QA and founder testing remain outstanding.


### Lifecycle clarification validation correction — 17 December 2026
- Runs [#75](https://github.com/Babatunmise/persifix/actions/runs/50052704144) and [#76](https://github.com/Babatunmise/persifix/actions/runs/50052705106) both passed after the multi-day trigger and saved-lifecycle-stage tests were added.
- Run #74 also passed the lifecycle UI integration, including test, lint, type-check and production build.
- The Vercel Preview deployment remains READY at commit `fc12ceaf03033cfc82b51e0d2bffa57c7fb14749`.
- Public web access cannot inspect the authenticated route. Browser/device QA with an authenticated session remains outstanding.


## Shopping list handoff — 17 December 2026

- Added a copy action for the preparation-aware shopping list.
- The copied list includes only ingredients explicitly marked "Need to buy", grouped by preparation.
- Shared ingredients remain separate when used by different preparations, preserving their separate user-entered amounts.
- Missing quantities remain labelled "Amount not set"; the formatter does not infer amounts or merge ingredient uses.
- Added unit tests for purchase filtering, preparation grouping and missing-amount handling.
- Implementation: `src/lib/ahuva/shopping-list.mjs`, tests: `src/lib/ahuva/shopping-list.test.mjs`; UI action in `AhuvaKitchenStudio.tsx`.
- Automated CI for this increment is pending.


### Shopping list handoff validation — 17 December 2026
- CI run [#80](https://github.com/Babatunmise/persifix/actions/runs/50053078582) passed on component commit `e1177e0bb4ae35fadc1314a52805dd62c2f3863f`.
- All 116 Ahuva tests passed, including shopping-list filtering, preparation grouping and missing-amount handling.
- ESLint, TypeScript and Next.js production build passed.
- The copy action is part of the UI code checked by this run. Authenticated browser QA remains outstanding.


## Preparation lifecycle and shopping-list handoff — 17 December 2026

### Preparation lifecycle
- Each preparation stores its own intended-use state: `single_occasion`, `extended_use`, `undecided`, or unknown.
- Explicit wording can identify a preparation's use independently (for example, rice for one meal and soup for several days).
- A lifecycle question is shown only when the description signals meal prep, batch cooking, advance preparation, leftovers or a multi-day plan and at least one preparation remains unresolved.
- Dish type, cuisine, household size and batch quantity alone never trigger an extended-use assumption.
- Intended use remains editable in the workspace and is included in the versioned local draft. Older drafts without this field restore with an unknown value.
- Extended-use state does not generate storage, cooling, refrigeration, reheating or food-safety advice. Those require separately validated food-safety rules.

### Shopping-list handoff
- Added a copy action for the preparation-aware shopping list.
- The copied list includes only ingredients explicitly marked "Need to buy", grouped by preparation.
- Shared ingredients remain separate when used by different preparations, preserving each preparation's own amount.
- Missing amounts remain labelled as unset; the formatter never invents quantities or merges separate ingredient uses.

### Latest verification
- Lifecycle UI, state and draft tests passed in runs [#75](https://github.com/Babatunmise/persifix/actions/runs/50052704144) and [#76](https://github.com/Babatunmise/persifix/actions/runs/50052705106): 112 Ahuva tests, ESLint, TypeScript and Next.js production build.
- Shopping-list copy and formatter passed in run [#81](https://github.com/Babatunmise/persifix/actions/runs/50053103662): 116 Ahuva tests, ESLint, TypeScript and Next.js production build.
- Latest code commit: `1b03a43559474153bb7c7f317ffa2f6226bc80c3`.
- Vercel Preview remains READY for earlier code commit `fc12ceaf03033cfc82b51e0d2bffa57c7fb14749`; there is not yet a deployment for the latest shopping-list copy commit. No manual deployment has been triggered.
- Browser/device QA and authenticated user testing remain outstanding.

### Scope and remaining gates
- V2 is still an isolated draft branch and PR #18 remains unmerged.
- Meal decomposition and ingredient recognition are deterministic first-pass helpers. The full AI assistant contract/route from the earlier completion branch has not yet been integrated into this V2 workspace.
- DeepSeek remains the selected provider in the canonical handover, but the separate Cooking-assistance Preview gate remains closed. No provider request, test identity or AI flag change has been made.
- The batch scaler only scales user-supplied amounts; recipe-specific quantity recommendations are not implemented.
- Cooking steps remain user-entered; generated, verified cooking instructions are not implemented.
- No Production deployment, merge, database migration, new dependency, paid provider or subscription has been activated.


## Quantity provenance — 17 December 2026

- When a user applies batch scaling, the ingredient retains the previous amount and is marked as `scaled_from_user_recipe`.
- The workspace labels the current value as scaled from the previous user-entered amount.
- If the user manually edits the amount afterward, the source changes back to `user_entered` and the prior scaled reference is cleared.
- Local draft validation accepts only the known amount-source values and preserves the previous amount for scaled entries.
- This makes the quantity origin visible instead of presenting a transformed value as an original or AI-recommended amount.
- The provenance and draft-validation increment is undergoing CI.


### Workspace navigation refinement
- Added a direct route from the completed workspace back to preparation review, including single-preparation meals.
- The workspace stage label now identifies the lifecycle and quantity stages explicitly.
- This lets users correct, add or remove preparations without restarting the meal.
- The navigation refinement is included in the current CI run.


## AI and legacy-route boundary — 17 December 2026

- The V2 component is not connected to an external AI provider. The external AI approval gate remains closed; no provider request or feature-flag change has occurred.
- DeepSeek remains the selected provider in the canonical handover, but selection is not activation. The provider integration still requires the separate privacy, data-processing, consent and safety review.
- The existing cooking-assistant contract and consent-gated `/api/kitchen/assist` route are not integrated into V2 yet.
- Do not connect V2 to the legacy `/api/kitchen/route.ts`: its current implementation includes a hard-coded sodium dictionary and a 100 mg fallback for unknown ingredients. That is not an acceptable evidence/provenance model for food or clinical guidance.
- Until the approved intelligence boundary is built and cleared, V2 uses deterministic first-pass meal/ingredient helpers and user-entered cooking steps. It does not claim AI-level meal understanding or generate recipe-specific amounts, nutrient values or food-safety instructions.


## User-controlled improvement notes — 17 December 2026

- Ingredient-improvement prompts can now be added to the relevant preparation's cooking notes with an explicit user action.
- A prompt is not silently inserted into the user's method. The user can leave it unused or add it to their notes.
- Duplicate additions are prevented, and the user can return to edit the cooking notes.
- The prompts remain deterministic reminders; they do not prescribe quantities, claim clinical outcomes or replace recipe-specific guidance.
- This interaction refinement is undergoing CI.


## Proposed intelligence boundary contract
- Added `docs/ahuva/AHUVA-KITCHEN-STUDIO-INTELLIGENCE-BOUNDARY-V2.md` as a provider-independent, consent-first contract for future meal understanding, ingredient clarifications, optional improvements and grounded quantity guidance.
- The contract explicitly keeps external AI approval closed. It does not activate DeepSeek, change environment flags or send user data.
- It defines data minimisation, consent, strict request/response schemas, quantity provenance, failure behaviour, food-safety boundaries, cost controls and pre-activation acceptance criteria.


### Quantity-stage navigation
- When the meal description triggered an intended-use question, the quantity stage now returns to that lifecycle choice rather than skipping it.
- Otherwise, Back returns to ingredient review.
- This keeps the path consistent while preserving already-entered answers.
- Included in the current CI run.


### Provider failure diagnostics scaffold
- Added a small DeepSeek failure-classification helper that maps known rejection causes to fixed safe labels and fixed user-facing messages.
- Raw provider error text is not returned to the user or retained as a diagnostic field.
- The helper is not connected to a live provider request; external AI approval remains closed.
- A test exposed missing wording for "model is not supported"; the classifier has been corrected and the latest CI run is pending.


### External AI gate hardening
- The consent-gated /api/kitchen/assist route now requires all three conditions before a provider request: VERCEL_ENV=preview, SANCTOS_EXTERNAL_AI_APPROVED=true, and SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED=true.
- Missing, malformed or false values fail closed. Per-request user consent remains separately mandatory.
- Added a pure gate helper and tests for production, missing flags and malformed values.
- This does not open either gate or activate DeepSeek. Current deployment configuration is not changed.
- CI for the route and gate change is pending.


### Batch-size contract — no serving or portion inputs
- The consent-gated Cooking assistant request accepts preparation-specific `batchSize` only.
- Request validation explicitly rejects `servings` and `portionContext` fields.
- The system prompt defines batch size as the amount the user intends to cook and forbids asking how much the user plans to eat or prescribing portions.
- This preserves the product boundary: help with the meal being prepared, never police how much the person eats.


## Consent-gated assistant panel integration — 17 December 2026

- The Kitchen Studio workspace now includes an Ahuva cooking-assistance panel with explicit actions for meal review, optional improvements, guided cooking and follow-up questions.
- The panel is feature-flagged. When visible, the user must consent per request to sending the meal description, preparation names, intended batch amounts, ingredients, seasoning details, cooking methods and notes to DeepSeek.
- The client calls the authenticated `/api/kitchen/assist` route only after an explicit button action and consent.
- The route validates authentication, rate limits, payload shape, direct-identifier redaction and sensitive cooking context. It requires Preview environment plus both server-side approval flags before any provider request.
- The response contract rejects unverified numeric quantities, generated cooking times/temperatures, unsupported health claims and food-safety instructions.
- The assistant panel remains disabled by default unless its public feature flag is enabled. No environment flag was changed and no provider request has been made.
- The external AI approval gate remains closed. The deterministic/manual cooking workspace remains usable without the provider.
- The latest request-context and assistant-panel refinements are undergoing CI.


### Separate meal-understanding task integration
- Added a dedicated meal-understanding action on the initial meal screen. It sends only the current meal description and the user's explicit ambiguity answers.
- The route is authenticated, rate-limited, consent-gated and Preview-only.
- Its server gate requires VERCEL_ENV=preview, SANCTOS_EXTERNAL_AI_APPROVED=true and SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=true.
- The cooking-assistance route has its own feature-specific Preview gate, SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED=true. Both routes also require the global external-AI gate.
- Public UI flags control visibility only; they do not bypass server approval checks.
- The user can continue with deterministic manual preparation setup when meal understanding is disabled.
- No environment flag was changed and no provider request has been made. Current route/component changes are undergoing CI.


### Assistant panel and request-boundary validation
- CI run [#135](https://github.com/Babatunmise/persifix/actions/runs/50056309844) passed on code commit `d8071ff08e900e9226d6ac7abf703bf806b569fa`.
- All 166 Ahuva tests passed. ESLint, TypeScript checking and the Next.js production build also passed.
- This run includes the meal-understanding and cooking-assistance UI, both fail-closed approval gates, validated request context, response normalisation and the consent UI.
- No external provider request was made. No environment flag was changed. External AI approval remains closed.
- The current Vercel Preview deployment still points to an earlier code commit; no Preview deployment has been created for the latest assistant integration.
- Authenticated browser/device QA remains outstanding.


## AI meal understanding and cooking guidance — 17 December 2026

### Meal understanding
- Added `POST /api/kitchen/understand` as a new V2 endpoint. The legacy `POST /api/kitchen` route is not used by the V2 UI.
- The endpoint accepts only the meal description and explicit per-request consent. It authenticates the user, applies rate limiting, redacts direct identifiers, rejects sensitive personal/medical/allergy/medication context, and sends a temporary random request ID rather than a Sanctos account ID.
- It returns only preparation names, confidence labels and bounded ambiguity questions. It does not invent ingredients, amounts, batch sizes, methods, nutrition values or lifecycle.
- The UI offers manual setup as a fallback. AI interpretation is optional; the user reviews, edits, adds or removes preparations before continuing. Ambiguity answers require a new explicit consent before re-interpretation.

### Cooking assistant
- Added the existing strict assistant contract, sensitive-context filter, sanitised DeepSeek failure diagnostics, fail-closed approval helper and `POST /api/kitchen/assist`.
- The workspace offers “Your Way” and “Ahuva's Way”, meal review, optional improvements, guided cooking and follow-up.
- Each request requires explicit consent. Suggested ingredients remain separate from confirmed ingredients and are added only when the user chooses Add.
- The assistant request uses per-preparation `batchSize`, ingredient amounts, cooking method, ingredient notes, cooking steps and recent conversation. V2 rejects `servings` and `portionContext`; neither is sent to the assistant.
- The response contract requires each plan to echo the user's exact batch size, permits numeric ingredient amounts only when the same amount was supplied for that same ingredient, rejects new measured quantities in narrative text, and rejects unverified cooking times/temperatures, clinical claims and food-safety/storage advice.
- Until source-backed recipe references exist, AI guidance is qualitative; it cannot invent recipe amounts or cooking times.

### Privacy and approval gates
- Both AI routes require `VERCEL_ENV=preview`, `SANCTOS_EXTERNAL_AI_APPROVED=true` and their respective scoped Preview approval flag. The client-side feature flags also default to disabled.
- The consent text discloses DeepSeek processing may occur in China, temporary disk caching is described in its API documentation, and API-specific retention/training terms are not fully clear. No Sanctos profile or health records are sent. Users are instructed not to include personal, medical, allergy or medication details.
- No AI flags were changed and **no provider request was made**. No external data was sent.
- The legacy `/api/kitchen/route.ts` remains disconnected from V2; it contains an older sodium fallback and must not be reused.

### Latest verification and status
- [CI run #136](https://github.com/Babatunmise/persifix/actions/runs/50056418062) passed 166 Ahuva tests, ESLint, TypeScript and Next.js production build on commit `4975f187310ca94b19747ac280b444c5a8d0d5a8`.
- The latest known Vercel Preview record is an ERROR for earlier commit `a3eaca8aabec7a5b963aadcdd018b772a7d5773e`. There is no Preview deployment for the current head. No manual deployment has been triggered.
- Browser/device QA and authenticated founder testing remain outstanding.

### Remaining work
- Build a source-backed recipe-template and quantity-guidance engine. Current batch scaling only scales user-entered quantities; the assistant deliberately cannot invent amounts.
- Add verified preparation-specific cooking instructions, including any validated cooking times/temperatures and food-safety guidance from appropriate sources.
- Complete browser/device QA, then request founder acceptance. Keep all AI gates closed until fresh approval for a synthetic Preview request.


### Preview deployment limitation
- The current Preview deployment is still on earlier commit `fc12ceaf03033cfc82b51e0d2bffa57c7fb14749`; it does not include the latest assistant integration.
- A new Preview deployment was requested for the current branch head, but Vercel rejected it with HTTP 402: `api-deployments-free-per-day` limit exceeded (retry after 24 hours).
- No deployment was created, no billing/plan setting was changed and no Production action was attempted.
- Continue implementation and CI validation without deployment. Revisit Preview after the daily limit resets, or after the account owner resolves the limit.


### AI-guided cooking capability boundary
- The cooking-assistance response schema supports optional general cooking steps and ingredient/method suggestions when the user explicitly requests them and all approval gates are open.
- This capability is integrated but not active. Any generated steps are not source-verified recipe instructions.
- The response contract prohibits invented numeric ingredient amounts, unit conversions, cooking times, temperatures, nutrient values, clinical claims and food-safety/storage advice.
- Exact numeric ingredient amounts may only repeat user-supplied amounts; the separate batch scaler is deterministic and preserves provenance.
- Recipe-specific quantity recommendations from scratch and source-verified cooking instructions remain future work.


### Latest CI confirmation — 17 December 2026
- Latest branch head: `f692717dcd25a22b7582dc741f8144fe3b4a667f` (documentation-only commits follow code commit `4975f187310ca94b19747ac280b444c5a8d0d5a8`).
- [CI run #140](https://github.com/Babatunmise/persifix/actions/runs/50056797972) passed all 166 Ahuva tests, ESLint, TypeScript and Next.js production build on the latest branch head.
- Vercel's current usable Preview remains earlier commit `fc12ceaf03033cfc82b51e0d2bffa57c7fb14749`. A new deployment was rejected with HTTP 402 `api-deployments-free-per-day` (24-hour retry window); no deployment was created and no billing change was made.


## DeepSeek and Nigeria data-transfer diligence — 17 December 2026

**Review status:** Preliminary engineering review of published documents, not legal advice or approval to activate.

### Official provider terms reviewed
- DeepSeek Open Platform Terms of Service (released 22 April 2026; effective 29 April 2026): https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html
  - Sections 3.3–3.4 place responsibility on the developer to disclose end-user personal-data processing and obtain consent or another lawful basis.
  - Section 5.5 says DeepSeek's general Privacy Policy does not cover personal data collected from end users of downstream applications built by developers; the developer must disclose its own policy.
  - Section 8.1 says AI outputs may contain errors and requires disclosure that outputs are AI-generated.
  - Sections 6.1–6.2 describe prepaid paid-service usage.
- DeepSeek Terms of Use (last updated 27 March 2026): https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html
  - Section 4.3 permits minimal, de-identified use of Inputs and Outputs to operate, develop or improve services, with an opt-out described through the “Improve the model for everyone” setting. How this applies to downstream API end-user inputs is not sufficiently clear.
- DeepSeek Privacy Policy (last updated 10 February 2026): https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html
  - It says personal data may be stored outside the user's country and is processed/stored in the People's Republic of China; retention depends on purpose and may last while an account exists.
  - It says the services are not designed for sensitive personal data, including health data, and users should not provide it.
  - The policy itself says it does not cover personal data collected from end users of downstream applications.

### Nigeria transfer consideration
- Nigeria Data Protection Act 2023, sections 41–43: https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf
  - Section 41 requires an adequate protection basis or a section 43 transfer condition and requires the transfer basis to be recorded.
  - Section 43(a) includes consent that has not been withdrawn after the data subject is informed of possible transfer risks where adequate protection is absent.
- NDPC General Application and Implementation Directive 2025, Article 18 and Schedule 5: https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf
  - The directive describes consent requirements for transfers to countries without an adequacy decision and the assessment factors for adequacy.

### Engineering decision
- Keep both AI approval gates closed.
- Do not send user meal/cooking data to DeepSeek until API-specific end-user processing, retention, training, deletion, subprocessor and security terms are clarified in writing; a cross-border transfer assessment is completed; and the privacy notice/consent record is reviewed for Nigerian requirements.
- The current consent text is a provisional disclosure, not a substitute for a complete privacy notice or transfer assessment.
- Input filtering reduces risk but cannot guarantee that all sensitive health information is detected. Do not send health, allergy, medication or clinical context.
- If the provider cannot offer acceptable terms, keep the deterministic workflow or assess another provider with suitable contractual protections. No paid alternative is approved.


### Provider disclosure and AI-output labelling
- Consent UI now links directly to DeepSeek's Open Platform Terms, Terms of Use, Privacy Policy and API context-cache documentation.
- It explains request-scoped random identifiers, default disk context caching and the usual cache expiry window, China processing, limited de-identified service-improvement use, and the unresolved API-specific downstream-user retention/training details.
- It reiterates that no Sanctos profile or health records are attached and users must not enter personal or sensitive health details.
- Meal interpretation and cooking-assistance output are explicitly labelled as AI-generated and may be inaccurate; users must review the interpretation and suggestions.
- This does not change the closed provider approval gates. No provider request or environment change occurred.
- The disclosure and labelling update is undergoing CI.


### Provider data-location wording clarification
The general DeepSeek Privacy Policy says personal data collected for its services may be processed/stored in China, but the Open Platform Terms explicitly say that policy does not cover personal data collected from end users of downstream developer applications. Therefore the exact data location and retention for this API flow are not clearly specified in the reviewed English materials. The consent UI now states that uncertainty rather than asserting that downstream API data is definitely stored in China.


## Consent audit and data-subject rights — activation blocker

- The current per-request checkbox is a consent UI only. It is not yet a durable server-side consent/audit record.
- No persistent record currently captures notice version, provider, purpose, data categories, user identity, timestamp, transfer basis or withdrawal status.
- No database migration or new audit table has been added.
- No verified API mechanism for downstream end-user deletion/erasure or retention control has been established from the reviewed English provider materials.
- Before either AI approval gate can be opened, the implementation must provide a reviewed consent record, a withdrawal path, a data-subject request/deletion process, a documented cross-border transfer basis and the required privacy notice. The record should be minimal and access-controlled.
- The current consent checkbox and provider disclosure do not, by themselves, establish compliance with Nigerian transfer requirements.
- Keep both AI gates closed until these controls and the provider's downstream-data terms are clarified in writing.


### Verified-liquid scaling guard
- The quantity helper now permits a Liquid category only when a caller explicitly passes `allowVerifiedLiquid: true`, representing a source-verified recipe that permits proportional scaling.
- The current V2 UI does not pass this flag, so liquids remain manual-adjustment items in the shipped workspace.
- Seasonings, cooking fats, sweeteners and unknown ingredients remain excluded regardless of this option.
- Added/retained tests for default liquid rejection and explicit verified-liquid allowance.


### Consent disclosure validation
- CI run [#156](https://github.com/Babatunmise/persifix/actions/runs/50058353634) passed on code commit `57d297b1565551e3fb71ed6bb989c8229b5c36bc`.
- All 175 Ahuva tests passed; ESLint, TypeScript and Next.js production build passed.
- This run includes the visible DeepSeek data-risk summary, expandable official-policy links, per-request consent copy and AI-output labels.
- No provider request or environment change occurred.


## Recipe source rights gate — 17 December 2026

- Repository review found that a recipe-template engine and four recipe references already existed, but the registry had treated source URLs and a manual “source_checked” status as sufficient for use.
- That is not sufficient for a commercial product. A source's existence and factual accuracy do not establish permission to reproduce, adapt, redistribute or commercially use its recipe text, quantities or method.
- The engine now requires explicit source-level approval for both commercial use and derivative use before a template can validate, match or scale. Missing or pending rights return `source_rights_not_cleared`.
- The four existing references are now metadata-only entries; copied ingredient quantities and method text have been removed from the registry pending rights clearance. They cannot be surfaced as recommendations.
- The Read and Earn Federation for UNESCO (UNESCO REF) is named as the publisher of its own archive, not as UNESCO. Its institutional disclaimer says its publications represent UNESCO REF alone and that its marks/materials may not be reproduced, adapted, redistributed or used commercially without prior written authorisation.
- NHS Healthier Families and BBC Good Food pages were confirmed to exist, but commercial and derivative-use permissions for this app have not been documented. They remain unavailable too.
- Approved recipe records must carry source title, publisher/author where available, canonical URL, checked date, commercial-use approval, derivative-use approval, reviewer evidence and the recipe's explicit base-batch basis.
- Every scaled recommendation carries structured quantity provenance: source identity, checked date, original batch, target batch and scale factor. Seasonings, cooking fats, sweeteners and other subjective items remain manual unless a separately reviewed rule permits otherwise.
- No recipe data provider, subscription, paid service, database migration or external AI request was added.

**Code commits:** `6cfa0ddb2b9a1c343dc4b4d718dad00707d90fcd` (rights validation and provenance); `43d4f7eaf4fc9c091676a5be9e8d1dd229afb91a` (rights-pending source metadata); `f0cbb25cfa37252776d316ca0af48bec7a62e698` (tests); `71e33a6dfb22857d8472c0406558d66b6232011c` (remove unlicensed recipe text).

**Current behaviour:** No live recipe reference is eligible for quantity recommendations. The engine foundation is implemented, but usable recipe data remains blocked pending rights review and source approval. CI for the latest code commit is pending.


## Candidate recipe dataset review — 17 December 2026

- Reviewed Forkue Open Kitchen's public recipe-card dataset as a possible no-cost source for ingredient quantities. Its publisher states CC BY 4.0, commercial reuse with attribution, 2,672 cards and 13 Nigerian recipes including jollof, egusi and efo riro.
- The recipe-card dataset includes ingredient quantities and source links; full method steps are not exposed in the API and remain on Forkue's pages/embeds.
- Forkue's own editorial policy says its recipes are AI-assisted and not all are cooked in its test kitchen. Treat any imported quantities as a published variant requiring independent local review, not a canonical recipe or safety/nutrition authority.
- The source remains a research candidate only. No API call, dataset download, ingestion or integration has occurred.
- Full review and proposed pilot controls: [RECIPE-SOURCE-REVIEW-2026-12-17.md](RECIPE-SOURCE-REVIEW-2026-12-17.md).


### Rights-gate CI verification — 17 December 2026

- Code commit `71e33a6dfb22857d8472c0406558d66b6232011c` passed GitHub Actions run [#159](https://github.com/Babatunmise/persifix/actions/runs/50084445696).
- All 173 Ahuva tests passed; ESLint, TypeScript and the Next.js production build passed.
- Later commits in the branch are documentation-only.
- The Vercel GitHub integration automatically attempted a Preview after the branch update, but the platform rejected it under the free daily deployment limit. No Preview was created; no paid plan or billing setting was changed.
- The branch's current usable Preview remains an earlier build. Browser/device QA and authenticated founder testing remain outstanding.


## Founder clarification — global, simple meal companion (17 December 2026)

This clarification supersedes the recipe-catalogue direction introduced in the 17 December engineering notes. Ahuva is a **global cooking companion**, not a Nigerian recipe product and not a recipe-database product.

### The product experience

1. The user tells Ahuva what meal they want to make.
2. The user provides the ingredients they have or intend to use.
3. Ahuva understands the meal, ingredients, preparation and relevant context.
4. Ahuva guides the user towards better ingredient choices, useful substitutions and practical preparation decisions.
5. Ahuva helps the user make the meal they want, better.

Conversation should feel natural. Ask a short clarification only when a missing detail materially changes the guidance. Do not force a long staged questionnaire, recipe lookup, regional selection or separate quantity-planning workflow.

### What Ahuva is — and is not

- Ahuva works with meals from any cuisine or region. Do not privilege Nigerian dishes or any fixed catalogue.
- The user's meal and ingredients are the starting point. Ahuva understands them in context rather than trying to match every meal to a stored recipe.
- Ahuva may use AI to interpret meal descriptions, ingredient roles, cooking context and explain useful improvements.
- Suggestions are optional and clearly distinguished from the user's confirmed ingredients and choices.
- Preserve the dish's identity, culture, taste, cooking style, budget and the user's preferences.
- Quantity advice is given when useful to the cooking task, not as portion policing. The user decides what and how much to cook and eat.
- Do not invent exact quantities, nutrition facts, cooking times, temperatures or safety assurances. Where precision is not supported, explain the uncertainty and give practical qualitative guidance.
- No recipe catalogue, recipe-source integration, regional recipe dataset or external recipe API is required for the core experience.

### Engineering direction

Simplify the existing V2 journey around one meal conversation and one clear ingredient workspace. Reuse the current meal understanding, ingredient interpretation, cooking assistant and confirmed-versus-suggested state where they help. Remove unnecessary intermediate stages and avoid adding new subsystems. The existing recipe-template engine/registry is not the product's intelligence foundation and must not sit in the critical path; leave it isolated unless later evidence shows a real user need.

The core intelligence loop is: **meal + user ingredients → contextual understanding → practical improvements → cooking guidance**.

### Immediate implementation priority

Audit the current Kitchen Studio screen and simplify its interaction to this loop. Then test representative meals from multiple cuisines, including unfamiliar and mixed preparations, user corrections, incomplete ingredient lists and different cooking styles. Do not build a dataset or regional catalogue to achieve global coverage.


## Founder product clarification — Kitchen Studio as informed meal consultation (27 December 2026)

**Status: Founder-agreed product direction; experience redesign not yet specified or authorised.** This clarification supersedes older V2 wording that positions Kitchen Studio as a meal-improvement workflow, portion coach, recipe assistant, or source of unsolicited cooking directives. The current implementation remains a review candidate; this document update does not authorise code or UI changes.

### Experience intent

Kitchen Studio should feel like consulting a knowledgeable meal and cardiovascular-health consultant during meal preparation. Its business is to help the user understand what goes into their meal through the ingredients they provide, explain the ingredients' meaningful contributions and cardiovascular-health relevance, and reveal useful facts that help the user understand what they are preparing.

### Simplified product logic

- User describes the meal and provides the ingredients.
- Ahuva interprets the ingredients in the context of the meal and preparation.
- Ahuva explains what those ingredients contribute and the relevant cardiovascular implications.
- Ahuva presents useful, concise, evidence-grounded facts and explains why they matter.
- The user remains free to decide what to do. The consultation does not require a change to the meal.

### Intelligence requirements

- Move beyond ingredient recognition: provide contextual interpretation and useful discoveries, not just a restatement of inputs.
- Connect each important fact to the user's actual meal and explain the cardiovascular relevance plainly.
- Prioritise high-value facts; avoid generic advice, exhaustive nutrient dumps, and unnecessary questioning.
- Distinguish verified information, general evidence, estimates, and unknowns. Never fabricate values or effects.
- Inform rather than instruct. No unsolicited commands, portion policing, food shaming, or assumption that the user wants to modify the meal.
- Preserve the user's meal identity, culture, taste, budget, preparation choices, and agency.
- Ask a clarification only when it materially changes the reliability or meaning of the explanation.

### Not yet decided

The exact interaction pattern, how the consultant-like feeling is achieved, how facts are organised and revealed, what sources are displayed, and how the experience handles follow-up questions remain open for the founder's next review. This note is not a wireframe, UI specification, AI prompt, or implementation ticket.

### Scope hold

For now, update documentation only. Do not modify the current preview, UI, code, AI prompts, backend, data model, provider gates, or deployment. Do not activate DeepSeek or any other provider. Wait for the founder's further review and explicit approval of the revised experience scope.
