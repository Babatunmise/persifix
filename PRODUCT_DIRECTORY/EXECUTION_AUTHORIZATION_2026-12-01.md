# Ahuva and Kitchen Studio — Engineering Authorisation Addendum

**Date:** 1 December 2026  
**Status:** Founder-authorised for isolated-branch implementation and validation  
**Authority:** Founder instruction in the Executive Office conversation on 1 December 2026  
**Repository:** `Babatunmise/persifix`  
**Branch:** `ahuva/phase-1-short-term-cooking`

## 1. Decision

The founder has authorised Argus to proceed with the Ahuva entry experience and the Kitchen Studio parent homepage, in addition to the previously authorised isolated Short-term Cooking implementation.

The Product Directory remains the governing product specification. This authorisation does not permit the implementation to invent missing product behaviour, data, clinical rules, or persistence.

## 2. Authorised scope

### Ahuva entry
- Replace the direct redirect into Cooking with a concise Ahuva overview.
- Present the six distinct destinations: Kitchen Studio, Snacking, Eating Out, Food Given to Me, Fruits, and Alcohol.
- Preserve the distinct purpose and context of each destination.
- Make Kitchen Studio the active destination and clearly distinguish experiences that are not yet implemented.
- Provide navigation into the relevant destination without implying that an unfinished experience is functional.

### Kitchen Studio homepage
- Provide a dedicated parent workspace at the Kitchen Studio route.
- Present the three primary destinations in the specified order: Cooking, Pantry, Grocery Intelligence.
- Include Kitchen Status as an interpretive overview based only on confirmed Pantry ingredients and confirmed Available Saved Preparations.
- Include Available Food / Saved Preparations as a distinct section with a clear empty state.
- Provide navigable destination entry screens for Pantry, Grocery Intelligence, and Saved Preparations.
- Keep Short-term and Long-term Cooking inside Cooking; Long-term Cooking is not a fourth Kitchen Studio destination.

### Navigation and presentation
- Make Ahuva the food-companion entry in the existing bottom navigation.
- Preserve authentication protection on Ahuva and Kitchen Studio routes.
- Use responsive, accessible navigation and clear destination labels.
- Align application metadata with Sanctos' global Heart Health Companion identity.

## 3. Explicit limits

This authorisation does **not** approve:
- Database schema changes, migrations, or production data writes.
- External AI activation or unreviewed AI-generated nutrition/clinical guidance.
- Invented ingredient inventory, purchase status, saved preparations, quantities, freshness, consumption, or nutrition values.
- Full Pantry, Grocery Intelligence, or Saved Preparation workflows where required data models, controlled taxonomies, evidence sources, and acceptance details remain open.
- Production merge, release, or deployment.

The Pantry, Grocery Intelligence, and Saved Preparations screens may explain their purpose and route users through the workspace, but must not pretend to store or manage records until the shared data model and corresponding acceptance criteria are approved and implemented.

## 4. Acceptance criteria for this authorised increment

1. Entering Ahuva presents the overview and all six distinct destinations rather than redirecting straight into Cooking.
2. Kitchen Studio is clearly identified as one Ahuva destination.
3. Entering Kitchen Studio opens its own homepage.
4. The homepage presents Cooking, Pantry, and Grocery Intelligence as its three primary destinations in that order.
5. Long-term Cooking remains within Cooking.
6. Kitchen Status does not infer inventory, depletion, dietary adequacy, or consumption.
7. Available Food contains only user-confirmed saved preparations; an honest empty state is shown when none exist.
8. Destination screens do not claim persistence or functionality that has not been implemented.
9. Ahuva and Kitchen Studio routes retain authentication protection.
10. The experience is responsive, keyboard navigable, and uses clear accessible labels.
11. Automated tests, lint, TypeScript, and production build pass on the resulting branch.
12. The pull request remains unmerged and no production deployment occurs without separate founder approval.

## 5. Next work after this increment

Complete the detailed Pantry and Grocery Intelligence requirements, define the shared data and event model, complete Saved Preparation interactions and food-safety rules, and validate the connected Kitchen Studio journey before authorising those functional implementations.

Short-term Cooking remains the active Ahuva delivery batch. The new homepage work is an integration and navigation layer, not a declaration that the full Ahuva or Kitchen Studio experience is complete.

## 6. Implementation record — 1 December 2026

The authorised entry and navigation increment has been added on the isolated branch:

