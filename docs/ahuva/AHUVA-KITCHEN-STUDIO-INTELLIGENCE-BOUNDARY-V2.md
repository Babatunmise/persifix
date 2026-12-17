# Ahuva Kitchen Studio — Intelligence Boundary Contract V2

**Status:** Proposed engineering contract. Not approval to activate an external provider.  
**Date:** 17 December 2026  
**Applies to:** Kitchen Studio V2  
**Related:** `AHUVA-KITCHEN-STUDIO-BUILD-SPEC-V2.md`, `AHUVA-COOKING-INTELLIGENCE-CONTRACT-v1.md`

## 1. Purpose

This contract defines how an intelligence layer may support the approved Kitchen Studio experience:

1. Understand the meal the user already wants to prepare.
2. Identify likely preparations and let the user correct the interpretation.
3. Ask only the next necessary clarification, attached to the relevant preparation.
4. Understand ingredient identity and cooking context.
5. Offer optional, practical ingredient improvements that preserve the meal's identity, culture, taste, budget and cooking method.
6. Provide preparation-specific quantity guidance only when its basis is explicit and defensible.
7. Help organise cooking steps without inventing food-safety instructions.

The intelligence layer is an assistant to the cook, not a director of the eater.

## 2. Approval and activation boundary

- External AI approval remains **closed**.
- DeepSeek is the provider selected in the canonical handover, but selection is not permission to transmit user data.
- No provider request may occur until the founder has approved the data-processing, privacy, retention, consent, security and cost review.
- The current V2 UI must continue to work without an external provider.
- No feature flag, environment variable, provider key, deployment setting or external integration may be activated as part of this contract.
- The legacy `/api/kitchen/route.ts` is not an approved integration path. It contains a hard-coded sodium dictionary and a 100 mg fallback for unknown ingredients. Do not reuse it.
- The existing `/api/kitchen/assist` and V1 contract may inform security requirements, but must be reviewed and adapted before V2 integration.

## 3. Data minimisation

### Permitted task context, subject to explicit consent
- Meal description entered for the current cooking session.
- User-confirmed preparation names.
- Ingredient names and user-entered amounts/units.
- Cooking-method preferences supplied for this meal.
- Preparation-specific intended-use choice (one occasion, extended use, undecided).
- The current clarification question and only the context needed to answer it.

### Prohibited by default
- Blood pressure readings, diagnoses, medication lists, laboratory results or clinical records.
- User profile, account identifiers, contact details, precise location or unrelated chat history.
- Data from other Sanctos modules or caregivers.
- Hidden inferences about health status, income, religion, ethnicity or household circumstances.

The server must construct the minimum request payload for the current task. Never send the entire Sanctos profile or conversation transcript.

## 4. Consent and user control

- The user must receive a clear explanation of what information is sent, to which provider and for what purpose before the first external request.
- Consent must be explicit, recorded in the approved way and revocable.
- No background, prefetch or speculative provider calls.
- A user who declines external AI must still be able to use deterministic preparation review, ingredient entry, shopping list, local draft save and cooking notes.
- Ingredient improvements are suggestions, never silent edits. The user chooses whether to add them to cooking notes or ingredients.
- Do not shame, restrict or prescribe eating portions.

## 5. Request envelope

The future route should accept a strict, versioned task envelope. Example shape (illustrative, not an active endpoint):

```ts
type KitchenTask =
  | "understand_meal"
  | "clarify_ingredient"
  | "suggest_improvements"
  | "organise_cooking_steps";

type KitchenRequestV2 = {
  schemaVersion: 2;
  task: KitchenTask;
  meal: { description: string };
  preparations: Array<{
    id: string;
    name: string;
    intendedUse: "single_occasion" | "extended_use" | "undecided" | null;
    ingredients: Array<{
      name: string;
      amount?: string;
      unit?: string;
    }>;
    cookingPreference?: string;
  }>;
  currentQuestion?: {
    preparationId: string;
    questionId: string;
    answer?: string;
  };
};
```

The server must validate the schema, cap payload size and reject unknown task types, unexpected fields and invalid preparation references. Authentication, rate limiting and CSRF protections are mandatory.

## 6. Response envelope and provenance

All model output must be structured and schema-validated before it reaches the UI. The response should distinguish:

- Meal interpretation.
- One next clarification question, if needed.
- Optional improvement suggestions.
- Quantity guidance, if and only if a valid basis exists.
- Cooking steps, if and only if supported.

