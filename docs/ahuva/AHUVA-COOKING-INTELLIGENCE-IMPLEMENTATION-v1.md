## Validation result — DeepSeek cache-isolation change — 4 December 2026

GitHub Actions **run #329 (`47356850036`) completed successfully** for implementation commit `b93908200a8767830844523148600ac094e4d9ae`. The Ahuva unified Cooking job passed:
- meal and preparation recognition tests;
- Ahuva lint;
- TypeScript type-check;
- full Next.js production build.

The workflow's compatible dependency security update step completed; its optional lockfile auto-commit step was skipped, so no CI-generated lockfile commit was made.

The Vercel status check remains failed specifically because of the account build-rate limit. This is separate from GitHub CI and does not invalidate the passing source checks. No READY Preview exists for the updated commit. All three branch-scoped Preview flags remain false. No DeepSeek request was made.

**Next:** Wait for the Vercel build-rate limit to clear before creating a Preview; do not create repeated failed deployments. In parallel, complete the provider privacy/contractual inquiry and full Cooking endpoint review. Keep Production closed.


## DeepSeek cache-isolation hardening — 4 December 2026

### Why this change was made

DeepSeek's official Chat Completions documentation exposes an optional `user_id` field. Its Rate Limit & Isolation guide states that this field can isolate KV cache per business-side user for privacy management and advises against including personal information in the value. The API Context Caching guide says disk caching is enabled by default and unused entries are usually cleared within hours to a few days.