- `src/components/AhuvaHome.tsx`
- `src/components/AhuvaDestination.tsx`
- `src/components/KitchenHub.tsx`
- `src/components/KitchenStudioSection.tsx`
- `src/components/CookingHub.tsx`
- `src/components/LongTermCooking.tsx`
- `src/app/ahuva/page.tsx`
- `src/app/ahuva/[destination]/page.tsx`
- `src/app/kitchen/pantry/page.tsx`
- `src/app/kitchen/grocery-intelligence/page.tsx`
- `src/app/kitchen/saved-preparations/page.tsx`
- `src/app/kitchen/cooking/page.tsx`
- `src/app/kitchen/cooking/short-term/page.tsx`
- `src/app/kitchen/cooking/long-term/page.tsx`
- `src/components/AhuvaKitchen.tsx`
- `src/components/BottomNav.tsx`
- `src/app/layout.tsx`

The Cooking destination now opens a separate journey chooser. Short-term Cooking has its own route and an optional servings/proportions step; Long-term Cooking has a separate in-design route within Cooking. The destination screens are intentionally orientation-only. Persistent shared records and the full destination workflows remain outside this increment. The current pull request must pass CI at its latest head before this increment is reported as tested.


## 7. Preview configuration and deployment record — 1 December 2026

- Restored the original authenticated sign-in / account-creation entry after identifying that a temporary holding page had replaced it and stranded signed-out preview users.
- Configured `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel for Preview deployments of `ahuva/phase-1-short-term-cooking` only.
- Both values point to the isolated disposable Gate B Supabase project. They are not configured for Production by this change.
- Triggered a fresh Vercel Preview deployment from commit `5e237f475f7821b56f05412ea16bc5b3b0e67553`; deployment `dpl_67SdV4rTJRjVwdgcFfxwvfmb1rci` reached `READY` and its Vercel deployment status reported success.
- This confirms environment configuration was present in a successful build/deployment. It does not yet verify real sign-in, Supabase permissions, or the authenticated Ahuva journey; those remain acceptance tests.
- No Supabase schema, migration, data write, Production environment variable, production deployment, or PR merge was performed.


## 8. Founder-authorised unified Cooking architecture — 2 December 2026

**Authority:** Explicit founder direction in the Executive Office conversation on 2 December 2026. This section supersedes the earlier Short-term / Long-term route split and the corresponding implementation record in Section 6.

### Decision and authorised isolated-branch work

- Cooking must have one user-facing entry route and one continuous session. Users describe what they want to prepare; they do not choose Short-term Cooking or Long-term Cooking.
- The existing Short-term Cooking implementation becomes the unified Cooking route.
- Remove the separate Cooking journey chooser and separate Long-term Cooking route. Legacy URLs should redirect to the single canonical Cooking route rather than expose a second mode.
- During clarification, Ahuva determines which individual preparations need intended-use clarification and asks whether each is for one eating occasion or is intended to be kept and eaten across multiple occasions/days.
- Classification belongs to each preparation independently. A single session may contain immediate-use and extended-use preparations together.
- The answer controls which additional batch, yield, cooling, storage, handling, and food-safety details are relevant. The user's intended duration is not proof that food remains safe for that duration.
- Preserve all existing ingredient identity, per-preparation ingredient-use, provenance, uncertainty, deterministic calculation, and clinical-safety boundaries.

### Explicit limits remain unchanged

This authorisation does not approve database schema changes, migrations, production data writes, food dataset selection or ingestion, external AI activation, clinical Guidance activation, PR merge, production changes, release, or deployment. The implementation remains isolated to the feature branch and must pass automated validation and authenticated user-journey review. No AI-driven classification should be claimed until a model integration is separately authorised, implemented, and verified.

### Supersession note

The earlier description of separate Short-term and Long-term journeys in Sections 2 and 6 is historical implementation context only. The 2 December unified Cooking direction governs current product and engineering work. The Product Directory's `COOKING_EXPERIENCE_SPEC.md` is the authoritative functional specification.


## 9. Founder-authorised product requirement — AI-led meal decomposition — 2 December 2026

**Authority:** Explicit founder direction in the Executive Office conversation on 2 December 2026. This adds a required product capability to the existing unified Cooking scope; it does not create a separate Cooking route or authorise external AI activation.

- Ahuva must interpret a natural-language meal entry containing multiple dishes as distinct preparations. For example, “rice with vegetable soup” must be represented as separate rice and vegetable-soup preparations linked to the same meal.
- Each preparation must retain independent ingredients, ingredient uses, amounts, method, lifecycle intention, batch context and assessment.
- Ahuva must determine independently which preparation needs intended-use clarification. One preparation may be for one occasion while another is intended across several days.
- Clarification must be selective, relevant and preparation-specific. Do not ask the user to classify every preparation when the intention is already clear or immaterial.
- Never copy one preparation's lifecycle answer to another or infer extended use from dish type, cuisine, customary practice or quantity alone.
- Let the user correct an incorrect decomposition without forcing them to re-enter the meal.
- AI interpretation is a proposal, not confirmation. Structured records and safety-relevant lifecycle decisions must retain explicit user confirmation where required.

**Implementation sequence:** First complete authenticated Preview and unified Cooking acceptance. Then implement and validate AI-led preparation decomposition and clarification targeting within the same unified Cooking session. External AI provider integration or activation remains separately gated. No database changes, merge, production changes, or Production deployment are authorised by this addendum.


## 10. Founder-authorised Ahuva AI meal understanding — 2 December 2026

**Authority:** The founder explicitly approved DeepSeek integration for Ahuva Cooking in the Preview environment, subject to the safeguards below. This is a narrow exception for meal understanding only; it does not approve general external-AI activation.

**Approved capability:**
- Interpret one user-authored meal description and propose distinct preparations linked to the same meal.
- Surface genuine uncertainty about preparation boundaries instead of silently splitting or merging dishes.
- Treat every model interpretation as a proposal that the user can correct; it is not a confirmed record.
- Keep ingredient discovery, quantities, lifecycle decisions, nutrition calculations and clinical assessment outside this first AI request.

**Mandatory safeguards and boundaries:**
- The user must explicitly consent before each meal description is sent to DeepSeek.
- Send only the meal description required for decomposition. Do not send account identifiers, profile data, blood pressure, medication, allergies, diagnoses, health conditions, dietary restrictions or stored records.
- Reject descriptions containing detected medical, allergy, medication or dietary-restriction context rather than transmitting them.
- Retain authentication, fixed rate limits, bounded request size, direct-identifier redaction, server-side credentials, strict output validation and timeout/failure handling.
- Use a dedicated Preview-only gate, restricted to the Ahuva Cooking route and the approved engineering branch. Do not set or rely on the global `SANCTOS_EXTERNAL_AI_APPROVED` flag; Journal and Narrator remain disabled.
- No external transmission is permitted until DeepSeek's applicable API terms, data-processing arrangements, processing region, retention and training-use position have been reviewed and accepted, and a Preview-only API credential is configured.
- No database changes, persistence, clinical/nutrition calculations, Production credentials, Production deployment, merge or release are authorised by this approval.

**Implementation checkpoint:** Code has been added on `feat/ahuva-deepseek-meal-understanding-preview`. The Preview build is READY. A project-scope Preview-only DeepSeek credential is configured, but the scoped runtime gate is deliberately set to false pending review and explicit acceptance of the provider's data-processing risk. This is implementation progress, not successful live AI acceptance.


## 11. Previous one-time synthetic DeepSeek connectivity test — 2 December 2026 (closed unused)

**Historical authority:** The founder approved exactly one synthetic, non-personal meal-description request to DeepSeek from the isolated authenticated Preview experience, solely to verify the live API connection. The founder deferred performing it, and no request was sent. The one-request window was subsequently closed in Vercel configuration.

**Previously proposed input (not currently authorised for submission):**

> Steamed rice, grilled chicken, and sautéed green beans.

**Conditions:**
- The request must be initiated by the founder from their own authenticated Sanctos Preview session.
- The founder must provide the explicit in-product consent before submission.
- Submit exactly once. This approval does not authorise retries, additional test prompts, real meal records, personal information, health information, or ongoing provider activation.
- The endpoint's existing authentication, rate limiting, consent, data minimisation, redaction, sensitive-context rejection, server-side credential, output validation, and no-store controls must remain in place.
- Do not bypass authentication or weaken a safeguard to complete the test.
- Inspect runtime logs to establish whether the request was made and whether the response passed validation. Do not claim success from page delivery or a successful build.
- If the request fails, diagnose first. A second provider request requires fresh explicit founder approval.
- Once the single test is verified, redeploy the Preview with `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=false` when the deployment limit permits.

**Risk boundary:** This is a narrowly scoped founder-approved synthetic connectivity test only. It is not acceptance of DeepSeek for personal or health data, not general acceptance of all provider terms, and not approval for Production use or any other Sanctos feature. DeepSeek remains the only provider authorised for this specific Ahuva increment; no OpenAI or alternative-provider substitution is permitted.

**Current execution state — 3 December 2026:** No provider request has been sent. The branch-scoped Preview gate is currently `false`; its environment record explicitly says the previous one-request window is closed and must remain disabled until an authenticated synthetic test session is available and explicitly approved. Treat the 2 December approval as historical, not active permission. The latest READY deployment was built before the gate was reset and retains its earlier build-time snapshot; a fresh deployment is required to guarantee the gate is false. The Preview-only DeepSeek credential is configured at project scope, but provider data-processing risk review/acceptance remains outstanding. Any future request requires fresh explicit founder approval, an intentionally opened one-request Preview gate, the founder's authenticated session, and in-product consent. No Production change, database change, merge, or release is authorised by this section.