Every quantity suggestion must include a basis and provenance:

- `user_recipe_scale`: deterministic ratio derived from a user-supplied original batch and target batch. Preserve the original amount and show the factor.
- `verified_recipe_source`: named source, retrievable reference, retrieval date, original batch basis and any relevant uncertainty.
- `user_entered`: the user's own amount, not an Ahuva recommendation.

If no defensible basis exists, return no recommended amount. Ask the user for their usual amount or a reference recipe; do not invent a plausible-sounding number.

Model confidence language is not a substitute for evidence. A generated quantity without a source is still an unsupported quantity.

## 7. Ingredient improvements

- Improvements must be optional, meal-aware and practical for the user's stated context.
- Preserve the identity of the meal. Do not turn familiar dishes into unrelated recipes.
- Explain the trade-off briefly (taste, texture, cost, availability or cooking method).
- Do not invent ingredient availability, prices, nutrient values or clinical outcomes.
- Do not automatically scale seasonings, salt, stock cubes, cooking fats, sweeteners, liquids or unclassified ingredients.
- Unknown ingredients remain valid user-entered items and must not be silently renamed or removed.

## 8. Cooking and food-safety boundaries

- Do not invent cooking times, temperatures, storage durations, reheating instructions or food-safety assurances.
- If a preparation is intended for more than one occasion, retain that user intent but do not infer how long it is safe to store.
- Any future food-safety advice requires authoritative, jurisdiction-appropriate source material and explicit review.
- Allergies, intolerances and clinical dietary restrictions must remain distinct and must not be inferred from ingredient names alone.

## 9. Failure behaviour

- If the approval flag is absent, false or invalid, fail closed without making a provider request.
- If consent is absent or revoked, fail closed.
- If the provider times out, returns malformed output or fails validation, preserve the user's current session and show a clear retry or deterministic fallback.
- Never turn an AI failure into a guessed quantity, sodium estimate, nutrient value or safety instruction.
- Logs must redact user-entered meal/ingredient content unless an approved retention policy explicitly permits it.

## 10. Cost controls

- No new paid provider, subscription, gateway or database service without explicit founder approval.
- No background generation or repeated calls while the user types.
- One provider call per explicit user action, with bounded context, output and token budgets.
- Add per-user rate limits and usage visibility before enabling the provider.
- Do not weaken privacy or safety controls to reduce cost.

## 11. Acceptance criteria before activation

- [ ] Founder approval of the provider and data-processing review.
- [ ] Explicit user consent UX and revocation path.
- [ ] Server-side authentication, schema validation, rate limiting, CSRF and payload caps.
- [ ] No clinical profile or unrelated Sanctos data in the request.
- [ ] Strict structured response validation and provenance for every suggested quantity.
- [ ] Tests for unsupported quantities, malformed output, unknown ingredients, provider failure and consent denial.
- [ ] Redacted logging and retention controls reviewed.
- [ ] Cost caps and usage visibility.
- [ ] Security review of the exact route and provider adapter.
- [ ] No production activation until the founder separately approves it.

## 12. Current implementation status

- Deterministic meal decomposition and ingredient recognition: implemented as first-pass helpers.
- User-confirmed preparation review and progressive clarifications: implemented.
- Local draft persistence, preparation-specific shopping list, user-entered cooking sequence and optional batch scaling: implemented.
- Provider-independent AI contract: documented here.
- External AI provider integration: not implemented or activated.
- Recipe-specific quantity recommendations and generated cooking instructions: not implemented.
- This contract does not change the closed approval gate.


## 13. Provider error diagnostics helper
- `src/lib/ahuva/deepseek-failure.mjs` maps known provider failures to a fixed allowlist of categories.
- User-facing messages are fixed strings; raw provider messages must not be echoed because they may contain user content.
- Diagnostic identifiers are short and allowlisted. Arbitrary provider text is not a log field.
- This helper is a future integration scaffold only. It does not make a provider request and does not change the closed approval gate.


### Gate implementation note
The future route must use both approval flags in addition to per-request consent:
- SANCTOS_EXTERNAL_AI_APPROVED=true (global founder approval).
- SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED=true (feature-specific Preview approval).
- VERCEL_ENV=preview.

The helper src/lib/ahuva/cooking-assist-gate.mjs enforces all three. Missing, malformed or false values fail closed. The helper is not a provider activation and no environment setting was changed.