Official references:
- [DeepSeek Chat Completions API](https://api-docs.deepseek.com/api/create-chat-completion/)
- [DeepSeek Rate Limit & Isolation](https://api-docs.deepseek.com/quick_start/rate_limit/)
- [DeepSeek Context Caching](https://api-docs.deepseek.com/guides/kv_cache/)

### Code change

On `feat/ahuva-kitchen-studio-completion`:
- `src/app/api/kitchen/route.ts` now imports Node's `randomUUID` and sends a fresh one-time `user_id` with each DeepSeek request.
- `src/app/api/kitchen/assist/route.ts` does the same for the full Cooking assistant.
- `src/components/AhuvaKitchen.tsx` updates both consent notices to disclose the temporary random request ID and explain that it is not linked to a Sanctos account.
- No Sanctos account ID, email, stable user hash or other account identifier is sent to DeepSeek.
- A fresh ID per request prioritises cross-request isolation; it intentionally does not preserve cache reuse between separate calls from the same Sanctos user. This is an explicit privacy/performance trade-off to verify in Preview.
- The change does not alter provider selection, API payload scope, endpoint gates or Production settings.

### Validation and current state

- Latest code update commits:
  - `9147ce0a90e3d40493a26114676bc66f43c91345` — meal understanding endpoint.
  - `6ec346f1c11317babaf8069c0421060c7e24b1a9` — full Cooking assistant endpoint.
  - `b93908200a8767830844523148600ac094e4d9ae` — consent UI.
- GitHub Actions run #329 (`47356850036`) is in progress. No passing result is claimed yet.
- Vercel still reports the build-rate limit; no READY Preview exists for the updated code.
- Both server-side AI Preview gates and the client enable flag remain explicitly false. No provider request has been made.

### Next actions

1. Verify run #329 completes successfully and review any lockfile/security changes it makes.
2. Continue reviewing the full Cooking assistant request/response safeguards.
3. Obtain written API-specific provider clarification on downstream end-user retention/deletion, training/service-improvement and opt-out, processing region, cache isolation defaults, subprocessors, security/incident commitments and DPA/cross-border terms.
4. Restore a READY Preview after Vercel's build-rate limit clears.
5. Verify authenticated manual Cooking and consent UX without provider calls.
6. Request fresh explicit approval for a synthetic DeepSeek Preview test. Production remains separately gated.


# Output-guard validation completed — 4 December 2026

Corrected the JavaScript regex syntax in commit `b4d9f8930f75c7c0cedb676000cd7c3f0da545de`. GitHub Actions run #326 (`47356454258`) passed the full Ahuva unified Cooking checks: meal/preparation tests (including the five new qualitative cardiovascular/dietary-claim regression cases), lint, TypeScript checking and full Next.js build. The prior run #325 syntax failure is retained as historical evidence and was corrected.

Vercel still reports `upgradeToPro=build-rate-limit`; no READY Preview exists for the corrected commit. Branch-scoped isolated Supabase Preview configuration is prepared, and both server gates plus the client assistant flag remain false. No provider request or Production action occurred.

---

## Verified DeepSeek Preview configuration and provider due diligence — 4 December 2026

This entry is the current verified configuration and provider-policy record.

### Vercel environment inventory (metadata only; secrets not decrypted)

For `feat/ahuva-kitchen-studio-completion`, Vercel now has:
- Branch-scoped Preview `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, with comments identifying the isolated disposable Ahuva Gate B Supabase Preview project. Values remain encrypted and were not viewed.
- Branch-scoped `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=false`.
- Branch-scoped `SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED=false`.
- Branch-scoped `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_ASSISTANCE_ENABLED=false`.
- A shared Preview `DEEPSEEK_API_KEY` exists at project level, with no branch override on this implementation branch. Its value was not decrypted or exposed. The inventory did not show a Production DeepSeek key.

This means the isolated Supabase Preview configuration and provider credential are present in Vercel metadata. The three branch-specific gates remain explicitly false, so no DeepSeek request or UI enablement is authorised by configuration. Do not change those values without the documented approval gate.

### Official DeepSeek policy findings (reviewed 4 December 2026)

- The Open Platform Terms effective 29 April 2026 apply specifically to API/developer use. Sections 3.2–3.4 make the downstream developer responsible for its application, user-facing privacy disclosure, consent or other legal basis, user rights handling and technical/organisational security controls.
- Section 5.5 explicitly says processing rules for end users of downstream developer applications are **not covered** by DeepSeek's general Privacy Policy; Sanctos must disclose its own processing rules.
- DeepSeek's 10 February 2026 Privacy Policy says the services are not intended to process sensitive personal data, including health data; it describes use of personal data to improve services and train technology, and identifies an opt-out right. It also says personal data is directly processed and stored in the People's Republic of China.
- The policy gives variable retention language ("as long as necessary") and an example of retaining account inputs for as long as the account exists. It does not provide a fixed API prompt retention period in the reviewed public text.
- Because the general Privacy Policy expressly excludes downstream app end-user processing, its training opt-out, retention and deletion provisions cannot be assumed to govern Sanctos end-user API payloads. The public materials reviewed do not establish a downstream API-specific no-training commitment, zero-retention mode, fixed deletion SLA, or alternative regional processing commitment.
- The API Terms also provide broad "as is/as available" disclaimers and limit DeepSeek's liability (including a cap tied to fees consumed in the preceding twelve months). This reinforces the need for Sanctos to own clinical correctness, deterministic nutrition calculations, safety and service fallback.

Official references:
- [DeepSeek Open Platform Terms of Service](https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html)
- [DeepSeek Privacy Policy](https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html)

### Readiness conclusion

**Engineering prerequisites:** Current branch has an isolated Supabase Preview configuration and a shared encrypted Preview DeepSeek credential. Current commit `d4337bb5b698decb916bc35c6b912251d25a2a14` passed GitHub Actions run #318, including tests, lint, TypeScript and Next.js build.

**Still not ready for provider testing:** Vercel has no READY Preview for commit `d4337bb`; latest implementation deployment attempts are still older failed builds, and the current Vercel status is build-rate limited. Provider API privacy/contractual answers are outstanding. The branch's two server-side AI gates and client UI flag remain false. No provider request has been made.

### Next work

1. Keep all three branch gates false.
2. Complete a focused review of the full-assistance request schema and response guard, especially free-text conversation minimisation, medical/allergy context exclusion and rejection of unreviewed nutrition/clinical claims.
3. Obtain written API-specific clarification from DeepSeek on downstream end-user payload retention/deletion, training/service-improvement use and opt-out, processing region, subprocessors, security/incident commitments and DPA/cross-border terms.
4. Restore a READY Preview from the current implementation commit when Vercel's build-rate limit permits.
5. Verify authenticated manual Cooking and AI consent UX without making provider calls.
6. Present a fresh explicit approval request for a synthetic end-to-end DeepSeek Preview test.
7. Keep Production activation separate and unapproved.


# Clinical-output guard hardening — 4 December 2026

Expanded the Cooking assistant output contract to reject qualitative cardiovascular suitability claims (including heart-healthy, blood-pressure-friendly, supports cardiovascular health, suitability for hypertension, and low-sodium/low-salt claims) in addition to numeric nutrient values, explicit clinical outcomes and food-safety/storage instructions. Added five regression cases.

Commits: helper `b7990b9b5a9d3e9aa8203e353589a1216eaa2103`; tests `404b8a2e8e92f1e07c005de3b5c778c1dd6203a3`. A direct regex smoke check blocked all five examples. Full GitHub Actions validation has not yet been confirmed for the new test commit. Keep DeepSeek gates false pending CI, Preview acceptance, provider due diligence and fresh test approval.

---

# DeepSeek API training-use clarification — 4 December 2026

DeepSeek's general Terms of Use §4.3 (last updated 27 March 2026) permits limited use of Inputs and Outputs for service operation, development or improvement following encryption and strict de-identification, and describes an opt-out through “Improve the model for everyone”. The Open Platform Terms §5.5 state that downstream end-user personal-data processing in developer applications is not covered by the general Privacy Policy. The public documents do not clearly establish whether §4.3 applies to downstream API prompts or whether the account-level opt-out covers API traffic.

Before any provider request, obtain written API-specific confirmation of training/service-improvement use, the exact opt-out mechanism and scope, retention/deletion, processing region, subprocessors, security/incident commitments and applicable data-processing terms. Do not infer API protection from consumer-app settings.

The Open Platform Terms also require disclosure that outputs are AI-generated and may contain errors, and disclaim professional advice. Keep Ahuva suggestions labelled as proposals; retain deterministic clinical, nutrition and food-safety safeguards.

Sources: [Open Platform Terms](https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html), [Terms of Use](https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html), [Privacy Policy](https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html).

---

# Preview configuration prepared — 4 December 2026

For `feat/ahuva-kitchen-studio-completion`, branch-scoped Preview variables were created and verified:
- Isolated disposable Ahuva Gate B Supabase Preview URL and anon key (encrypted; not printed).
- `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=false`.
- `SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED=false`.
- `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_ASSISTANCE_ENABLED=false`.

A shared encrypted Preview `DEEPSEEK_API_KEY` exists. No Production environment variables were changed. Both DeepSeek routes and the full assistant UI remain disabled; no provider request was made. A new READY Preview is still blocked by Vercel's build-rate limit. The last READY Preview is on older code and does not validate this configuration.

---

# Implementation scope clarification — 4 December 2026

The current Ahuva implementation contains two separate DeepSeek endpoints, not only the meal-decomposition route:

- `POST /api/kitchen`: meal understanding and preparation-boundary clarification, gated by `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=true`.
- `POST /api/kitchen/assist`: full Cooking assistance, gated by `SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED=true`; the UI also requires `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_ASSISTANCE_ENABLED=true`.

The full assistant supports meal review, improvement suggestions, guided cooking and contextual follow-up in Your Way/Ahuva's Way modes. Its bounded payload includes meal description, preparation and ingredient details, intended use, portion context, sodium/cooking-fat clarifications, servings, selected mode/action and conversation turns. It requires per-request consent, authenticated access and rate limiting. It blocks detected sensitive medical context, redacts some identifiers, validates structured output and rejects unreviewed clinical/nutrient/food-safety/storage claims. It cannot guarantee removal of names or addresses; the user interface warns against submitting personal details.

The implementation is present in source but not yet verified in an authenticated running Preview. The current implementation branch has no branch-specific Supabase Preview configuration, no cooking-specific server gates and no client enable flag. A shared encrypted Preview DeepSeek key exists; it was not decrypted. Keep gates closed until the exact payload/privacy review, API-specific contractual review and fresh explicit approval for a synthetic Preview request are complete.

This clarification supersedes the preceding scope note that characterised the entire implementation as decomposition-only. The founder-approved target remains the full Cooking experience. No Production activation or provider request is authorised by this documentation update.

---


# Ahuva Cooking Intelligence — Implementation Plan v1

Status: Implementation contract updated 2 December 2026. Founder has approved a narrow Ahuva Cooking DeepSeek Preview integration subject to safeguards; external transmission remains disabled until provider due diligence and Preview credential configuration are complete.

## Product outcome

After a user submits a meal idea or available ingredients, serving count, and cooking mode, Ahuva must return a useful next action. The submission must never terminate in a static confirmation screen.

The experience must support:
- Your Way: preserve the user's stated method and help with quantities, substitutions, affordability, and practical balance.
- Ahuva's Way: offer an alternative preparation method using only confirmed available ingredients. Missing ingredients must be identified and substitutions or additions clearly labelled for user approval.
- Follow-up turns: allow corrections and refinements without losing the meal context.
- Ingredient-first discovery: return a small, relevant set of meal directions only when the user starts from available ingredients.

## Request/response contract

POST /api/kitchen

Request:
- intent: "meal" | "ingredients"
- mode: "your-way" | "ahuvas-way"
- details: bounded user-authored text
- servings: positive integer or explicit "8+"
- confirmedIngredients: optional structured list; never inferred from unconfirmed text without showing the interpretation for confirmation
- conversation: bounded sequence of user/assistant turns for follow-up

Response:
- status: "ready" | "needs_clarification" | "unavailable"
- assistantMessage: concise response
- interpretation: parsed meal/ingredient understanding, with uncertain items marked
- recommendations: optional small list, each with rationale
- plan: optional preparation approach and ingredient quantities, each ingredient labelled available, missing, or suggested
- questions: only the minimum necessary clarification questions
- safetyNotes: only when materially relevant; no diagnosis or treatment claims
- provenance: provider/model and reference-data versions for internal observability, not user-facing claims

All fields must be runtime-validated. Reject malformed or oversized provider output. Do not calculate or display sodium, nutrients, or clinical suitability from the legacy heuristic dictionary.

## Data and safety boundaries

- Keep authentication, ownership isolation, rate limiting, bounded request bodies, identifier redaction, and fail-closed provider configuration.
- Do not send profile data, account identifiers, medical records, blood pressure, medications, allergies, or health conditions to an external model.
- User-entered free text can contain sensitive information. Detect and stop/redirect such turns before external transmission; do not silently strip context and then answer as if it was understood.
- Health-informed recommendations require a separately approved, deterministic nutrition/reference layer and appropriate user consent. The language model must not be the source of clinical or nutrient calculations.
- Distinguish allergies, intolerances, medical dietary restrictions, religious restrictions, dislikes, and voluntary preferences.
- No fabricated pantry inventory. No silent ingredient additions.
- No external provider may be enabled by code default. The server-side approval gate remains mandatory.

## Provider assessment snapshot (25 November 2026)

### DeepSeek API — existing integration, not approved for activation
- The Open Platform Terms effective 29 April 2026 require downstream developers to disclose personal-information processing rules and obtain consent or another legal basis, and establish security measures.
- DeepSeek's consumer privacy policy says data may be stored in the PRC, but expressly says downstream developer processing through open-platform services is outside that policy. The API's applicable contractual data-processing and retention position therefore needs direct confirmation.
- The current public terms allow limited use of inputs/outputs to improve services under stated de-identification conditions, with an opt-out path. That is not sufficient evidence of a Sanctos-specific no-training or retention arrangement.
- Decision: keep the existing gate closed pending API-specific written answers and contract review.

### OpenAI API — preferred candidate for a formal vendor review
- OpenAI states API inputs and outputs are not used for model training by default.
- The API's standard abuse-monitoring retention is up to 30 days. Zero Data Retention is available only to approved qualifying organisations and eligible endpoints/features.
- Chat Completions is listed as ZDR-eligible, subject to stated limitations and account approval.
- Decision: candidate only. Confirm account eligibility, applicable data-processing terms, international transfer safeguards, endpoint/feature configuration, and Sanctos's legal obligations before any production transmission.

### Anthropic API — alternative candidate
- Commercial API inputs and outputs are not used for training unless the customer opts in.
- Standard API retention is up to 30 days. Zero Data Retention is available only under an approved arrangement and only for eligible APIs/features.
- Decision: candidate only. Confirm eligibility, contract, regional transfer safeguards, endpoint coverage, and operational requirements.

## Recommended implementation sequence

1. Replace the current submit-only UI state with a real request lifecycle: idle, submitting, response, clarification, retryable error.
2. Implement and validate the provider-neutral request/response schema and server-side adapter boundary.
3. Remove the legacy DASH-only response contract and the unvalidated sodium heuristic from the new Cooking path. Preserve existing security controls.
4. Add integration tests for both modes, ingredient confirmation, servings, missing ingredients, follow-up context, malformed model output, provider timeout, rate limiting, and closed provider gate.
5. Implement a local deterministic utility layer for safe, non-clinical operations such as explicit serving multiplication when quantities are supplied. Do not pretend this replaces conversational intelligence.
6. Complete provider due diligence and present the specific vendor, retention mode, data categories, consent wording, and residual risks for founder approval.
7. Only after approval, configure production credentials and the explicit server-side feature gate, then test the complete journey in production.

## Acceptance criteria

A Cooking session is not complete unless:
- submitting the brief causes a server request and returns a visible result or a clear actionable error;
- serving count is reflected in the response;
- both modes follow their distinct product rules;
- Ahuva never claims an unconfirmed ingredient is available;
- missing ingredients and optional additions are transparent;
- follow-up edits preserve context;
- no unvalidated clinical/nutritional numbers are shown;
- the closed provider gate fails safely and is never represented as a successful assistant response.

## Approval gates

This plan does not authorise:
- enabling DeepSeek, OpenAI, Anthropic, or any external AI provider;
- transmitting user food, dietary, or health-related conversation to a vendor;
- production database migrations;
- clinical/nutrition calculations or health rules;
- changes to vendor retention, region, consent, or privacy settings.


## Founder approval update — 2 December 2026

DeepSeek integration for Ahuva Cooking meal understanding is authorised in Preview only. The implementation is limited to the user's meal description and must require explicit per-request consent. No profile, blood pressure, medications, allergies, diagnoses, health conditions, dietary restrictions or stored records may be sent. The model only proposes preparation boundaries and selective ambiguity questions; it does not calculate nutrition or make clinical claims.

The dedicated Preview gate remains false until the applicable DeepSeek API terms, processing region, retention and training-use position have been reviewed and a Preview-only API credential is configured. The global SANCTOS_EXTERNAL_AI_APPROVED gate remains disabled; Journal and Narrator are unaffected. No Production activation, database changes, merge or release are authorised.