## 14. Consent-gated UI integration
- Kitchen Studio now contains a feature-flagged assistant panel for meal review, improvements, guided cooking and follow-up.
- The user must explicitly consent for each request; the UI discloses that the meal and cooking context is sent to DeepSeek.
- The client requires an authenticated Supabase session and sends only the current cooking session context.
- The server requires Preview environment, the global approval flag, the feature-specific Preview approval flag and per-request consent.
- The panel's public feature flag is a visibility control only; it does not bypass the server-side gates.
- No environment flag has been changed and no provider request has been made.


## 15. Separate meal-understanding endpoint
- The initial meal screen can request meal decomposition through the authenticated /api/kitchen/understand route.
- Only the meal description and the user's explicit ambiguity answers are sent for that task; no ingredients, health profile or unrelated account data are included.
- The route requires Preview, the global external-AI approval flag, the meal-understanding-specific Preview flag and per-request consent.
- Cooking assistance uses a separate feature-specific Preview flag and the same global approval flag.
- Public UI flags only control visibility. Server-side gates remain authoritative.
- Manual deterministic setup remains available when the AI task is disabled.
- No provider request or environment change has occurred.


## 16. Current validation evidence
- CI run #135 passed on commit d8071ff08e900e9226d6ac7abf703bf806b569fa.
- 166 Ahuva tests passed; ESLint, TypeScript and Next.js production build passed.
- These checks validate the code and compilation only. They do not constitute provider approval, data-processing approval, browser QA or production readiness.
- No provider request or environment flag change has occurred.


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


## 17. Consent disclosure validation
- CI run #156 passed on code commit 57d297b1565551e3fb71ed6bb989c8229b5c36bc.
- 175 Ahuva tests passed; ESLint, TypeScript and Next.js production build passed.
- This verifies code and compilation only. It does not satisfy the outstanding durable-consent, cross-border transfer, provider retention/deletion or legal-review requirements.


## Recipe content rights and provenance gate — 17 December 2026

A recipe source may be used to generate in-product ingredient quantities or cooking instructions only when both factual review and content-use rights are evidenced.

Required source record:
- Canonical title, publisher/author, URL and checked date.
- Explicit commercial-use approval.
- Explicit derivative/adaptation-use approval.
- Evidence reference and reviewer record for those approvals.
- Exact base-batch ingredient and unit.
- Per-ingredient quantity, unit, category and scaling policy.
- Preparation steps with source provenance; durations/temperatures only where the source explicitly supports them and the intended food context is appropriate.

The engine must fail closed if either rights approval is absent, pending or revoked. A URL, attribution, public availability, “source checked” label or user-facing citation does not establish a licence.

The current four recipe references are metadata-only and rights-pending. They must not produce matches, quantities or cooking steps. The two Nigerian culinary-heritage references are published by the Read and Earn Federation for UNESCO (UNESCO REF); do not describe their material as published or endorsed by UNESCO. The organisation's own disclaimer reserves commercial reproduction/adaptation rights.

No copied recipe ingredient lists or method text may be restored to the registry until permission is documented. Prefer sources with clear commercial and derivative-use licences. A recipe supplied by a user is a separate user-origin record and must not be represented as a verified published source.

For every quantity recommendation, return provenance that identifies the exact source, original batch, target batch, factor and checked date. If no eligible source matches, return no numeric recommendation and preserve the user's own amount.


## Founder clarification — global meal understanding, not recipe retrieval (17 December 2026)

Ahuva is a global cooking companion. The core experience must not depend on a fixed recipe catalogue, region-specific dataset or recipe API.

The user provides:
- the meal they want to make; and
- the ingredients they have or intend to use.

The assistant understands the meal and ingredients in context, asks only essential clarifying questions, then offers practical and optional improvements and cooking guidance. It should recognise cuisine and preparation context from the user's description without forcing a cuisine selector or requiring an exact catalogue match.

AI is used for contextual understanding and explanation. Deterministic application logic retains session integrity, confirmed-versus-suggested ingredient state, input/output validation, security, cost limits and any supported calculations.

Do not fabricate quantities, nutrient facts, food-safety claims, cooking times or temperatures. A source-backed recipe database is not required for ordinary meal understanding or qualitative ingredient improvements. If exact numeric quantities cannot be supported, preserve the user's amount, explain the uncertainty, and ask a concise question if needed.

Do not make Nigerian cuisine the default or sole coverage. Test globally across diverse cuisines and cooking methods. The product is not a recipe search engine, meal-plan generator, portion-control system or clinical consultation.
