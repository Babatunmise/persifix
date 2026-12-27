# Next product priority — Context-aware self-care intelligence (19 December 2026)

**Founder-approved sequencing: NEXT PRIORITY AFTER AHUVA IS COMPLETED.** This is not the current first priority. Finish the Ahuva build, testing and founder acceptance first. Once Ahuva is complete, context-aware self-care intelligence becomes the next product-development priority. Keep this item visible and do not allow it to displace Ahuva work.

## Strategic direction

Evolve Sanctos into a coherent, context-aware self-care system. Recommendations across nutrition/cooking, movement, sleep/recovery and medication safety should reflect the individual's health context, circumstances, preferences, goals and progress. Personalisation must be coordinated across the experience, not implemented as isolated recommendations.

**Core principle:** Every recommendation must be appropriate to the person's health context, circumstances, objectives and current stage of progress.

## Shared intelligence architecture — proposed design

1. **Personal health context:** relevant measurements (including height, weight, BMI and, where appropriate, waist measures), cardiovascular indicators, medical history, medication context, lifestyle, preferences, access/resources and user-agreed goals. Track whether information is measured, self-reported, estimated or unknown.
2. **Clinical rules engine:** explicit, reviewed rules for appropriateness, contraindications, escalation and safety. Do not let a generative model invent clinical rules.
3. **Personalisation engine:** translate context into coordinated recommendations across the product.
4. **Behaviour engine:** identify realistic, user-agreed next habits and introduce them progressively.
5. **Progress engine:** use trends, feedback, adherence and changing circumstances to adapt future recommendations.

AI may assist with language understanding, explanation and conversational delivery. Deterministic logic and clinically governed rules must control calculations and safety-critical decisions. Apply data minimisation, consent and clear user controls.

## Cross-product implications

- **Ahuva / nutrition and cooking:** assess cardiovascular suitability, energy balance where relevant, nutritional adequacy, portions, preferences, culture, budget and available ingredients. Where a user agrees to weight management, support gradual sustainable changes without stigma. Do not infer a weight-loss goal from BMI alone or impose unnecessary restriction on someone at a healthy weight.
- **Movement / Body:** adapt activity to baseline capacity, goals, symptoms, mobility, medical restrictions and progress.
- **Mind / Restoration:** account for sleep, stress, fatigue and recovery, including their interactions with eating and activity.
- **Essentials / medication and health context:** account for relevant conditions, medication effects and contraindications; never independently change medication or override clinician instructions.
- **Home and daily actions:** coordinate recommendations so they reinforce rather than contradict one another.

## Progressive behaviour change

Establish a baseline, agree on a manageable first change, reinforce consistency, review barriers and outcomes, and adjust pace based on the individual. Evaluate health multidimensionally; weight change is not the only measure of success. Support must be consensual and non-shaming.

## Safeguards

BMI is one screening measure, not a complete clinical assessment or sole decision-maker. Consider central adiposity measures where appropriate and account for BMI limitations. Do not automatically prescribe weight loss. Underweight, pregnancy, eating-disorder risk, frailty and significant medical conditions require different handling and potentially professional assessment. Recommendations must be evidence-based, uncertainty-aware and appropriately reviewed.

## Proposed implementation sequence after Ahuva

1. Define and validate the shared personal health context and data model.
2. Map clinical rules, safety boundaries, consent and privacy requirements.
3. Make Ahuva meal understanding and cooking guidance context-aware.
4. Add context-aware movement recommendations.
5. Integrate sleep, recovery and medication considerations.
6. Connect feedback and progress to continuous adaptation.
7. Test representative user contexts, edge cases and safety scenarios before release.

## Governance and status

- **Priority sequencing: FOUNDER-APPROVED.** Ahuva remains the immediate active priority; this work starts after Ahuva is completed and accepted.
- **Product/technical design: PROPOSED.** This is a strategic direction for discovery and specification, not blanket approval to implement every feature.
- No clinical rules, weight-loss targets, automated interventions, expanded data collection, provider activation, spending, deployment or release are authorised by this note.
- Before implementation, define acceptance criteria, evidence requirements, clinical review, privacy/security controls and measurable user outcomes.

---

# Sanctos reshape foundation — approved information architecture (15 December 2026)

**Status:** Founder-approved product-structure foundation for the lean reshape. This approves the high-level navigation and capability grouping only. It does not approve detailed feature scope, technical implementation, migrations, provider changes, deployment, spending or release.

## Product structure

Sanctos will be organised around one simple experience with three primary destinations, supported by a focused homepage:

1. **Home** — the welcoming entry point and personal overview. It should orient the user, surface only useful next steps and provide quick access to core destinations. Avoid a crowded dashboard, unnecessary charts or duplicative summaries.
2. **My Sanctos** — the connected personal heart-health experience. Its capabilities are grouped into four understandable areas:
   - **Ahuva:** food, meals, nutrition and practical healthier-eating support.
   - **Mind:** stress, emotional wellbeing, sleep, restoration and related everyday mind–heart wellbeing support. Do not imply diagnosis or substitute for mental-health care.
   - **Body:** movement, exercise, cardiovascular fitness and physical wellbeing.
   - **Essentials:** core heart-health needs, including blood pressure, cholesterol, medication and substance safety, relevant health records, monitoring and necessary clinical-navigation support.
3. **Learn** — accessible, evidence-based education that helps people understand cardiovascular health, prevention and practical everyday decisions. It complements the personal experience; it is not a separate complex content platform.
4. **Caregiver** — a focused experience for people supporting another person's health. Any access to another person's health information or actions must be permission-based, transparent, revocable and privacy-protective.

## Experience principles

- Sanctos is one coherent companion, not four separate apps or a collection of disconnected tools.
- Keep navigation simple and consistent across all areas.
- Home is an orientation and action surface, not a statistics-heavy control panel.
- Group capabilities by the user's intent and mental model; avoid exposing internal architecture or guardian/service names as navigation complexity.
- Learn and Caregiver complement My Sanctos without expanding into oversized standalone products.
- Preserve global accessibility, cultural adaptability, clinical accuracy, privacy, security and user control.
- Build only capabilities that solve a clear user problem and are necessary for a coherent launch experience.
- Maintain data minimisation: retain health history when it creates user value or is required for safety, service operation or law; do not retain data merely because it can be stored.
- Use deterministic logic for calculations and repeatable safety rules; use AI only where it adds clear value and has been appropriately reviewed.

## What remains undecided

The following require a deliberate product review and are not silently approved by this structure:
- Exact homepage content, layout and personalisation.
- Exact feature list and launch boundary within Ahuva, Mind, Body and Essentials.
- Whether any historical feature should be retained, simplified, deferred or removed.
- Detailed Learn content formats, discovery and publishing workflow.
- Caregiver roles, invitation/consent model, permissions, revocation and audit requirements.
- Data map, retention rules, clinical safeguards and user controls.
- Navigation details, account model, architecture, infrastructure, provider choices and unit economics.
- Launch acceptance criteria, testing plan and delivery schedule.

## Reshape execution rule

Start with user journeys and the smallest coherent useful release. Audit the existing implementation against this structure before changing code. Reuse foundations only where they remain fit for purpose. Do not rebuild or preserve complexity by default. Separate proposed scope from founder-approved scope, and do not treat this information-architecture decision as authorisation for production actions.

---

## Vercel deployment quota diagnosis — 4 December 2026, 15:45 WAT

Vercel returned **100 deployment records in the preceding 24 hours**, matching the documented Hobby allowance of 100 deployments per day. The oldest record in that rolling window was created at **10:15:05 UTC on 4 December** (11:15:05 WAT). The last-hour query returned only 4 deployments, below the documented 32 builds/hour limit. No deployment is currently stuck in BUILDING. Official limit: https://vercel.com/docs/limits

**Expected earliest recovery:** approximately **11:15 WAT on 5 December 2026**, when the oldest deployment reaches 24 hours. This should release the first deployment slot; capacity returns gradually as older records age out. This is an estimate because Vercel does not expose the exact quota reset timestamp in the project API.

Do not trigger more deployment attempts. After the first slot should have returned, make one controlled Preview deployment of the latest validated commit. If still blocked, escalate to Vercel support rather than repeatedly retrying or upgrading without founder approval.


## Founder-side confirmations required before live AI or health-data deployment

No account-owner action is needed to continue code and documentation work. Before the next gated stages, the founder will need to:

1. **Confirm Vercel plan:** Open Vercel Dashboard → Team Settings → Billing and confirm whether `babatunmises-projects` is Hobby, Pro or Enterprise. Do not upgrade, add a payment method or start a trial yet.
2. **DeepSeek API terms:** Send a written API-specific request to `api-service@deepseek.com` (also available through the Open Platform's logged-in Contact us portal). Ask whether API prompts/outputs are used for model training or service improvement; how to opt out for API traffic; exact prompt/response/cache/log retention and deletion; processing/storage regions; subprocessors; security and incident commitments; and whether a developer DPA/no-training commitment is available.
3. **Vercel health-data terms:** Ask Vercel Privacy/Sales for written confirmation of whether Sanctos's global health data categories can be processed by the current hosting architecture, how the DPA Schedule 1 §6 sensitive-data restriction interacts with a HIPAA BAA, and what written approval/contract is required. The DPA lists `privacy@vercel.com`; account plan and BAA eligibility must be checked in the dashboard.

These are not approvals to activate either provider. After written responses are available, Argus will assess them and present a specific decision for founder approval. The synthetic Preview test also requires fresh explicit approval. No spend, upgrade, provider activation or Production deployment is authorised.


## DeepSeek per-request cache isolation verified — 4 December 2026

Both DeepSeek request paths now attach a fresh `randomUUID()` as the API `user_id` for each request. No Sanctos account ID or stable user identifier is sent. The consent copy explains that this temporary ID is used to isolate the provider KV cache. DeepSeek's official API documentation states that `user_id` can be used for KVCache isolation for privacy management. Its context-caching documentation says unused cache entries are automatically cleared, usually within a few hours to a few days; this is not an immediate deletion guarantee.

The change is in commit `b93908200a8767830844523148600ac094e4d9ae`; GitHub Actions run #329 (`47356850036`) passed the full Ahuva checks. The current PR #17 head `29c400937add1a67320c8298736bb9ceb71ad1b8` also passed run #331 (`47357120276`): tests, lint, TypeScript and full Next.js build.

This is an additional cache-isolation safeguard, not a resolution of DeepSeek's API retention, processing-region or training-use uncertainty. Both DeepSeek gates and the client assistant flag remain false. No provider request was made. Vercel still blocks a current Preview deployment with `upgradeToPro=build-rate-limit`.

Official API references:
- [DeepSeek Chat Completions API — user_id](https://api-docs.deepseek.com/api/create-chat-completion/)
- [DeepSeek Context Caching](https://api-docs.deepseek.com/guides/kv_cache/)


## Latest implementation validation — 4 December 2026

GitHub Actions run #328 (`47356780718`) has completed successfully on the current PR #17 head `5c00396c90170359860ad5ab54298267bb6b1467`. The run passed the Ahuva meal/preparation test suite, lint, TypeScript checking and the full Next.js build. It includes the qualitative cardiovascular/dietary-claim output guard and its five regression cases. The underlying code fix is commit `b4d9f8930f75c7c0cedb676000cd7c3f0da545de`.

Vercel remains the deployment blocker: the current status check reports `upgradeToPro=build-rate-limit`; no READY Preview for the current code is available. The Preview environment is prepared branch-scoped with the isolated disposable Supabase configuration and all DeepSeek gates/client flag false. No provider request or Production action has occurred.


## Validation result — DeepSeek cache-isolation change — 4 December 2026

GitHub Actions **run #329 (`47356850036`) completed successfully** for implementation commit `b93908200a8767830844523148600ac094e4d9ae`. The Ahuva unified Cooking job passed:
- meal and preparation recognition tests;
- Ahuva lint;
- TypeScript type-check;
- full Next.js production build.

The workflow's compatible dependency security update step completed; its optional lockfile auto-commit step was skipped, so no CI-generated lockfile commit was made.

The Vercel status check remains failed specifically because of the account build-rate limit. This is separate from GitHub CI and does not invalidate the passing source checks. No READY Preview exists for the updated commit. All three branch-scoped Preview flags remain false. No DeepSeek request was made.

**Next:** Wait for the Vercel build-rate limit to clear before creating a Preview; do not create repeated failed deployments. In parallel, complete the provider privacy/contractual inquiry and full Cooking endpoint review. Keep Production closed.


## Vercel health-data restriction — production gate — 4 December 2026

The Vercel legal review identified a material health-data constraint that must be resolved before Sanctos production:

- Vercel's current DPA says it applies to customers on Pro and Enterprise plans, not Hobby, and Schedule 1 §6 states that customers are prohibited from including sensitive data or special categories of data in Customer Data.
- Vercel's Terms of Service §10.3 says customers must not host Protected Health Information or HIPAA-subject information unless Vercel has first given written approval.
- Vercel offers a HIPAA BAA add-on for Pro at $350/month. This does **not** by itself establish that all global health-data categories (including non-HIPAA special-category health data) are permitted or that the DPA restriction is modified for Sanctos. The exact contract/approval scope must be confirmed in writing.
- Vercel's Terms §3 state that Hobby and trial-Pro users agree to model training and third-party sharing of “Your Content”; paid Pro has Model Training off by default unless opted in. The actual team plan and any opt-in state are not confirmed.

**Decision boundary:** Do not send real user health data, BP readings, medication records, diagnoses, or other sensitive health data through Vercel-hosted functions/logging or store it in Vercel Customer Data until the founder has approved a written Vercel response/contractual arrangement that explicitly covers Sanctos's data categories and global processing. Do not assume Pro alone or a HIPAA BAA automatically resolves non-HIPAA health-data requirements.

Before Production, map the actual data flow through Vercel (frontend, API routes, functions, logs, telemetry and support), ask Vercel Privacy/Sales for written confirmation of permitted data categories and the applicable DPA/BAA, and if the arrangement is insufficient, propose a separately assessed architecture that keeps sensitive processing on an approved backend. No provider or hosting substitution is authorised by this note.

Official sources:
- [Vercel Terms of Service](https://vercel.com/legal/terms), §§3, 4, 10.3
- [Vercel Data Processing Addendum](https://vercel.com/legal/dpa), Introduction and Schedule 1 §6
- [Vercel HIPAA compliance guide](https://vercel.com/kb/guide/hipaa-compliance-guide-vercel)
- [Vercel pricing](https://vercel.com/pricing)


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


## Vercel commercial-plan and data-use review — 4 December 2026

The Vercel team plan has not been confirmed through the available project metadata. Do not assume it is Hobby or Pro.

Official Vercel materials reviewed:
- The Hobby plan is restricted to personal/non-commercial use; Vercel says commercial platform usage requires Pro or Enterprise. Sanctos is intended to be a commercial SaaS, so if the connected team is on Hobby, it must not be used for Sanctos commercial production.
- Vercel's Terms of Service (last updated 19 October 2026) state that, on Hobby or trial Pro, Vercel may use “Your Content” to train its AI/ML models and share it with third parties for product development. The scope and interaction with the DPA must be reviewed before processing any real user health data or relying on this hosting arrangement for production.
- The official limits documentation lists Hobby limits of 32 builds per hour and 100 deployments per day. The current GitHub Vercel status is `upgradeToPro=build-rate-limit`, but the status alone does not identify which counter was reached or its reset time.

**Governance:** Do not upgrade, add a payment method, start a trial, or move hosting providers without founder approval. First inspect the Vercel team's actual plan and Usage dashboard. If it is Hobby, the founder must decide between an appropriate commercial plan and a separately assessed hosting alternative before commercial production. Do not circumvent rate limits or create alternate accounts to bypass them.

The current work remains Preview-only with synthetic/disposable data. No Production variables or deployments were changed.

Official references:
- [Vercel Terms of Service](https://vercel.com/legal/terms)
- [Vercel Fair Use Guidelines](https://vercel.com/docs/limits/fair-use-guidelines)
- [Vercel Limits](https://vercel.com/docs/limits)
- [Vercel Data Processing Addendum](https://vercel.com/legal/dpa)


## Output-guard validation completed — 4 December 2026

The syntax issue from the first output-guard attempt was corrected in implementation commit `b4d9f8930f75c7c0cedb676000cd7c3f0da545de`. GitHub Actions run #326 (`47356454258`) has now completed successfully on the current PR head.

Verified steps: meal/preparation tests (including the five new qualitative cardiovascular/dietary-claim regression cases), lint, TypeScript checking and full Next.js build all passed. The earlier run #325 failure is retained in the history as a caught-and-corrected syntax defect; it is not the current source status.

**Remaining blocker:** Vercel's status check still reports `upgradeToPro=build-rate-limit`. No READY Preview for the corrected current implementation commit exists. The isolated branch-scoped Supabase Preview configuration is prepared; both server-side DeepSeek gates and the client assistant flag are false. No DeepSeek request was made. No Production action was taken.


## Verified DeepSeek Preview configuration and provider due diligence — 4 December 2026

This entry corrects the earlier statement that the current implementation branch lacked branch-scoped Preview Supabase settings or a shared DeepSeek key.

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


## Output-guard CI correction — 4 December 2026

The first attempt to expand the qualitative-claim guard used a multi-line JavaScript regex literal, which is invalid syntax. GitHub Actions run #325 (`47356331431`) correctly caught this at the Ahuva test step with `SyntaxError: Invalid regular expression: missing /`; lint, TypeScript and build were skipped. The guard was corrected to a valid single-line regex in commit `b4d9f8930f75c7c0cedb676000cd7c3f0da545de`. GitHub Actions run #326 (`47356454258`) has started against that corrected PR head and is still in progress. The five qualitative-claim examples pass a direct regex smoke check, but the full test suite and application build are not yet verified for the corrected commit. Do not mark the hardening complete until run #326 passes.


## Clinical-output guard hardening — 4 December 2026

A review of the full Cooking-assistant response contract found that it rejected explicit clinical outcome claims and numeric nutrient figures, but did not explicitly reject several qualitative cardiovascular suitability claims (for example, “heart-healthy”, “blood-pressure-friendly”, “supports cardiovascular health”, “suitable for people with hypertension”, or “low-sodium”). These could be mistaken for clinically validated advice while the deterministic nutrition layer is still separate.

**Change:** The output guard in `src/lib/ahuva/cooking-assistant-contract.mjs` was expanded to reject those unsupported qualitative claims. Five regression cases were added to `src/lib/ahuva/cooking-assistant-contract.test.mjs`.

**Verification boundary:** A direct regex smoke check confirmed all five new examples are blocked. The code and test commits are `b7990b9b5a9d3e9aa8203e353589a1216eaa2103` and `404b8a2e8e92f1e07c005de3b5c778c1dd6203a3`. No GitHub Actions run has yet been found for the new test commit; do not report the new guard as CI-verified until a full run passes. Vercel still reports the build-rate limit, and no current READY Preview exists. Both DeepSeek gates remain false.


## DeepSeek contractual clarification required — 4 December 2026

A further issue was identified in the official policy review:

- DeepSeek's general Terms of Use, last updated 27 March 2026, section 4.3 says it may use Inputs and Outputs, subject to encryption and strict de-identification, to provide, maintain, operate, develop or improve services/underlying technologies. It describes an opt-out through the account setting “Improve the model for everyone”.
- The Open Platform Terms specifically govern API/developer use and section 5.5 says downstream end-user personal-data processing in developer applications is not covered by the general Privacy Policy.
- The public documents do not clearly establish whether the general Terms' section 4.3 applies to downstream API prompts, whether the account opt-out applies to API traffic, or how a developer can obtain and verify an API-level no-training/no-improvement commitment.

**Required before activation:** Obtain written confirmation from DeepSeek's API support that explicitly addresses whether Ahuva's API prompts and outputs may be used for model/service improvement, the exact opt-out mechanism and whether it covers all API requests, plus retention/deletion, processing region, subprocessors and security/incident commitments. Do not infer API protections from the consumer-app setting or general privacy policy.

The Open Platform Terms also require clear disclosure that outputs are AI-generated and may contain errors, and disclaim professional advice. Ahuva must continue to label AI suggestions, keep them as proposals, prevent unreviewed clinical/nutrition/food-safety claims and retain deterministic safeguards.

Official sources:
- [DeepSeek Open Platform Terms](https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html)
- [DeepSeek Terms of Use](https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html)
- [DeepSeek Privacy Policy](https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html)


## Preview environment prepared — 4 December 2026

The current implementation branch now has an isolated, branch-scoped Vercel Preview configuration. Five variables were created and re-read to verify their names, Preview target, branch scope and fail-closed values:

- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`: copied from the existing isolated disposable Ahuva Gate B Supabase Preview configuration. Values remain encrypted and were not printed.
- `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=false`.
- `SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED=false`.
- `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_ASSISTANCE_ENABLED=false`.

The shared encrypted Preview `DEEPSEEK_API_KEY` already exists and was not decrypted. Configuration applies only to `feat/ahuva-kitchen-studio-completion`. No Production variables were created or changed. Both provider routes remain disabled and the full assistant UI remains disabled. No DeepSeek request was made.

**Remaining deployment blocker:** Vercel has not produced a deployment for the current reviewed commit; the Vercel status check reports the build-rate limit. The last READY Preview is an older commit and cannot validate the current code or this new branch-scoped configuration. Once Vercel permits a new build, verify authentication and manual Cooking first; keep the AI gates false until provider due diligence and fresh test approval are complete.


## Implementation scope clarification — 4 December 2026

This clarification supersedes the earlier wording that described the current Ahuva AI implementation as only meal decomposition. Two distinct DeepSeek endpoints are present in the implementation branch:

1. **Meal understanding:** `POST /api/kitchen`, gated by `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=true`. It identifies preparations and asks selective boundary questions.
2. **Full Cooking assistance:** `POST /api/kitchen/assist`, gated separately by `SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED=true`, with the client experience additionally controlled by `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_ASSISTANCE_ENABLED=true`.

The full Cooking assistant endpoint and UI are implemented in code. It supports `meal_review`, `improve`, `guided_cooking` and `follow_up`, plus Your Way/Ahuva's Way modes. The request includes the user's meal description; preparation names; intended-use choices; portion context; sodium-source and cooking-fat clarifications; ingredient names, amounts and preparation states; servings; selected mode/action; and bounded conversation turns. The UI consent text describes these categories. The endpoint authenticates and rate-limits, validates bounded inputs, redacts direct identifiers, blocks a broad set of detected sensitive medical context, validates the model's structured response, rejects unreviewed clinical/nutrient/food-safety/storage claims, and prevents model-generated pantry availability from being treated as confirmed.

**Privacy limitation:** This is a broader payload than meal decomposition. Identifier redaction is not guaranteed to remove names or addresses; the UI warns users not to submit personal details. Free-text pattern blocking is a safeguard, not proof that all sensitive context is removed. The full request schema must be reviewed as a whole before enabling it.

**Current Preview configuration:** The Vercel inventory contains an encrypted shared Preview `DEEPSEEK_API_KEY`, not decrypted. The current implementation branch has no branch-specific Supabase Preview settings, no meal-understanding gate, no full-assistance gate and no client enable flag. Missing gates keep the endpoints closed. Other branches contain separate disposable Supabase settings and false gates; do not assume they carry over or copy unrelated approvals. No Production DeepSeek key was found in the returned inventory.

**Current status:** Full Cooking assistance is implemented in source but remains unverified in an authenticated running Preview. GitHub Actions #318 passed on commit `d4337bb5b698decb916bc35c6b912251d25a2a14`; Vercel currently reports the build-rate limit and no READY Preview exists for that commit. No provider request has been made.

**Next:** Prepare the isolated branch-scoped Supabase Preview configuration and keep both server gates false; restore a READY Preview; verify the manual path and authenticated flow; complete API-specific privacy/contractual review; then request fresh explicit founder approval for a synthetic full-Cooking test. Production remains separate.


## DeepSeek readiness and full-scope audit — 4 December 2026

### Founder-approved product direction

DeepSeek remains the selected provider for Ahuva. The founder's direction is the **full AI-enabled Cooking experience**, not a meal-decomposition-only product. Do not reopen provider selection or substitute another provider. Build the full Cooking journey in staged, testable increments: meal understanding, preparation structure, targeted clarification, ingredient identity and variants, quantities and servings, practical meal improvement, guided cooking and contextual follow-up.

### Current code scope (important limitation)

The current `POST /api/kitchen` route on `feat/ahuva-kitchen-studio-completion` is still a narrow first increment. It sends the consented, bounded meal description to DeepSeek and asks only for preparation boundaries and selective ambiguity questions. It does **not** yet implement the full conversational Cooking journey, ingredient-level intelligence, meal improvement, quantities/servings, guided cooking or contextual follow-up. Do not describe the current integration as full Ahuva functionality.

The route currently:
- authenticates the request and applies the kitchen rate limit;
- requires a meal description and explicit per-request AI consent;
- redacts direct identifiers and rejects text matching its sensitive-context guard;
- sends only the meal description plus a fixed system prompt to DeepSeek;
- requires `VERCEL_ENV=preview`, `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=true` and a server-side `DEEPSEEK_API_KEY`;
- validates the response through `validateMealDecomposition`;
- fails closed when the gate or key is unavailable.

The request must continue to exclude health profiles, BP readings, diagnoses, medications, allergies, health records, account identifiers and unrelated conversation history. Free-text detection is not a complete privacy guarantee; keep the outbound schema narrow and test adversarial/sensitive input cases.

### Vercel Preview configuration audit (values not decrypted)

- A Preview-scoped `DEEPSEEK_API_KEY` exists as an encrypted shared Preview variable. Its value was not decrypted or exposed. No Production DeepSeek key was found in the returned environment inventory.
- The current implementation branch `feat/ahuva-kitchen-studio-completion` has **no branch-specific Preview variables** in the Vercel inventory.
- Other branches have branch-specific disposable Supabase Preview URL/anon-key settings and the cooking-specific gate set to `false`; those settings are not automatically inherited by the current branch.
- The active gate in the current route is `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED`. It is absent for the current implementation branch, which means the route remains closed. Do not confuse it with the legacy `SANCTOS_EXTERNAL_AI_APPROVED` flag or copy unrelated branch approvals.
- The current route also depends on Supabase authentication/rate limiting. Before authenticated Preview acceptance, configure only the approved isolated disposable Supabase Preview values for this branch. Never copy Preview credentials into Production.

### Provider due diligence — official policy review

The DeepSeek Open Platform Terms effective 29 April 2026 apply to developer API use. They place downstream privacy disclosures, legal basis/consent, end-user rights handling and security measures on the developer (sections 3.2–3.4). The terms state that end-user processing in downstream developer applications is not covered by DeepSeek's general Privacy Policy (section 5.5). The general Privacy Policy therefore cannot be treated as a complete API data-processing agreement for Sanctos. The public materials reviewed do not settle the API's exact retention period, processing region/residency commitment, or a Sanctos-specific no-training arrangement. Obtain written API-specific answers and applicable contractual terms from DeepSeek before any real user data is transmitted.

Official references:
- [DeepSeek Open Platform Terms of Service](https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html)
- [DeepSeek Privacy Policy](https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html)

### Approval and execution boundary

No DeepSeek provider request was made in this audit. The previous one-request test window remains closed unused; it is not current authorisation. Keep the branch gate closed until API-specific privacy/contractual review, exact outbound payload review and consent wording are completed. Then present the synthetic Preview test request for fresh explicit founder approval. Production remains a separate approval gate.

### Next execution steps

1. Complete written DeepSeek API due diligence: retention/deletion, processing/storage region, training/service-improvement use and opt-out, subprocessors, security controls, incident notice, data-processing terms and cross-border transfer terms.
2. Minimise and document the exact outbound request schema; ensure the app does not send user conversation history or health/diet/allergy/medication context.
3. Prepare branch-scoped isolated Supabase Preview configuration and keep the cooking-specific AI gate false.
4. Restore a READY Preview when Vercel permits; verify authenticated manual Cooking first.
5. Request fresh approval for one synthetic meal test; verify the actual provider request and safe response handling.
6. Expand DeepSeek across the complete Cooking journey in vertical slices, with deterministic food/nutrition references and user confirmation.
7. Complete end-to-end acceptance before any Production activation request.


## Current execution status correction — 4 December 2026

This section supersedes any earlier status statements in this document that conflict with the evidence below.

- **Implementation branch:** `feat/ahuva-kitchen-studio-completion`.
- **Current reviewed implementation commit:** `d4337bb5b698decb916bc35c6b912251d25a2a14` — “Wire strict alias provenance validation into food resolver”.
- **TypeScript build defect:** The Vercel log showing `Cannot find name 'isEligibleFoodAlias'` belongs to an earlier deployment built from commit `1755807e595dc3b99b6c36443d49e4773a489086`. The import was subsequently added at the top of `src/lib/kitchen/food-reference.ts` in commit `d4337bb`. Do not report that earlier error as an unresolved defect in the current source.
- **Current automated validation:** GitHub Actions run #318 (`47348907052`) completed successfully for commit `d4337bb5b698decb916bc35c6b912251d25a2a14`. Its job passed meal/preparation tests, lint, TypeScript checking and the full Next.js build. This is CI evidence, not authenticated user-journey acceptance.
- **Vercel:** The current commit's Vercel status check reports the account build-rate limit. No READY Preview deployment for commit `d4337bb` was found. The last READY Preview remains commit `49ef194ffc9da2faf11376d3938bf54c941bdb3c`, which predates the recent changes. The two most recent failed deployment attempts were on older commits; one contains the now-superseded missing-import error.
- **DeepSeek:** No provider request has been made in this checkpoint. Keep all provider gates fail-closed until the API-specific data-handling review, consent/data-minimisation review and explicit test authorisation are complete. Do not infer that a configured credential means the provider is enabled.
- **No release actions:** No merge, PR retarget, Production activation, migration, dataset import, Production write or release was performed.

**Next actions:** (1) verify the current DeepSeek implementation, gates and exact outbound payload; (2) verify Preview environment-variable names and values without exposing secrets; (3) complete API-specific privacy/contractual review and document any founder decision required; (4) restore a READY Preview when Vercel permits; (5) run the authorised synthetic end-to-end test only after explicit approval; (6) complete full Cooking acceptance before Production approval.


# Sanctos — Master Product & Engineering Handover

**Canonical document:** `PRODUCT_DIRECTORY/SANCTOS_MASTER_PRODUCT_AND_ENGINEERING_HANDOVER.md`  
**Short name:** Sanctos Master Handover  
**Last reconciled:** 4 December 2026  
**Repository:** `Babatunmise/persifix`  
**Authoritative directory branch:** `product-directory`  
**Product:** Sanctos — global Heart Health Companion  
**Purpose:** Single starting document for any new ChatGPT conversation, authorised department, or engineer to understand Sanctos, its product definition, architecture, decisions, delivery history, verified progress, outstanding work, approval boundaries, and exact resume point.

> **Read this document first.** It is the consolidated handover and navigation point. The linked detailed specifications remain authoritative for their specific domains. When this document and a newer, more specific approved specification conflict, follow the newer governing specification and record the reconciliation here and in the timeline.

---

## 1. Executive summary

Sanctos is building a compassionate, global **Heart Health Companion**. It is not another blood-pressure tracker and not simply a medical information platform. It supports the complete everyday cardiovascular-health journey: understanding health, making practical changes, navigating care, and maintaining independence and wellbeing.

The product is organised around **My Sanctos**, a connected companion ecosystem supported by specialised guardians. Ahuva is the food and nutrition guardian. Cooking is one environment through which Ahuva delivers practical heart-health support; it is not a generic recipe product.

**Current engineering focus:** Ahuva's unified Cooking experience and its first AI meal-understanding increment using **DeepSeek only**, under narrow Preview-only controls.

**Current delivery status (revalidated 4 December 2026, 13:57 WAT):**
- Current broader Kitchen Studio implementation branch: `feat/ahuva-kitchen-studio-completion`.
- Its latest verified Vercel Preview is READY on commit `5c283c2015b844fd59fcdfe7d844fd17845b6f51`: [open Preview](https://persifix-a0yhvdfi2-babatunmises-projects.vercel.app) · [deployment details](https://vercel.com/babatunmises-projects/persifix/B2djEFBmjRAiAD3pnDYavo2xyQiL).
- Vercel project `persifix` reports `live: false`; this is Preview, not Production. The exact current branch-head CI result was not returned in the checks queried and must be revalidated before reporting it as passed.
- Branch comparison reports `feat/ahuva-kitchen-studio-completion` is 96 commits ahead and 0 behind `ahuva/unified-cooking-route`. The integration/PR strategy is not yet resolved.
- PR #15 remains a separate open, draft, unmerged PR on the older branch `feat/ahuva-deepseek-meal-understanding-preview`, head `9eacbe63fb82ab85cd9c0505e1a84ce5c37e3274`. It is not the current broader branch.
- The broader branch contains expanded Cooking UI stages, a separate fail-closed DeepSeek Cooking-assistance endpoint and a strict response contract. This is partial implementation, not a completed or accepted Cooking journey.
- Food-composition source research has progressed: CNF 2026, SR Legacy lineage and Foundation Foods 2026 have been profiled read-only. No nutrient source has been merged or imported.
- Pantry, Grocery Intelligence and Saved Preparations remain incomplete; verified nutrition/Guidance, connected shared records, durable persistence and full authenticated acceptance remain outstanding.
- No DeepSeek provider request has been made in the inspected work. Do not enable the provider gate without fresh, exact-scope approval after provider data-handling review. No database migration, Production write, merge or release has occurred.

**Do not describe Kitchen Studio as complete, accepted, launch-ready or live with DeepSeek.**

## 2. How every new session must use this handover

A new assistant or authorised contributor must:

1. Read this document before proposing or changing product behaviour.
2. Read the current domain specification and execution authorisation linked below.
3. Check the live `product-directory` branch for newer updates.
4. Check the live engineering branch, PR #15, latest CI run, and Vercel deployment before reporting technical status.
5. Continue from the exact next action in Section 12; do not restart discovery or infer that a pending test has passed.
6. Record material decisions, approvals, test results, blockers, and implementation changes in `DEVELOPMENT_TIMELINE.md` and update this handover.
7. Keep product agreement, implementation permission, code completion, automated tests, user-journey acceptance, and production release as distinct states.
8. Never ask for passwords, bypass authentication, weaken safeguards, or send additional provider requests without the required authorisation.

### Authority hierarchy

- Founder decisions and explicit approvals define the decision authority.
- The latest dated, domain-specific approved specification governs product behaviour.
- The latest explicit execution authorisation governs what engineering may implement.
- This Master Handover is the consolidated starting point and current status summary.
- `DEVELOPMENT_TIMELINE.md` is the chronological evidence and continuity log.
- Conversation history is supporting context; it does not override a newer recorded decision.
- Code, a successful build, or a Preview deployment does not itself authorise merge, production, or release.

### Status vocabulary

| Status | Meaning |
|---|---|
| Proposed / Discussed | Considered, not yet accepted. |
| Agreed | Founder-approved product direction. |
| Authorised | Explicit permission for the defined implementation scope only. |
| Implemented | Code or product change exists. |
| Tested | A defined test has been run and its result recorded. |
| Verified | Acceptance criteria are demonstrated in the intended environment. |
| Blocked | A documented dependency prevents progress. |
| Parked | Deliberately deferred. |
| Released | Explicitly approved and deployed to the intended production environment. |

---

## 3. Product definition — Sanctos

### Mission

Help people understand, manage, and improve their cardiovascular health through compassionate, intelligent, practical everyday support.

### Scope

- Blood pressure and hypertension.
- Cholesterol and metabolic health.
- Nutrition and healthy eating.
- Movement and cardiovascular fitness.
- Sleep, stress, and restoration.
- Medication adherence, interactions, and substance safety.
- Cardiovascular risk awareness and prevention.
- Health monitoring, clinical navigation, and everyday wellbeing.

Blood pressure remains important, but it does not define the product boundary.

### Non-negotiable product principles

1. **Whole-person experience:** Design around people's complete lived experiences, not isolated readings or conditions.
2. **Customer experience first; technology second:** Design the ideal experience, then work backwards to the technology.
3. **Practical empowerment:** Help users understand and act; do not shame, police, or unnecessarily direct them.
4. **Clinical integrity:** Evidence-based guidance, transparent uncertainty, privacy, consent, and appropriate professional escalation.
5. **Global by design:** No country, cuisine, health system, measurement convention, or cultural assumption is the default. Adapt to each user's actual context.
6. **User control:** Recommendations are not commands. Planned, suggested, prepared, saved, and consumed states must remain distinct.
7. **Lean coherence:** Do not add complexity or features without a demonstrated user need.
8. **Market-led discovery:** Mercury content and audience engagement are discovery signals. Performance does not by itself authorise a feature.
9. **Commercial discipline:** Evaluate user value, usability, safety, feasibility, retention, and commercial potential.
10. **No false completion:** Technical completion is not product readiness.

### Guardian ecosystem

- **My Sanctos:** Connected companion experience and health-intelligence layer.
- **Ahuva:** Food, nutrition, cooking, and everyday dietary support.
- **Circulation:** Movement, physical conditioning, and vascular health.
- **Restoration:** Sleep, stress regulation, mindfulness, and restorative routines.
- **Medication & Substance:** Medication understanding, adherence, interaction awareness, and relevant substance exposures.

The guardians must work as a coherent companion ecosystem, not disconnected mini-apps.

---

## 4. Ahuva product definition

**Ahuva is a Heart Health Guardian.** Heart health is the purpose; food and cooking are environments in which she helps users understand choices and make practical improvements.

Ahuva must not become a recipe feed, generic kitchen manager, calorie tracker, restrictive diet tool, or long questionnaire. Preserve flavour, cuisine, food culture, preferences, affordability, practical access, and user control.

### Ahuva's six distinct destinations

1. **Kitchen Studio:** Food the user prepares or cooks; Cooking is the central activity.
2. **Snacking:** Understand snack choices and portions, with proportionate improvement and optional logging.
3. **Eating Out:** Navigate restaurant and other out-of-home choices where control is limited.
4. **Food Given to Me:** Understand food prepared or provided by someone else when ingredients and methods may be unknown.
5. **Fruits:** Dedicated support for fruit choices, forms, portions, and relevant context.
6. **Alcohol:** Responsible, evidence-based understanding of alcohol intake and relevant health/medication safety.

These destinations have different contexts and levels of user control. They must not be collapsed into one generic food-review flow.

### Shared Ahuva experience requirements

- An approachable overview explains Ahuva and the six destinations without blocking access.
- A book/history entry provides a coherent view of user-confirmed consumption across destinations, with date/calendar navigation.
- Only confirmed consumption belongs in Food History. An assessment, intention, plan, order, or preparation is not proof of consumption.
- A hydration progress bar is intended for Ahuva's home. Targets and interactions require evidence-based, contextual design; do not assume one fixed target suits everyone.
- Logging is optional, explicit, correctable, and distinct from guidance.
- Preserve confirmed, estimated, incomplete, and unknown information and its provenance.
- The user records what they actually consumed, not automatically the recipe batch or package serving.

### Kitchen Studio architecture

Kitchen Studio is one connected working kitchen:
- **Grocery Intelligence:** What the user may obtain.
- **Pantry:** Ingredients the user confirms are currently available.
- **Cooking:** What the user intends to prepare and the heart-health support for doing so.
- **Saved Preparations:** Food the user confirms has actually been prepared and remains available.
- **Food History:** What the user confirms they actually consumed.

Information has one authoritative owner. Other destinations may read it, but must not silently overwrite its source. A shopping intention is not a purchase; a planned meal is not a prepared meal; a prepared batch is not consumption.

---

## 5. Current Cooking experience — authoritative product behaviour

**Governing specification:** `PRODUCT_DIRECTORY/COOKING_EXPERIENCE_SPEC.md`  
**Execution authority:** `PRODUCT_DIRECTORY/EXECUTION_AUTHORIZATION_2026-12-01.md`, including the 2 December updates.

### One unified Cooking journey

- One user-facing Cooking entry and one continuous session.
- No Short-term / Long-term mode chooser.
- The user describes the meal in natural language.
- Ahuva identifies distinct preparations and lets the user correct the interpretation without re-entering the meal.
- Intended use is classified independently for each preparation: one eating occasion (immediate use) or multiple occasions/days (extended use).
- A single meal may contain preparations with different intended-use lifecycles.
- Never infer lifecycle from dish type, cuisine, customary practice, or quantity alone.
- Ask preparation-specific lifecycle questions only when the intention is unclear and the answer materially changes the next step.
- Keep each preparation's identity, ingredients, ingredient uses, amounts, method, lifecycle, batch/yield context, and assessment separate while linking it to the same meal.

### Low-friction clarification

Ask only for information that can materially change cardiovascular assessment, safety, or useful guidance. Reuse known information. Exact quantities, servings, and number of people are not mandatory by default. Accept “I don't know” and preserve uncertainty. Do not block useful qualitative guidance because a precise estimate is unavailable.

### Guidance is the heart-health value

Once sufficient information is available, Ahuva should:
- Explain what the meal contributes and why it matters.
- Recognise supportive choices already present.
- Identify only meaningful concerns supported by the available information.
- Offer practical, proportionate improvements.
- Explain each recommendation as **what to change, why it matters, and how to do it**.
- Preserve the user's intended dish, flavour, cuisine, and choice.
- Avoid invented nutrition values, false precision, unsupported clinical claims, and unnecessary substitutions.

Nutrition calculations require reliable food-composition data, appropriate quantities and portion context, and provenance. This is not yet fully implemented or clinically validated.

### Preparation and batch safety

For extended-use preparations, capture only the batch, cooling, storage, handling, and food-safety details that matter. Do not guarantee safety for a planned number of days based on age alone. Preparation, storage, and consumption states remain separate.

The current detailed Cooking specification contains **33 functional acceptance criteria**. Passing CI is not the same as meeting them.

---

## 6. Conceptual and technical architecture

### Product layers

1. **My Sanctos experience:** User-facing companion, onboarding, navigation, and continuity.
2. **Specialised guardians:** Domain-specific experiences with clear ownership and shared context.
3. **Structured domain services:** Deterministic calculations, validated domain rules, explicit state transitions, and provenance.
4. **Intelligence layer:** AI may interpret natural language and propose structured outputs; it does not become the authority for confirmed facts or clinical decisions.
5. **Clinical and safety controls:** Evidence review, input validation, escalation rules, privacy, consent, and provider boundaries.
6. **Shared records:** Explicit ownership, user confirmation, auditability, and cross-destination continuity.

### Ahuva Cooking intelligence pattern

- Natural-language input is interpreted into proposed preparations.
- The AI proposal is bounded and schema-validated by server-side logic.
- The user can correct the proposed structure.
- User-confirmed facts remain distinct from AI suggestions and inferences.
- Ingredient understanding, quantities, lifecycle decisions, nutrition calculations, and clinical guidance are separate capabilities; they are not silently inferred from the first meal-understanding request.
- Deterministic application logic and safety controls remain authoritative for structured records and consequential decisions.

### Current DeepSeek integration — narrow scope

- Provider: **DeepSeek only**, as explicitly selected by the founder. Do not substitute OpenAI or another provider.
- API endpoint: `https://api.deepseek.com/chat/completions`.
- Model configured in the route: `deepseek-flash`.
- JSON response mode and high safety-check setting.
- Server-side credential; no client-side provider key.
- Authenticated endpoint, rate limiting, bounded request, timeout/failure handling, no-store response, output schema validation.
- Explicit per-request user consent.
- Direct identifiers are redacted.
- Descriptions containing detected medical, allergy, medication, or dietary-restriction context are rejected rather than sent.
- The first request is limited to a meal description for preparation decomposition. It does not send profile, blood pressure, medications, allergies, diagnoses, health records, or stored records.
- Refusals, incomplete output, non-success finish reasons, and invalid structured responses are rejected.
- Dedicated Ahuva Preview gate only. Do not enable the global external-AI gate. Journal and Narrator remain disabled.

### Provider privacy and terms assessment

Official sources reviewed on 3 December 2026:

- The [DeepSeek Open Platform Terms of Service](https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html), effective 29 April 2026, specifically govern API/developer-tool use. They place responsibility for the downstream application on the developer and require the developer to disclose personal-data processing to end users and obtain consent or another lawful basis where applicable.
- The [DeepSeek Privacy Policy](https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html) explicitly says it does **not** cover personal data collected from end users of downstream applications built using Open Platform services; the developer operating that application is the controller. The same policy says DeepSeek's own app/website services are not designed to process sensitive personal data, including health data, and describes processing/storage in China and retention for the services covered by that policy.
- Because the Privacy Policy expressly excludes downstream developer applications, its China-storage and retention statements must **not** be presented as API-specific guarantees for Sanctos. The public materials reviewed do not establish an API-specific DPA, definitive retention schedule, training-use guarantee, or processing-region commitment for this integration.

Accordingly, provider data-processing risk remains unresolved. Do not send personal or health data. Do not make any external provider request until the outstanding API-specific privacy/legal questions have been reviewed and explicitly accepted, and the founder has separately authorised the exact test scope. The previously proposed synthetic test contains no personal or health data, but its earlier one-request approval window is closed unused and fresh approval is required.

### Technical environment

- GitHub repository: `Babatunmise/persifix`.
- Vercel project: `persifix`.
- Supabase project name in the project context: `sanctoss`.
- Isolated Preview Supabase project ref: `ebozlidprmsvbcsepzpz` (disposable Gate B environment).
- Canonical public product domain: `getsanctos.com`.
- Product governance branch: `product-directory`.
- Current Ahuva AI implementation branch: `feat/ahuva-deepseek-meal-understanding-preview`.
- Do not treat Preview URLs as the canonical product domain or Production.

---

## 7. Current engineering delivery record

### Active implementation

- Branch: `feat/ahuva-deepseek-meal-understanding-preview`.
- Latest head: `c9f2b6ccf7a19d9c6235a5f7081a9470c2c03b56`.
- Canonical PR: [#15 — Ahuva DeepSeek meal understanding](https://github.com/Babatunmise/persifix/pull/15).
- PR state: open, draft, unmerged.
- Temporary duplicate PR #16 was closed/superseded. Do not continue work on that branch or reintroduce its unauthorised OpenAI substitution.

### Automated verification

GitHub Actions run [#208](https://github.com/Babatunmise/persifix/actions/runs/46871976430) passed on the current head:
- 88/88 Ahuva tests passed.
- ESLint passed.
- TypeScript passed.
- Full Next.js production build passed; `/api/kitchen` was included.
- npm audit reported zero vulnerabilities.

The latest PR validation run [#209](https://github.com/Babatunmise/persifix/actions/runs/46871980875) also completed successfully on the same head. This proves the recorded automated checks passed on that commit. It does not prove a live DeepSeek call, authenticated browser journey, user acceptance, or Production readiness.

### Preview deployment

- Latest known READY deployment ID: `dpl_aHys763pf8cu9wH5BCMkkef6yKMv`.
- Preview URL: https://persifix-pgrfx7lqu-babatunmises-projects.vercel.app/kitchen/cooking
- The page returned HTTP 200.
- This confirms page delivery only.
- The deployment was built before the branch-scoped gate was reset to false. The current Vercel environment value is `false`, but existing deployments retain their build-time environment snapshot; the latest READY deployment therefore must not be treated as having the fail-closed setting applied.
- A redeploy is required to guarantee the active deployment's gate is false. Vercel rejected the last attempt with its free-tier 100-deployments-per-24-hours limit; the recorded retry window should expire around 12:10 Lagos time on 3 December.
- The Preview endpoint still requires Sanctos authentication and explicit in-product consent. No authentication was bypassed.

### Previous one-request approval — closed unused

On 2 December, the founder approved exactly one synthetic, non-personal meal-description request to DeepSeek from the isolated authenticated Preview, solely to verify the live API connection. The founder deferred performing it. The request was never sent.

Previously proposed test text (not currently authorised for submission):

> Steamed rice, grilled chicken, and sautéed green beans.

The branch-scoped Vercel environment record was subsequently changed to `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=false` with the explicit comment that the one-request verification window was closed and must remain disabled until an authenticated synthetic test session is available and explicitly approved. The previous approval is historical, not active permission.

**Current rule:** Do not send a DeepSeek request unless the founder gives fresh explicit approval after the provider data-processing risk is resolved, the dedicated Preview gate is deliberately activated for the approved test, and the founder initiates the request from their own authenticated Preview session with in-product consent. Submit once only. No personal or health information. Inspect runtime logs before reporting any outcome. A failed request does not authorise a retry.

---

## 8. What is not yet built or verified

The current increment is only the meal-understanding/decomposition capability. The following remain outstanding or separately gated:

- Full authenticated end-to-end Cooking journey acceptance.
- User testing of preparation recognition, correction, ambiguity handling, and selective lifecycle clarification.
- On 4 December, deterministic, conservative preparation-level lifecycle recognition was implemented for explicit user wording only. The UI now asks lifecycle questions only for preparations whose intended use remains unclear and lets users reopen an inferred classification. This is automated-test evidence, not yet user-journey acceptance.
- Ingredient recognition and ingredient-level understanding.
- User-facing heart-health Guidance.
- Approved food-composition data source and ingestion.
- Nutrition calculations with traceable provenance and clinical/nutrition review.
- Clinical Guard rules and review.
- Food-safety rules and expert review for extended-use preparations.
- Durable session persistence and cross-device recovery.
- Functional Pantry, Grocery Intelligence, Saved Preparations, and shared Food History implementation.
- Full Ahuva six-destination journeys beyond the current implemented scope.
- Accessibility, global cuisine coverage, usability, task-time and correction-effort acceptance.
- Founder product acceptance.
- Any merge, Production change, release, or Production deployment.

Do not imply these are complete because a UI route exists or CI passes.

---

## 9. Product roadmap and discovery context

### Current priority

1. Complete the narrowly scoped Ahuva Cooking meal-understanding validation.
2. Validate the complete Cooking experience against the 33 acceptance criteria.
3. Resolve product, clinical, nutrition, privacy, and usability gaps before expanding the feature.
4. Continue the next approved Ahuva increments only after their dependencies and approval gates are satisfied.

### Wider product direction

- My Sanctos onboarding and connected companion experience.
- Caregiver Circle for consent-based support, adherence nudges, confirmation/missed/unconfirmed states, and a clear action centre.
- Circulation, Restoration, and Medication & Substance guardian experiences.
- Clinical Bridge for appointments, medication context, trend-aware preparation, and useful questions for clinicians.
- Pantry, Grocery Intelligence, Saved Preparations, and unified Food History.
- Interaction Intelligence across medication, food, herbs, supplements, substances, and conditions, subject to clinical and privacy governance.

These are strategic directions and backlog/Ideas Vault items unless a current execution authorisation says otherwise. Do not promote them to active build automatically.

### Mercury — market discovery

Mercury is an independent content and research department. Its public content should demonstrate practical support relevant to real lived health experiences. Audience engagement, saves, shares, questions, and recurring requests provide directional evidence of needs that may inform product discovery. Content performance alone does not validate a feature or authorise development. Mercury's work must follow its own brief and audience rather than being personalised to the founder.

### Operations

Todoist is Sanctos' operational task manager. Use it for task ownership, due dates, and commitments when the connected integration is available. The Product Directory remains the durable product/decision/engineering source of truth; Todoist does not replace technical evidence or approval records.

---

## 10. Other programme status

### HEP-002

**Status: PENDED, not closed.** Previously completed work includes protection of five API routes, server-side rate limiting and private schema storage, database permissions/RLS/RPC review, migration alignment, external-AI approval gate, PostgreSQL concurrency tests, and CI checks. Remaining items previously recorded: final CI run, merge PR #5, one consolidated deployment when Vercel resources are available, and runtime verification. Do not report closure without fresh evidence.

### Resource constraints

The company is bootstrapped. Vercel free-tier deployment limits and prior credit constraints require consolidated deployments and cost-conscious testing. DeepSeek is the selected provider for the current narrow Ahuva task; do not substitute providers or activate higher-cost services without explicit approval.

---

## 11. Approval and change-control boundaries

The following require separate explicit founder approval unless a later written authorisation clearly grants the exact scope:

- Database schema changes, migrations, production data writes, or destructive data operations.
- Any external AI activation or provider request; the previous one-request test window is closed and unused.
- Sending personal, health, medication, allergy, diagnosis, or stored user data to an external provider.
- Changing from DeepSeek to another AI provider.
- Activating clinical Guidance or nutrition calculations without evidence and review.
- Adding or changing food datasets and ingestion.
- Merging PR #15 or any other implementation PR.
- Production environment changes, production deployment, release, or changes to `getsanctos.com`.
- Expanding the scope or count of provider test requests.
- Marking a product feature accepted or launch-ready without the defined user and safety validation.

Never interpret a recommendation, technical report, passing CI run, or Preview deployment as approval.

---

## 12. Exact resume point — next session

**Immediate next action:** Execute the founder's 3 December directive: DeepSeek is the settled primary AI engine for Sanctos. Do not reopen provider selection or let unresolved API-specific contractual questions stop provider-independent engineering, deterministic domain work, synthetic/local testing, or the wider product build.

1. Hephaestus continues the DeepSeek-first implementation and completes the full Cooking journey, preparation understanding/correction, robust failure handling, session continuity, and end-to-end acceptance coverage.
2. Keep clinical facts, nutrition calculations, food-safety decisions, and confirmed user records grounded in verified sources and deterministic controls; DeepSeek interprets and reasons but is not itself clinical authority.
3. Minimise provider payloads and keep direct identifiers and sensitive health/medication/allergy information out of DeepSeek requests until the exact data flow and applicable obligations are addressed.
4. Recheck Vercel deployment availability before a controlled Preview deployment. Do not spend deployment attempts unnecessarily. The latest observed deployment history includes READY deployments from 3 December; verify the current state before acting.
5. A live provider request still requires fresh, narrowly scoped founder approval because the earlier one-request approval expired unused. Before requesting it, state the exact synthetic payload, environment, consent flow, safeguards, and material data-handling risk. No retries without approval.
6. Update this handover and the timeline with implementation evidence, actual tests, and verified user outcomes.
7. PR #15 remains draft and unmerged until acceptance and review requirements are met. No Production activation, release, or irreversible action is authorised by this directive.

**Previously proposed test text (not currently authorised):** “Steamed rice, grilled chicken, and sautéed green beans.”

**Do not ask the founder to repeat information already recorded here. Do not request passwords. Do not bypass authentication.**

---

## 13. Consolidated development timeline

This is the milestone summary for quick orientation. The full append-only evidence log is `DEVELOPMENT_TIMELINE.md`.

### 30 November 2026 — Product Directory established
- Founder designated GitHub as the official durable Product Directory for Sanctos.
- `PRODUCT_DIRECTORY/` and its dedicated `product-directory` branch became the home for product definitions, decisions, requirements, authorisations, and progress records.
- The governance rule was established: product agreement, implementation authorisation, tested code, verified user experience, and release are separate states.

### 1 December 2026 — Ahuva and Kitchen Studio requirements consolidated
- Ahuva's identity and six distinct destinations were recorded: Kitchen Studio, Snacking, Eating Out, Food Given to Me, Fruits, and Alcohol.
- The Ahuva overview, shared consumption history/book and calendar, and hydration bar direction were recorded.
- Kitchen Studio was defined as a connected workspace with Cooking, Pantry, and Grocery Intelligence as primary destinations, supported by Saved Preparations and shared Food History.
- Shared data ownership rules were specified: Grocery recommendations are not purchases; Pantry contains confirmed available ingredients; Cooking intent is not preparation; prepared food is not consumption.
- Cooking clarification requirements and the detailed Cooking Experience specification were formalised. A separate execution authorisation controlled what could be built.

### 2 December 2026 — Unified Cooking model approved
- Founder superseded the earlier Short-term / Long-term user-facing split with one unified Cooking journey.
- Intended use is classified independently for each preparation. One meal can contain both immediate-use and extended-use preparations.
- AI-led natural-language preparation decomposition was established as a required capability, with AI output remaining a proposal and structured safeguards preserving confirmed facts.
- The updated Cooking specification contains 33 functional acceptance criteria.

### 2 December 2026 — DeepSeek-only meal understanding authorised for narrow Preview use
- Founder selected DeepSeek for the Ahuva meal-understanding increment. An unauthorised OpenAI substitution was explicitly rejected and reverted; DeepSeek remains the only authorised provider for this scope.
- The implementation was consolidated on `feat/ahuva-deepseek-meal-understanding-preview`; temporary duplicate PR #16 was closed/superseded.
- Draft PR #15 was retained as the canonical, open, unmerged review.
- Server-side safeguards were implemented: authentication, rate limiting, explicit per-request consent, bounded meal-description input, direct-identifier redaction, sensitive-context rejection, server-side credentials, response/schema validation, refusal/incomplete-output rejection, and no-store handling.
- The model request is limited to meal decomposition. It does not provide nutrition calculations or clinical conclusions and must not receive personal health records.
- DeepSeek public terms/privacy materials were reviewed; uncertainty around API-specific processing, retention, training use, and data-processing commitments remains. The only subsequent approval was a single synthetic, non-personal Preview connectivity request, not general or Production activation.
- Latest code head `c9f2b6ccf7a19d9c6235a5f7081a9470c2c03b56` passed GitHub Actions run #208: 88/88 Ahuva tests, lint, TypeScript, full production build, and zero npm audit vulnerabilities.
- Preview deployment reached READY and the Cooking page returned HTTP 200. This is not authenticated end-to-end or provider-call acceptance.
- Founder approved exactly one synthetic request with explicit in-product consent, then deferred performing it until later. No request has been sent. The active Preview deployment retains its build-time gate snapshot; the branch-scoped value is false for future deployments. Vercel's daily deployment limit temporarily prevents redeployment.

### 3 December 2026 — Preview gate and test authorisation reconciled
- Argus rechecked the live GitHub PR, CI runs, Vercel Preview deployment, and branch-scoped environment metadata.
- PR #15 remains open, draft, and unmerged at head `c9f2b6ccf7a19d9c6235a5f7081a9470c2c03b56`. Latest PR validation run #209 passed on that same head; run #208 also passed 88/88 Ahuva tests, lint, TypeScript, full Next.js build, and npm audit.
- Preview-only `DEEPSEEK_API_KEY` is configured at project Preview scope. Its value was not decrypted or exposed. The Ahuva feature branch's dedicated approval gate is currently `false`.
- Vercel environment metadata states the previous one-request verification window was closed unused and must remain disabled until an authenticated synthetic test session is available and explicitly approved. No DeepSeek request was sent. Fresh explicit founder approval is required before another request; the provider data-processing risk review/acceptance remains outstanding.
- The latest READY deployment `dpl_aHys763pf8cu9wH5BCMkkef6yKMv` was built before the environment gate was reset to false and retains its earlier build-time snapshot. A new deployment is required to verify the deployed gate is fail-closed.
- Vercel rejected the last deployment attempt with its 24-hour free-tier deployment limit. The recorded retry window should expire around 12:10 Lagos time on 3 December. No deployment or configuration change was made during this audit.
- No provider request, Production change, merge, database change, or release occurred.

**Next action:** After the deployment limit permits, redeploy with the gate false and verify the deployed state. Resolve the provider data-processing risk and obtain fresh founder approval before considering a new synthetic request. Keep PR #15 draft and unmerged.

### 2 December 2026 — Master handover consolidated
- This document was created as the single starting point for future ChatGPT sessions and authorised contributors.
- The Product Directory README was simplified into a clear entry page pointing first to this handover.
- The development timeline was updated, and the one-time test approval was added to the execution authorisation.
- The current Cooking specification was checked in the Product Directory branch and remains the domain authority.

## 14. Key documents and links

- [Product Directory index](./README.md)
- [Development Timeline & Continuity Log](./DEVELOPMENT_TIMELINE.md)
- [Cooking Experience Specification](./COOKING_EXPERIENCE_SPEC.md)
- [Engineering Authorisation Addendum](./EXECUTION_AUTHORIZATION_2026-12-01.md)
- [Kitchen Studio Integration Specification](./KITCHEN_STUDIO_INTEGRATION_SPEC.md)
- [GitHub PR #15](https://github.com/Babatunmise/persifix/pull/15)
- [GitHub Actions run #208](https://github.com/Babatunmise/persifix/actions/runs/46871976430)
- [Latest PR validation run #209](https://github.com/Babatunmise/persifix/actions/runs/46871980875)
- [Current Preview Cooking page](https://persifix-pgrfx7lqu-babatunmises-projects.vercel.app/kitchen/cooking)

**Maintenance rule:** Update this handover whenever the current product definition, architecture, active branch/commit, verified progress, blockers, approvals, or next action changes. Add dated events to the timeline; do not erase history.


- [Product Directory index](./README.md)
- [Development Timeline & Continuity Log](./DEVELOPMENT_TIMELINE.md)
- [Cooking Experience Specification](./COOKING_EXPERIENCE_SPEC.md)
- [Engineering Authorisation Addendum](./EXECUTION_AUTHORIZATION_2026-12-01.md)
- [Kitchen Studio Integration Specification](./KITCHEN_STUDIO_INTEGRATION_SPEC.md)
- [GitHub PR #15](https://github.com/Babatunmise/persifix/pull/15)
- [GitHub Actions run #208](https://github.com/Babatunmise/persifix/actions/runs/46871976430)
- [Latest PR validation run #209](https://github.com/Babatunmise/persifix/actions/runs/46871980875)
- [Current Preview Cooking page](https://persifix-pgrfx7lqu-babatunmises-projects.vercel.app/kitchen/cooking)

**Maintenance rule:** Update this handover whenever the current product definition, architecture, active branch/commit, verified progress, blockers, approvals, or next action changes. Add dated events to the timeline; do not erase history.


## 15. Founder executive directive — DeepSeek-first delivery (3 December 2026)

**Decision:** Founder reaffirmed that DeepSeek is the selected and settled primary AI engine for Sanctos and directed Argus/Hephaestus to remove unnecessary blockers and deliver a working AI-backed product.

**Status:** Provider decision reaffirmed; implementation priority authorised. This does not constitute Production activation, merge approval, spending approval, or blanket approval for unrestricted sensitive-data transmission.

**Operating consequences:**
- Do not reopen provider selection or propose a substitute provider.
- Do not treat unresolved API-specific contractual details as a blanket blocker to provider-independent engineering, deterministic domain work, local/synthetic tests, or end-to-end product development.
- Build DeepSeek into the primary AI interpretation/reasoning path, with schema validation, bounded requests, graceful failure handling, and reliable fallbacks.
- DeepSeek is not the clinical source of truth. Clinical facts, nutrition calculations, food-safety decisions, and confirmed user records require verified evidence, deterministic controls, provenance, and appropriate review.
- Continue data minimisation. Do not transmit direct identifiers or sensitive health, medication, allergy, or other restricted context until the exact data flow and applicable obligations are addressed.
- The previous one-request test approval was closed unused and remains expired. A new live provider request requires fresh, narrowly scoped founder approval after the exact payload, environment, consent, safeguards, and material data-handling risk are stated.
- Measure engineering by working, tested user journeys and useful results—not merely CI, tickets, or Preview deployment status.

**Execution record:** Argus recorded this directive as a comment on canonical PR #15 (GitHub comment ID `7370747517`). On 3 December, Vercel deployment history was rechecked and showed new READY deployments for the `product-directory` documentation branch; this is not evidence of an Ahuva provider call or functional acceptance.

**Next outcome:** A real Cooking journey that accepts ordinary meal descriptions, separates preparations correctly, supports correction and clarification, handles failures reliably, and returns useful, proportionate guidance grounded in verified domain information.

## 16. Engineering execution record — 4 December 2026

**Scope:** Continue the authorised unified Cooking work on `feat/ahuva-deepseek-meal-understanding-preview`. No provider request, deployment, merge, database change, or Production action was performed.

**Implemented: selective preparation lifecycle clarification**
- Added a provider-independent, deterministic helper that recognises only explicit, preparation-local intended-use wording already supplied by the user.
- Recognised classifications are attached independently to the matching preparation. The helper does not use dish type, cuisine, customary practice, quantity, or a generic “meal prep” phrase as evidence of extended use.
- Missing, repeated, conflicting, vague, or unmatched wording remains unclassified and requires clarification.
- Updated the Cooking UI to display explicit classifications, ask only about preparations whose intended use remains unclear, and allow users to change a classification.
- DeepSeek's request contract and provider scope were not changed.

**Files changed on the implementation branch:**
- `src/lib/ahuva/preparation-lifecycle-understanding.mjs`
- `src/lib/ahuva/preparation-lifecycle-understanding.test.mjs`
- `src/components/AhuvaKitchen.tsx`

**Verification:** GitHub Actions run [#220](https://github.com/Babatunmise/persifix/actions/runs/47313429152) completed successfully on commit `2231c0e9e3338f4896ef75b9537e8f63297566af`: 94/94 Ahuva tests, ESLint, TypeScript, full Next.js production build, and npm audit (zero vulnerabilities) all passed. The lint workflow was then expanded to include the new lifecycle helper and its test file. Run [#223](https://github.com/Babatunmise/persifix/actions/runs/47313848365) completed successfully on current head `c3de5cf4ff171a8d268551b465e5fabc557e5d51`: 94/94 Ahuva tests, expanded ESLint, TypeScript, full Next.js production build, and npm audit (zero vulnerabilities) all passed.

**Acceptance boundary:** This increment is implemented and CI-tested. It has not yet been independently exercised in an authenticated user session or accepted by the founder. No Preview deployment was made. PR #15 remains open, draft, and unmerged. The DeepSeek gate remains subject to its existing restrictions; no provider request was sent.

**Next engineering priorities:** Exercise the updated review and recovery experience in an authenticated non-provider journey; define and approve a privacy-safe session recovery approach before persisting meal/ingredient data; then complete the full Cooking acceptance journey. A live DeepSeek request requires fresh explicit founder approval and all existing Preview-only safeguards. Keep lifecycle decisions preparation-specific and never infer them from dish identity or quantity.

## 17. Engineering execution record — 4 December 2026

**Scope:** Continue the authorised unified Cooking work on `feat/ahuva-deepseek-meal-understanding-preview`. Work remained isolated to the implementation branch. No DeepSeek request, manual deployment, merge, database change, or Production action was performed.

**Implemented: actionable ambiguity review**
- Added a structured ambiguity-review state model with stable question IDs, answer validation, and explicit completion checks.
- Replaced passive “possible interpretations” text with selectable radio options for each ambiguity.
- Added an explicit “I’ll correct the preparation list myself” path.
- The user must answer or choose manual review for every ambiguity before continuing to ingredients.
- The UI clearly explains that choosing an interpretation does not automatically merge, split, or rename preparations. Users retain control and can edit the proposed preparation list directly.
- This records the user's clarification for the current review only; it does not claim persistent storage or automatic propagation into preparation structure.

**Implemented: recoverable request errors**
- Added clear user-facing messages for network failures, timeout-shaped errors, unreadable responses, and unknown failures.
- Preserves the meal description on failure so the user can retry without re-entering it.
- Server-side DeepSeek safeguards and request scope were not changed.

**Files changed in this increment:**
- `src/components/AhuvaKitchen.tsx`
- `src/lib/ahuva/ambiguity-review.mjs`
- `src/lib/ahuva/ambiguity-review.test.mjs`
- `src/lib/ahuva/meal-understanding-errors.mjs`
- `src/lib/ahuva/meal-understanding-errors.test.mjs`
- `.github/workflows/ahuva-phase-1-validation.yml`

**Verification:** GitHub Actions run [#237](https://github.com/Babatunmise/persifix/actions/runs/47315241321) completed successfully on `66cfafea563adab8f3ca26e52bb580a9f26b6373`:
- 103/103 Ahuva tests passed.
- ESLint passed with the new ambiguity and error helpers explicitly included.
- TypeScript passed.
- Full Next.js production build passed.
- npm audit reported zero vulnerabilities.

**Deployment note:** Vercel automatically generated Preview deployments from branch pushes. The latest is READY on this implementation head. This was not a manual deployment action and does not establish authenticated journey acceptance or provider connectivity. No DeepSeek request was made; the existing scoped provider gate and approval boundaries remain in force.

**Session continuity boundary:** No browser storage, database persistence, or cross-device recovery was added. Persisting meal and ingredient details requires a deliberate privacy, consent, retention, and recovery design before implementation. This remains outstanding and must not be bypassed with ad hoc local storage.

**Acceptance boundary:** Implemented and CI-verified, but not yet independently exercised in an authenticated user session or accepted by the founder. PR #15 remains open, draft, and unmerged. No Production change, migration, or release occurred.

**Next action:** Review the new ambiguity interaction and retry experience in a non-provider authenticated journey; define the privacy-safe session recovery design; then continue full Cooking acceptance. Any live DeepSeek request requires fresh, specific founder approval.


## 18. Founder product standard — full Ahuva intelligence and Kitchen Studio completion (4 December 2026)

**Founder decision and delivery standard:** Ahuva is to be delivered as a complete, genuinely working AI-powered cooking companion. DeepSeek is the settled AI engine. Its purpose is to add intelligence throughout the product experience alongside the structured product systems already designed. The product must not be reduced to a meal-decomposition demonstration, a narrow AI preview, or a collection of attractive but incomplete screens.

**Required experience across the Cooking journey:**
- Understand natural-language meal intentions and the user's actual cooking context.
- Identify and link distinct preparations within one meal; support correction without forcing re-entry.
- Ask concise, context-sensitive clarifying questions only when the answer changes the next useful action.
- Understand ingredients, ingredient variants, quantities, preparation roles, cooking methods, and preparation-specific intended use.
- Provide useful, adaptive cooking-stage assistance and practical alternatives.
- Explain heart-health relevance and offer proportionate improvements that preserve flavour, cuisine, affordability, and user choice.
- Use structured domain services, reliable food-composition sources, deterministic calculations, explicit provenance, and verified safety rules alongside AI reasoning.
- Preserve user confirmation and correction for structured facts and consequential decisions; AI suggestions must not silently become confirmed records.
- Handle incomplete input, ambiguity, provider failure, retries, and session continuity as part of the real journey.

**Architecture standard:** DeepSeek supplies language understanding and contextual reasoning throughout the Ahuva experience, not only the first decomposition step. Structured product logic remains the system of record for validated facts, calculations, state transitions, nutrition values, and safety decisions. This is a complementary architecture: AI intelligence plus the product's structured foundations. It is not permission to invent nutrition values, clinical conclusions, or food-safety guarantees.

**No artificial product limitation:** Do not design Ahuva as a permanently restricted single-capability preview. Build the complete intended Cooking functionality and test realistic, varied user scenarios. Privacy, transparent consent, security, clinical integrity, and provider obligations must be implemented as product requirements, not used as a reason to defer unrelated safe functionality indefinitely. Do not transmit direct identifiers or sensitive health, medication, allergy, or other restricted records to DeepSeek without an explicitly reviewed and authorised data flow. This boundary does not prevent building the full experience with ordinary meal and cooking context, verified data, and appropriate safeguards.

**Acceptance standard:** Engineering progress is measured by complete, useful, reliable user journeys—not UI previews, isolated helper tests, CI success, or deployment status alone. A feature is not accepted until the founder can exercise the intended workflow with realistic inputs and observe the expected behaviour, including correction and failure recovery.

**Kitchen Studio delivery objective:** Founder expects to complete and move on from Kitchen Studio on 4 December 2026. Hephaestus must therefore prioritise the smallest coherent set of remaining work required to deliver the complete Cooking experience, close genuine blockers, and demonstrate end-to-end acceptance. Do not expand scope or reopen settled product decisions. Once Cooking and its Kitchen Studio dependencies meet the acceptance standard, record the verified outcome and move the roadmap to the next Ahuva destination rather than continuing indefinite preview iterations.

**Current status — not to be misrepresented:** This is an approved product direction and delivery standard. It does not mean the full functionality is already implemented or verified. The previously recorded implementation branch, draft PR #15, gate state, and provider-request history remain as last verified until rechecked. No DeepSeek request, gate change, merge, Production action, or release is claimed by this decision record. Any external data flow must still follow the exact consent, privacy, security, and approval requirements applicable to that flow.

**Immediate execution direction:** Reconcile the current implementation against the complete Cooking acceptance criteria; identify only the remaining user-visible gaps; implement the full AI-assisted journey with DeepSeek as the intelligence layer; validate it using realistic meal/cooking scenarios; then present one coherent acceptance result and an honest list of any residual blockers. Keep the Master Handover and this timeline synchronised.


## 19. Kitchen Studio acceptance contract and branch reconciliation — 4 December 2026

**Acceptance contract:** The phase-by-phase delivery checklist is maintained at `PRODUCT_DIRECTORY/KITCHEN_STUDIO_ACCEPTANCE_AND_EXECUTION_CHECKLIST.md` on `product-directory`. It defines the complete user journey, capability-level acceptance matrix, nine representative end-to-end scenarios, phase exit gates, current evidence gaps, and approval boundaries. It is the working execution checklist; the detailed Cooking and Kitchen Studio specifications remain authoritative for domain behaviour.

**Branch reconciliation evidence:**
- PR #15 is open and draft: [Ahuva: add DeepSeek meal understanding in Preview](https://github.com/Babatunmise/persifix/pull/15).
- PR #15 targets `ahuva/unified-cooking-route` and its head is `feat/ahuva-deepseek-meal-understanding-preview`.
- GitHub comparison confirms the PR head contains 33 commits beyond the unified-route base; its merge base is the unified-route base commit `6dc524afe3a72f3109b21c8ba9232dfd85aae968`.
- `feat/ahuva-definitive-cooking` is a separate divergent line: compared with the PR head, it contains five commits not present in PR #15, while PR #15 contains 18 commits not present in that branch. The two branches share ancestry but have different changes in `src/app/api/kitchen/route.ts` and `src/components/AhuvaKitchen.tsx`, plus additional helper/workflow differences.
- The inspected `feat/ahuva-definitive-cooking` interface still explicitly says verified nutrition assessment and Ahuva Guidance are not connected.
- `ahuva/unified-cooking-route` Pantry/Grocery/Saved destination component explicitly says those areas are not connected to persistent records.

**Decision:** Do not merge either branch into the other or treat the divergent branch as a drop-in replacement. PR #15 remains the current unified-route integration candidate because it is based directly on the unified Cooking route and adds the DeepSeek meal-understanding increment. The five commits unique to `feat/ahuva-definitive-cooking` require a file/commit-level review to decide whether any non-conflicting, still-valid work should be ported. No merge or cherry-pick has been performed.

**Delivery baseline:** The complete acceptance checklist classifies Guidance/nutrition, functional Pantry/Grocery/Saved workflows, durable recovery and integrated end-to-end acceptance as not implemented or not verified in the inspected code. Food dataset licensing/coverage and expanded DeepSeek data-flow approval remain blockers for the relevant functions. This is a code inspection status, not a claim that every branch/file has been exhaustively audited.

**Operations:** Created Todoist project `Sanctos — Kitchen Studio Completion` with six phase/workstream tasks. Phase 0 branch reconciliation is P1. The project is a task tracker, not an authorisation to perform gated actions.

**Immediate next action:** Review the five commits unique to `feat/ahuva-definitive-cooking` against PR #15, inspect their exact diffs and current specifications, then prepare a conflict-aware reconciliation plan. Continue safe implementation on the established unified-route line only after this review. Do not activate DeepSeek, perform migrations, merge, deploy Production, or release without the applicable separate approval.


## 20. Implementation progress — gated Cooking assistance foundation (4 December 2026)

**Execution branch:** `feat/ahuva-kitchen-studio-completion`, created from the PR #15 head `66cfafea563adab8f3ca26e52bb580a9f26b6373`. A stacked draft PR #17 targets `feat/ahuva-deepseek-meal-understanding-preview`; it is open, unmerged and not ready for acceptance.

**Branch reconciliation:** The five-commit `feat/ahuva-definitive-cooking` divergence was reviewed at file level. The PR #15 line retains the stronger preparation-boundary review, ambiguity correction, explicit wording-based lifecycle classification and selective lifecycle clarification. The alternative is not a better replacement. A separate legacy `feat/ahuva-cooking-intelligence` branch is substantially divergent (120 commits ahead / 258 behind) and contains useful UX ideas (Your Way/Ahuva's Way, follow-up, ingredient education, variants and serving review), but its API route cannot be reused unchanged: it uses the global external-AI gate and its inspected request path lacks the required per-request consent. Selective module audit is tracked separately.

**Code added on the execution branch:**
- `src/lib/ahuva/cooking-assistant-contract.mjs` and tests: strict structured response validation for Cooking assistance; enforces clarification/plan rules, serving-count fidelity, no invented serving count, no model authority over Pantry availability, and rejects unsupported nutrient figures, clinical outcome claims and food-safety/storage instructions.
- `src/app/api/kitchen/assist/route.ts`: authenticated, rate-limited, bounded server endpoint for meal review, improvement suggestions, guided cooking and follow-up. It requires explicit per-request consent, removes selected common identifiers (email addresses, phone numbers and standard ID/date patterns); it does not guarantee removal of names or addresses, which the consent notice tells users not to submit, rejects detected sensitive medical/allergy/medication context, validates model output, returns no-store responses, and uses a separate fail-closed Preview gate `SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED`.
- The endpoint is now wired into the Cooking UI with Your Way/Ahuva's Way selection, meal review, improvement suggestions, guided cooking and follow-up. Each request requires a fresh consent checkbox describing the expanded payload: meal description, preparation names, ingredient names/amounts/preparation states, portion context, sodium-source and cooking-fat clarifications, intended-use choices, mode and conversation turns. Both `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_ASSISTANCE_ENABLED` and `SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED` remain disabled/unset. The UI keeps assistant actions disabled and the server independently fails closed. No DeepSeek request has been made through this new endpoint.

**Verification:** Vercel Preview for commit `d284ed623a6d89e19d3c5426057bdabbe870e791` is READY at [Preview](https://persifix-etmdl788j-babatunmises-projects.vercel.app). GitHub Actions run #254 completed successfully for the backend/contract foundation: Ahuva tests, ESLint, dependency audit, TypeScript checks and full Next.js build all passed. Vercel Preview for that backend-only commit reached READY. Latest implementation branch head is `2d1ef2243b52273a4324b2d9b32cbedc47d564b9`. GitHub Actions run #279 passed tests, ESLint, dependency audit, TypeScript and full Next.js build. CNF profile workflow run #6 completed successfully, detecting all nine CSV tables and recording USDA NDB linkage (4,798 foods; 4,622 distinct codes). The read-only coverage report artifact was uploaded. Vercel Preview for latest implementation commit `2d1ef2243b52273a4324b2d9b32cbedc47d564b9` is READY at https://persifix-eh9sqe9ax-babatunmises-projects.vercel.app.

**Current delivery status:** Phase 0 branch reconciliation complete. Phase 1 acceptance contract established. Phase 2 has a gated backend/contract foundation, but the user-facing assistant workflow is now integrated in code but not yet accepted or live because the separate provider gate remains disabled and latest-head verification is pending. Verified food-composition ingestion, deterministic nutrition, source-backed cardiovascular Guidance, connected Pantry/Grocery/Saved workflows, session persistence and full end-to-end user acceptance remain outstanding. No merge, migration, Production deployment or release has occurred.


## 21. DeepSeek Open Platform data-flow review — 4 December 2026

**Official materials reviewed:**
- [DeepSeek Open Platform Terms of Service](https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html), released 22 April 2026 and effective 29 April 2026.
- [DeepSeek Privacy Policy](https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html), last updated 10 February 2026.
- [DeepSeek Model Mechanism and Training Methods](https://cdn.deepseek.com/policies/en-US/model-algorithm-disclosure.html).

**Key findings:**
1. The Open Platform Terms apply specifically to API and developer-tool use. They place responsibility on the downstream developer and require disclosure of personal-information processing rules plus consent or another valid legal basis before processing end-user personal data.
2. The Open Platform Terms state that end-user personal-data processing in downstream applications is not covered by DeepSeek's first-party Privacy Policy; Sanctos is responsible for its own downstream user disclosures and controller obligations.
3. The first-party Privacy Policy describes input collection, service improvement/training purposes, sensitive-data cautions and China-based processing for the first-party services. It expressly excludes downstream end-user processing, so those statements must not be represented as definitive API-specific retention or location terms.
4. The general model-mechanism disclosure says a small portion of user input may be used to construct optimization-training data, with encryption, de-identification and anonymization, and describes an opt-out. The reviewed public materials do not make the applicability of that statement to Open Platform API end-user payloads sufficiently clear.
5. The reviewed Open Platform Terms do not specify a fixed API prompt-retention period, a zero-retention option, a definitive processing region for downstream end-user payloads, or an API-specific no-training commitment.

**Sanctos payload boundary:** The proposed Preview endpoint sends only the user's meal description; preparation names; entered ingredient names, amounts and preparation states; preparation-specific portion context, sodium-source and cooking-fat clarifications; intended-use selections; selected Cooking mode; and up to eight conversation turns. It does not attach a Sanctos account ID, user profile, BP readings, medication list, diagnoses or stored health records. Pattern-based checks block detected medical/allergy/medication context; selected common identifier patterns are removed. These controls are not a guarantee that all names, addresses or personal details are detected, so the UI tells users not to submit them. The endpoint is not a suitable channel for sensitive health information.

**Decision / approval status:** Keep both Preview flags disabled until the API-specific data handling questions are resolved and the founder gives explicit approval for the exact Preview-only payload. Seek written clarification from DeepSeek on API prompt retention, processing location, training use/opt-out, subprocessors, deletion and contractual data-processing terms. Obtain privacy/legal review for the jurisdictions in which Sanctos will operate. A founder's product directive or checkbox does not replace applicable legal obligations. No DeepSeek request has been made through the new endpoint.


## 22. Food-composition source and provenance update — 4 December 2026

**Source register:** `PRODUCT_DIRECTORY/FOOD_COMPOSITION_SOURCE_REGISTER.md` is now the working source-selection and quality record.

**CNF 2026 finding:** Health Canada's CNF 2026 may be used for commercial and non-commercial purposes without further permission, subject to attribution, due diligence, no modification of source nutrient values, and no representation of Health Canada endorsement. It contains 5,993 foods and up to 173 nutrients, but represents foods commonly consumed in Canada, not global coverage. CNF 2026 required-nutrient coverage has now been profiled; see `PRODUCT_DIRECTORY/CNF_2026_COVERAGE_PROFILE_2026-12-04.md`. All-value coverage is high for sodium/potassium, but nonblocked-source coverage for dietary fibre is only 70.23%. Do not reuse prior CNF 2015 coverage percentages.

**Global source strategy:** CNF 2026 is one regional source. USDA FoodData Central is a CC0 candidate with distinct source types and API limits; Foundation Foods and FNDDS are the initial data types to evaluate. FAO/INFOODS is a directory of national/regional tables, not a blanket licence or endorsement; each table requires its own quality and licence assessment.

**Code foundations added on `feat/ahuva-kitchen-studio-completion`:**
- Food-composition records now preserve CNF nutrient source types, source codes/descriptions, observations, standard error and source update date.
- CNF nutrient-source descriptions map explicitly to analytical, imputed, calculated, assumed-zero, calculated-from-recipe and provisional.
- Pot Math refuses exact nutrient totals where any contribution is provisional or assumed-zero; imputed/calculated provenance remains visible in derived totals.
- Added a CNF 2026 joined-row adapter that blocks missing nutrient amounts, unknown source types, invalid metadata and unsupported units.
- The official CNF 2026 archive has been downloaded and profiled read-only in CI (archive SHA-256 recorded in the coverage report). No CNF file has been ingested. No database migration or production data write has occurred.

**Cooking-state rule:** CNF yield values must not be used alone to convert raw-food nutrient values into cooked-food values. The guide identifies moisture and nutrient-retention factors as separate considerations. Continue requiring an exact preparation-state match or a separately validated cooking/retention method.

**Verification:** GitHub Actions run #270 completed successfully: tests, lint, dependency audit, TypeScript and full Next.js build all passed. Vercel Preview for the latest date-validation fix is READY.

**Current status:** Source licence is verified for CNF 2026. Data coverage, import, regional source selection and full nutrition assessment remain outstanding.


## 23. CNF-to-USDA SR Legacy lineage comparison — 4 December 2026

**Report:** `PRODUCT_DIRECTORY/CNF_USDA_SR_LEGACY_LINEAGE_PROFILE_2026-12-04.md`.

A read-only GitHub Actions workflow downloaded the official CNF 2026 and USDA FoodData Central SR Legacy April 2018 archives and completed a deterministic NDB-number comparison.

- CNF has 4,798 raw non-empty USDA NDB fields (4,622 distinct raw values); normalization produced 4,619 valid numeric NDB codes.
- 4,448 distinct normalized codes matched SR Legacy, covering 4,615 CNF food records.
- Candidate SR Legacy nutrient values exist for CNF foods missing or blocked in CNF: sodium 4, potassium 5, total fat 2, saturated fat 137, dietary fibre 1,067, energy 2, protein 2.
- The 1,067 possible fibre matches are a promising source supplement, but not approved replacement values. They require food identity, food form, preparation-state, nutrient-basis and provenance validation.
- SR Legacy is the final April 2018 release and is no longer updated. It is a lineage reference/supplement, not the current source of truth. USDA Foundation Foods April 2026 is a newer analytical candidate for separate review.
- The profile is not permission to overwrite CNF values. Keep source records separate and preserve provenance.

**Status:** Lineage profile workflow run #4 succeeded. No source values were merged or substituted; no dataset import, database migration or Production write occurred. Next step is to validate the fibre and saturated-fat candidate matches and evaluate Foundation Foods.


## 24. USDA Foundation Foods April 2026 profile — 4 December 2026

**Report:** `PRODUCT_DIRECTORY/FDC_FOUNDATION_FOODS_2026_PROFILE_2026-12-04.md`.

The official April 2026 FDC Foundation Foods archive was profiled read-only (GitHub Actions run #7). It contains 87,990 mixed records but only 469 core `foundation_food` records; the remainder includes sample, sub-sample and acquisition records. Do not present those analytical records as separate user-facing ingredients.

Core Foundation Foods coverage across the 469 entries: sodium 85.93%, potassium 93.60%, total fat 88.06%, saturated fat 32.41%, dietary fibre 51.39%, energy 28.78%, protein 90.62%. This is a useful newer analytical supplement for selected foods, not a broad primary catalogue. Most target nutrient rows have one data point; derivation ID 1 still requires lookup validation before assigning source-quality meaning.

**Decision:** Use Foundation Foods only as a supplementary analytical source for matched foods. Keep SR Legacy as a historical 2018 lineage/supplement reference. Do not merge unqualified values or infer broad coverage from the 87,990 mixed record count.

**Status:** Profile succeeded; no data import, merge, migration or Production write occurred. Next: validate derivation lookup and matched food-state records, then evaluate FNDDS only if prepared-food coverage needs it.


## 25. Existing Ahuva schema recovery and v1.2 data-model proposal — 4 December 2026

**Proposal:** `PRODUCT_DIRECTORY/KITCHEN_STUDIO_DATA_MODEL_V1.2_PROPOSAL.md`.

A read-only inspection recovered the existing AHUVA-002 v1.1.0 schema from the dedicated disposable Supabase project. It contains 31 Ahuva tables, 31 RLS policies, 86 indexes, 389 constraints, 56 foreign keys, three Ahuva consent functions and one trigger. The existing Sanctos `sanctoss` project was not modified and does not have this Ahuva schema applied.

**Gate B remains NOT PASSED.** The authoritative 25 November report records two failures: pantry-storage consent withdrawal left existing Pantry rows; a stale session mutation was accepted without parent-session revision compare-and-set. Trusted session/pantry/timer/deletion operations and retention processing were also missing. Core ownership/RLS, FK, idempotency uniqueness, timer-shape, consent revision and deletion-cascade checks passed. No remediation has been made.

**Additional product gaps against the current Kitchen Studio requirements:** v1.1.0 does not structurally model multiple preparations within one meal, preparation-local ingredient/step ownership, Grocery lists and purchase confirmation, saved prepared batches separate from recipe templates, or optional consumption events separate from preparation. Its nutrition record does not have dedicated fields for all CNF source-code/description/observations/standard-error/update-date metadata.

**Decision proposed:** Reuse v1.1.0 as the base; add an additive v1.2 model for preparation-local Cooking, Grocery lists/items, prepared batches, consumption events and source provenance; implement trusted compare-and-set session mutations, atomic pantry consent withdrawal, timer transitions, deletion processing and retention. Preserve owner-only SELECT/RLS and service-role-only trusted writes.

**Approval boundary:** The founder has not yet approved the v1.2 design or disposable migration. No schema changes, SQL execution, migration, seed data, or writes were made during this inspection. The requested approval is limited to the existing disposable project with synthetic data; `sanctoss` Production, production credentials/migrations, merge/release and external AI activation remain excluded.


## 25. New-chat handover and current execution checkpoint — 4 December 2026

A dedicated copy-ready new-chat handover prompt is maintained at `PRODUCT_DIRECTORY/NEW_CHAT_HANDOVER_PROMPT_2026-12-04.md`. It contains the current product standard, branch/PR distinctions, Preview evidence, source research, approval boundaries, phase status, representative acceptance scenarios and the exact first instruction for the next session.

**Current branch reconciliation:** `feat/ahuva-kitchen-studio-completion` is the broader implementation branch, 96 commits ahead of `ahuva/unified-cooking-route`. PR #15 is a separate older draft PR and must not be treated as the broader branch's PR. No merge or PR replacement has been performed.

**Current Preview:** READY on commit `5c283c2015b844fd59fcdfe7d844fd17845b6f51`. Vercel project `persifix` remains not Live. Exact-head CI must be rechecked.

**Data work:** CNF 2026, USDA SR Legacy lineage and USDA Foundation Foods April 2026 have read-only profiles. Foundation Foods is supplementary only; candidate SR Legacy nutrient values are not approved replacements. No data ingestion or migration has occurred.

**Immediate resume point:** Revalidate the implementation branch head, CI and Preview; reconcile PR/branch strategy; complete the functional acceptance map; then continue the full Cooking vertical slice and connected Kitchen Studio modules. Do not restart discovery or claim completion from a READY Preview.


## 26. Engineering execution update — 4 December 2026

**Current implementation branch:** `feat/ahuva-kitchen-studio-completion`, now 98 commits ahead and 0 behind `ahuva/unified-cooking-route`. PR #15 remains separate. No branch retarget, merge or release was performed.

**Code correction delivered:** Fixed CNF nutrient-source description normalization in `src/lib/ahuva/food-composition-adapter.mjs`. The normalizer now collapses repeated whitespace before exact source mapping. Added a regression test covering mixed case, repeated internal whitespace and leading/trailing whitespace in `src/lib/ahuva/food-composition-adapter.test.mjs`.

**Verification:** GitHub Actions run #309 (`47342579080`) completed successfully on commit `49ef194ffc9da2faf11376d3938bf54c941bdb3c`. Meal/preparation tests, lint, TypeScript and full application build passed. Vercel Preview deployment `dpl_2aE26yvyAZUVAfxgPKngEGs7sKxh` reached READY for the same commit: https://persifix-1x1vlmw36-babatunmises-projects.vercel.app.

**What this proves:** The focused normalization correction passed the current automated workflow and a Preview build exists for that exact commit. It does not establish full Cooking or Kitchen Studio acceptance.

**Unchanged restrictions:** DeepSeek remains fail-closed; no provider request was made. No dataset import, nutrient merge, Supabase migration, Production write, branch retarget, PR merge or release occurred. Authenticated end-to-end Cooking acceptance remains outstanding.


## 27. Data-integrity hardening — 4 December 2026

**Latest implementation commit:** `5a0cc5e2a361a9a8667c82a8e269e2f2957d7965` on `feat/ahuva-kitchen-studio-completion`. The branch is 103 commits ahead and 0 behind `ahuva/unified-cooking-route`.

**Changes:**
- Corrected CNF source-description whitespace normalisation and added a regression test.
- Added strict calendar-date validation for nutrient provenance dates. Date-shaped but impossible values (for example, 31 February) are now rejected by both the CNF row adapter and canonical food-composition validator.
- Added tests for leap-year validity, impossible calendar dates and adapter rejection.
- Confirmed legacy Short-term and Long-term Cooking URLs redirect to the single unified `/kitchen/cooking` route.

**Verification:** GitHub Actions run #312 (`47343125935`) completed successfully on the latest commit: meal/preparation tests, lint, TypeScript and full Next.js build passed. An intermediate run #311 failed on the newly added impossible-date validator test because the canonical record validator still accepted date-shaped invalid dates; the missing check was corrected in commit `5a0cc5e2a361a9a8667c82a8e269e2f2957d7965`, and run #312 passed.

**Deployment:** Vercel did not create a Preview for the latest commit because the project hit its build rate limit. The most recent verified READY Preview remains on commit `49ef194ffc9da2faf11376d3938bf54c941bdb3c` at https://persifix-1x1vlmw36-babatunmises-projects.vercel.app. Do not present that deployment as containing the later calendar-validation changes.

**Unchanged restrictions:** DeepSeek remains fail-closed; no provider request, dataset ingestion, nutrient merge, Supabase migration, Production write, PR retarget, merge or release occurred. Full authenticated Cooking and Kitchen Studio acceptance remains outstanding.


## 28. Manual Cooking fallback — 4 December 2026

**User-facing improvement:** Added a manual preparation path at the Cooking entry screen. Users can now continue without granting AI-processing consent or relying on DeepSeek. The fallback preserves the user's full meal description as one editable preparation draft and does not guess dish boundaries. Users can split or add preparations themselves in the existing review workspace. If automatic interpretation fails, the same manual path remains available without making another AI request.

**Code:** `src/lib/ahuva/meal-decomposition.mjs`, `src/lib/ahuva/meal-decomposition.test.mjs`, and `src/components/AhuvaKitchen.tsx`.

**Verification:** The helper has tests for whitespace trimming, preserving the full meal description without automatic splitting, and rejecting empty/oversized input. GitHub Actions run #316 (`47343946550`) passed meal/preparation tests, lint, TypeScript and full Next.js build on commit `2600fb0a96bb8e019127e20bb85829b64bfb5eb8`. Intermediate run #314 failed TypeScript because the manual-draft helper's optional value was not narrowed before use; the guard was corrected in the latest commit and run #316 passed.

**Deployment:** Vercel still rate-limits the latest branch commit. No READY Preview exists for commit `2600fb0a96bb8e019127e20bb85829b64bfb5eb8`. The last READY Preview remains on commit `49ef194ffc9da2faf11376d3938bf54c941bdb3c` and does not contain the manual fallback.

**Status boundary:** Manual fallback is implemented in code and CI-verified, but not yet exercised in an authenticated running Preview. DeepSeek remains fail-closed. No provider request, dataset import, migration, Production write, PR retarget, merge or release occurred.


## 29. Deterministic food-alias integrity — 4 December 2026

**Implementation branch:** `feat/ahuva-kitchen-studio-completion`. Compared with `ahuva/unified-cooking-route`: 112 commits ahead, 0 behind. Latest code commit: `d4337bb5b698decb916bc35c6b912251d25a2a14`.

**Defect corrected:** The global food resolver previously allowed a verified alias whose synonym scope was missing, and did not verify that the alias's source-record ID matched a source record retained by the canonical food identity. This could promote an unproven alternate name into an exact identity match.

**Change:** Added `src/lib/ahuva/food-reference-matching.mjs` and integrated it into `src/lib/kitchen/food-reference.ts`. A verified alias now resolves only when its synonym scope is explicitly `exact`, its source is approved for use, and its source ID plus source-record ID exactly match a provenance record on the canonical food. Missing scope, broad/narrow/related/unknown scope, unapproved source, pending alias or mismatched provenance is rejected. Canonical-name matching and ambiguity behaviour are unchanged. No fuzzy matching, translation, nutrient calculation, dataset ingestion or regional defaults were added.

**Tests:** Added `src/lib/ahuva/food-reference-matching.test.mjs`; five focused Node tests passed locally, covering positive exact match and rejection of missing/non-exact scope, mismatched provenance, unapproved sources, pending and malformed aliases. This is local helper-test evidence only; a full GitHub Actions run and integrated TypeScript/build validation have not yet been confirmed for this commit.

**Deployment / CI:** No READY Preview exists for this commit. The only reported commit status is Vercel failure due to the account build-rate limit; the queried GitHub Actions run endpoint returned no workflow run for this commit. Do not treat the Vercel quota failure as an application build failure, and do not claim full CI verification.

**Governance:** DeepSeek remains fail-closed. No provider request, data import, nutrient merge, Supabase migration, Production write, PR retarget, merge or release occurred. PR #15 and PR #17 were not changed. Authenticated Cooking/Kitchen Studio acceptance remains outstanding.


## AI provider strategy proposal — 4 December 2026

**Founder direction (proposed launch allocation): selective OpenAI integration.**

- **Development, current phase:** Continue using DeepSeek for authorised development work and synthetic/non-sensitive test data. This does not authorise live provider requests; existing endpoint gates and any request-specific approval requirements remain in force.
- **Launch — sensitive health-data workloads:** OpenAI is the proposed provider for these workloads, subject to a separate assessment and explicit approval of the relevant data flows, contractual terms, retention controls, processing regions, security, applicable privacy-law requirements and clinical safeguards. OpenAI is a candidate, not yet an approved health-data processor.
- **Launch — miscellaneous, non-sensitive workloads:** DeepSeek may remain in use where the specific workload and payload are approved and its API-specific privacy/contractual due diligence is satisfactory.
- **Architecture requirement:** Keep provider integrations behind a provider-independent Sanctos AI Gateway with workload-based routing, provider adapters, cost/usage controls, fail-closed behaviour and auditable configuration. Guardians must not depend directly on a provider-specific API.
- **Cost principle:** Do not route every request to both providers. Select the provider by approved workload, safety, privacy, quality, reliability and total cost.

**Status and approval boundary:** This records the founder's proposed launch direction; it is not authorisation to integrate or activate OpenAI, send health data to any provider, create an API account, incur spend, change hosting, enable fallback, or alter current engineering scope. No provider migration or implementation is authorised by this decision. Before launch, benchmark candidate models against representative Sanctos workloads and obtain documented privacy, security, legal and clinical approval. Keep existing AI request gates closed until their separately stated conditions and approvals are met.

**Rationale:** Avoid single-provider concentration risk while retaining cost discipline during bootstrapped development. Sanctos owns its clinical safeguards and user experience independently of any model provider.


## AI strategy clarification — DeepSeek is a development choice, not a lock-in — 4 December 2026

The founder has reinforced the standing direction:

- **Now:** Use DeepSeek for current development to conserve cash, within existing approval gates and synthetic/non-sensitive payload restrictions.
- **At launch:** Plan for workload delegation across approved providers. OpenAI integration must be anticipated in the architecture and launch plan; it must not be treated as an optional afterthought requiring a product rebuild.
- **Provider flexibility:** Do not hard-code DeepSeek as the permanent default or make guardians dependent on DeepSeek-specific behaviour. The provider-independent AI Gateway and adapters must make OpenAI integration and workload reassignment practical.
- **Launch allocation:** OpenAI is the proposed provider for approved sensitive health-data workloads, subject to data-protection, contractual, security, clinical and jurisdictional review. DeepSeek may continue handling approved miscellaneous/non-sensitive workloads if its due diligence is satisfactory. Final routing is a launch gate, not a pre-authorised provider activation.
- **Commercial discipline:** Design bounded prompts and outputs, input/context limits, retry limits, per-user and per-feature quotas, rate limits, usage metering, budget alerts and hard spending controls. Measure actual cost per active/paid user and protect gross margin. Output-token limits alone do not cap total cost.
- **Model choice:** Benchmark appropriate mid- and higher-capability OpenAI models against representative Sanctos tasks. Do not select a model solely by its name or headline price; validate clinical quality, latency, reliability, privacy eligibility and total cost.
- **No premature spend:** No OpenAI account creation, API-key configuration, provider activation, paid test, or engineering implementation is authorised by this clarification. Continue the current DeepSeek development plan.

**Pricing note:** API prices are changeable and depend on model, processing tier, context length, cached input, tools and other usage. Any launch budget must be recalculated from the official pricing page at the time of selection. Token-volume examples are estimates, not a spending commitment.


## AI provider operating decision — DeepSeek during build, selective delegation at launch — 4 December 2026

**Founder-confirmed operating direction**

- **Current build phase:** DeepSeek is the provider to use for getting Sanctos AI functionality working and validating the current product. Do not switch the active development effort to OpenAI or make OpenAI a build dependency.
- **Current credit position:** The founder reports approximately **US$5 of DeepSeek API credit currently loaded** and intends this to cover controlled development/validation through the launch preparation period. Treat this as the available existing balance, not a guaranteed runway: monitor actual usage, keep requests bounded, and do not purchase/top up additional credit without explicit founder approval.
- **At launch:** Sanctos is not DeepSeek-exclusive. Plan for selective workload delegation across providers. OpenAI remains the proposed candidate for approved sensitive-health-data workloads, subject to separate privacy, legal, contractual, security, jurisdictional and clinical approval. DeepSeek may continue for approved non-sensitive workloads if its API due diligence is satisfactory.
- **Provider-independent architecture:** Keep the AI Gateway and provider adapters independent of any one vendor. Guardians must not call provider-specific APIs directly or assume DeepSeek is permanent. OpenAI integration and workload reassignment should be possible without rebuilding guardian experiences.
- **Model selection:** Do not choose providers or models by brand, headline benchmark or price alone. Before launch, benchmark representative Sanctos tasks for factual accuracy, reasoning, safety-rule adherence, consistency, latency, reliability and total cost. Include Ahuva meal/ingredient reasoning, cardiovascular education, medication/substance safety, clinical navigation and simple classification. Use synthetic/non-sensitive test data unless a specific data flow has separately passed its privacy and approval gates.
- **Cost controls:** Bound input/context and output, minimise unnecessary history, set retry limits, quotas and rate limits, meter usage by feature and user, and establish budget alerts and hard spending controls. Track total input, output, cached-token, reasoning/tool and retry costs; output-token limits alone do not cap spend. Measure AI cost per active and paid user against subscription revenue and gross margin.
- **Clinical safeguards:** Provider models are assistive components, not clinical authorities. Keep deterministic nutrition calculations, clinical rules, safety checks, escalation behaviour and appropriate professional review independent of the model provider.

**Approval and pause boundaries**

This decision confirms DeepSeek as the current build provider and records the founder-reported existing credit balance. It does not authorise a credit top-up, OpenAI account/key creation, paid provider substitution, Production activation, use of real sensitive health data, hosting changes or any previously gated action. Existing AI endpoint flags remain fail-closed until their documented conditions are met and the required test approval is given. The engineering pause and Vercel deployment-rate-limit restriction remain in force unless separately lifted by the founder; documentation updates do not resume engineering or deployment work.

**Decision rationale**

Use the existing low-cost DeepSeek allocation to complete and validate the product foundation while preserving the option to route higher-stakes or otherwise better-suited workloads to another approved provider at launch. Optimise for user value, clinical safety, privacy, reliability and sustainable unit economics—not provider loyalty.



## Executive build checkpoint — 5 December 2026

**Current implementation branch:** `feat/ahuva-kitchen-studio-completion`  
**Latest implementation commit:** `32b246e09076c3d34792cd6e5fe0bc55e684be57` — [view commit](https://github.com/Babatunmise/persifix/commit/32b246e09076c3d34792cd6e5fe0bc55e684be57).  
**PR:** #17 remains open and draft; no merge or retarget was performed.

### Build completed

A focused privacy consistency correction was committed as one coherent change across four files:
- Added `src/lib/ahuva/sensitive-cooking-context.mjs` as the shared fail-closed screening rule.
- Added `src/lib/ahuva/sensitive-cooking-context.test.mjs` with regression cases for clinical, medical, medication, allergy and ordinary cooking text.
- Updated both `/api/kitchen` meal-understanding and `/api/kitchen/assist` Cooking-assistance routes to use the same helper.

The defect was inconsistent screening: the meal-understanding endpoint had a narrower rule than the full assistant endpoint. Both now apply the same broader screening set, including clinician/care context, symptoms, diseases, treatment, medical history, pregnancy/breastfeeding, allergies/intolerances and medication-related terms. This is a targeted text filter, not a complete clinical-data detector or a guarantee that all sensitive content is caught.

### Verification state

- GitHub Actions Ahuva Phase 1 validation run #332 (`47510022092`) was observed **in progress** immediately after the commit. Do not mark the change CI-verified until the run completes successfully and the exact head is confirmed.
- No local test execution is claimed.
- No Vercel Preview was requested as part of this checkpoint. Wait for a major integrated Cooking milestone before a controlled Preview, per founder direction.
- No DeepSeek request was made; all AI gates remain fail-closed. No secrets were read or changed.
- No database migration, data import, Production write/deployment, merge, release, provider activation or spend occurred.

### Engineering cadence — founder-confirmed

Reduce commit frequency. Work in coherent batches on the existing implementation branch; run available checks during development; create a single commit for a meaningful, verified checkpoint rather than committing every small change. Preview only at major milestones/checkpoints. Keep the canonical Notion and GitHub handovers synchronised so the next chat can resume without relying on conversation history. Do not merge, deploy to Production, activate providers, change schemas/security controls or incur spend without the required explicit approval.

### Next execution

1. Confirm run #332 result for the exact commit; fix any failures before proceeding.
2. Continue the Cooking vertical slice, reviewing UI state transitions, manual fallback, preparation ownership, deterministic Pot Math and error/recovery behaviour as one integrated journey.
3. Keep nutrition values source-backed; do not fill missing values with assumptions or import datasets without approval.
4. Keep Preview and live AI disabled until the agreed milestone and separate approval gates are met.

## Verification addendum — 5 December 2026

Run #332 (`47510022092`) has now completed **successfully** on the exact implementation commit `32b246e09076c3d34792cd6e5fe0bc55e684be57`. The single Ahuva unified Cooking job passed the meal/preparation test suite (including the new shared screening tests), lint, TypeScript checking and full Next.js build. The optional CI lockfile commit step was skipped. [Workflow run](https://github.com/Babatunmise/persifix/actions/runs/47510022092).

Vercel automatically created a Git-linked Preview deployment for that same commit and it reached **READY**: [Preview URL](https://persifix-owp5xa7jc-babatunmises-projects.vercel.app), deployment `dpl_7HtAJp15Qk4vpEUjxMdExdCw74Z7`. This was automatic Git integration, not a manually requested milestone Preview. No authenticated user journey or visual acceptance test has been performed; READY proves build/deployment readiness only.

Branch-scoped Preview metadata was rechecked without decrypting secrets: `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=false`, `SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED=false`, and `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_ASSISTANCE_ENABLED=false`. No DeepSeek request was made.

**Acceptance status:** The shared screening implementation and CI validation are complete. End-to-end Cooking/Kitchen Studio acceptance remains incomplete. Do not mark the product journey accepted or enable AI based on this build.

## Founder-approved Ahuva one-day build plan — 5 December 2026

### Objective
Deliver a genuinely usable, end-to-end Ahuva Kitchen Studio, centred on the complete AI-assisted Cooking journey. This is a working-product objective, not a UI/demo milestone. The founder's target is one focused working day. This is an execution target, not a guarantee; report hard blockers immediately and do not misrepresent partial completion.

### Explicit founder authorisation
The founder has explicitly authorised full integration of the existing DeepSeek AI into the non-production Ahuva Preview workflow and use of the currently available DeepSeek API balance to validate the complete Cooking process. This is not restricted to a single request or an arbitrary small number of calls. Meter usage, avoid wasteful retries/context, and do not top up or spend additional money without approval. Use ordinary synthetic/non-sensitive cooking examples for provider validation. Do not send personal identifiers, diagnoses, medication details, allergies, or other sensitive health information through the current Vercel/DeepSeek path. Keep consent, screening, minimisation and fail-safe behaviour. This approval permits the branch Preview AI gates necessary for the authorised workflow; it does not authorise Production activation.

This approval supersedes the earlier requirement to seek a separate founder approval for each synthetic/non-sensitive Preview request. It does not supersede the existing restrictions on Production, real sensitive health data, hosting/legal due diligence, database migrations, RLS/security changes, provider substitution, credential disclosure, paid upgrades, top-ups or irreversible actions.

### Delivery sequence
1. **Revalidate and preserve:** inspect the latest implementation branch/PR stack, actual route/UI state, DeepSeek adapter, Supabase persistence, nutrition source/provenance and current Preview configuration. Reuse working foundations; no parallel rebuild.
2. **Complete the Cooking interaction:** natural meal entry; structured interpretation into distinct preparations; one-time versus multi-day intent; contextual clarification; ingredient/quantity/unit/serving editing; correction without losing prior answers; review and explicit user confirmation.
3. **Integrate DeepSeek end-to-end:** use the existing provider adapter and current balance. Validate response schemas, malformed/empty responses, timeouts, retries, context continuity, safe errors and manual continuation. DeepSeek provides language understanding and guidance, not authoritative nutrient values or clinical decisions.
4. **Connect deterministic nutrition:** resolve ingredients against approved, provenance-backed food references; normalise practical units/quantities; calculate servings and meal totals deterministically. Preserve ambiguity and missing nutrients as unknown; never invent values or silently fuzzy-match unverified foods.
5. **Finish the user-facing Cooking loop:** useful meal-improvement suggestions and preparation guidance; ingredient/preparation edits; review; confirm; save; reopen/reuse; recover interrupted sessions. Preserve manual fallback if AI is unavailable.
6. **Connect the Kitchen Studio:** make Cooking, Pantry, Grocery Intelligence and Saved Meals coherent using existing foundations. Prioritise the complete Cooking journey; implement only the minimum connected module work needed for the Studio to be genuinely usable, rather than expanding into unrelated feature scope.
7. **Validate the product, not just the code:** use real DeepSeek requests with synthetic ordinary meal examples; exercise complete flows in the Preview UI, including composite meals, ambiguous quantities, corrections, serving changes, unavailable nutrition records, provider errors, manual fallback, saving and session recovery. Automated tests, lint, type checks and build are supporting evidence, not acceptance by themselves.
8. **Deliver and document:** provide the usable Preview for founder acceptance, list any remaining non-critical limitations, and update the GitHub Product Directory and Notion Master Handover, Development Timeline, New Chat Handover Prompt and Acceptance Checklist with exact evidence and status.

### Definition of functional delivery
- A user can start with a natural-language meal request and complete a full Cooking session without manually operating hidden tools.
- DeepSeek actually processes the request and follow-up answers in the non-production workflow.
- Composite meals are represented as separate preparations and can be corrected by the user.
- Ingredients, amounts, units, servings and cooking intent remain editable and coherent.
- Nutrition values come only from deterministic calculations over defensible source records; unknown values remain explicit.
- User reviews and confirms before saving; saved meals and sessions can be reopened where supported.
- AI failure does not trap the user; manual fallback preserves their work.
- No critical security, privacy, clinical-safety, persistence or data-integrity defect remains in the delivered Cooking path.
- CI/build success or a READY deployment alone never counts as product acceptance.

### Execution cadence and boundaries
Work in one focused sprint, batch related changes, and commit coherent checkpoints rather than every small edit. Do not create repeated previews; use the existing READY Preview where suitable and generate a new Preview only when an integrated checkpoint requires it. Automatic Git-linked deployments may still occur on branch pushes. No Production deployment, merge/release, schema migration, RLS/security-control change, hosting-plan purchase, provider substitution or additional spend without separate founder approval. Keep Production AI flags disabled.

### Current known starting point
Implementation branch: `feat/ahuva-kitchen-studio-completion`; PR #17 remains open/draft and unmerged. Latest recorded implementation commit: `32b246e09076c3d34792cd6e5fe0bc55e684be57`. GitHub Actions run #332 passed tests, lint, TypeScript and Next.js build. A Git-linked Preview for that commit reached READY, but no authenticated end-to-end user journey was accepted. All three Preview AI flags were recorded false at the last inspection; founder authorisation now permits enabling the branch Preview gates for the scoped workflow. Revalidate actual state before changing them. No DeepSeek request has yet been recorded.


## Executive checkpoint — 5 December 2026: Gate B data import and Preview configuration

### Verified Gate B work

The founder approved the necessary non-production Gate B persistence/security changes and import of CNF 2026 records that pass the existing source and quality checks. Work was confined to disposable Supabase project `ebozlidprmsvbcsepzpz`; Production Supabase was not changed.

- CNF 2026 import completed successfully in GitHub Actions run [#47513953790](https://github.com/Babatunmise/persifix/actions/runs/47513953790).
- Imported **5,993 food records and 38,887 nutrient records** for seven nutrients: protein, total fat, energy, dietary fibre, potassium, sodium and saturated fat.
- Imported nutrient units are canonicalised to g, mg and kcal. No duplicate source/food/nutrient/preparation groups were found.
- No blocked source-quality classes were imported. Current imported provenance classes: external reference 27,465; analytical 5,366; calculated 3,424; calculated from recipe 1,104; literature-derived 737; imputed 594; label-declared 190; regulatory-adjusted 7.
- The approved Health Canada CNF 2026 source row reports `import_status=completed`, 5,993 foods, 38,887 nutrient records and no import error.

### Persistence and owner-scoped access

Gate B now has the Ahuva cooking persistence and provenance schema, plus the owner-scoped write migration. The Cooking UI contains save-progress, save-to-Saved-Meals and resumable-session flows through `/api/kitchen/session` and the `ahuva_save_cooking_session` RPC. Pantry CRUD endpoints and RPCs are present. The relevant RPCs run as SECURITY INVOKER; authenticated writes are constrained by owner RLS. These changes have not been applied to Production.

### Preview and CI state

- Latest implementation commit: [05e40aced57e83028a214f4e0d871fd5c4912600](https://github.com/Babatunmise/persifix/commit/05e40aced57e83028a214f4e0d871fd5c4912600) — normalises CNF nutrient units before import.
- PR #17 remains open/draft and unmerged.
- GitHub Actions PR validation run [#47513957831](https://github.com/Babatunmise/persifix/actions/runs/47513957831) passed the unified Ahuva Cooking checks.
- Git-linked Vercel Preview for the latest commit reached READY: https://persifix-apz3nefo2-babatunmises-projects.vercel.app (deployment `dpl_5JnY6pgi25TdoCv8zfCYkfsbupUG`). This confirms deployment readiness only, not product acceptance.
- All three Ahuva AI Preview gates/client flag are now `true` on `feat/ahuva-kitchen-studio-completion` only. A project-level encrypted `DEEPSEEK_API_KEY` exists for Preview; its value was not decrypted. No Production AI flag/key was enabled.
- No authenticated end-to-end user journey or successful DeepSeek request has yet been verified. Vercel runtime logs returned no entries in the checked 30-minute window. Do not claim the provider path is tested until an authenticated synthetic meal request succeeds.

### Outstanding product gaps — do not call Kitchen Studio complete

- `pot-math.mjs`, food-reference matching and source-backed composition data remain foundations; the deterministic nutrition calculator is **not yet connected to the Cooking UI or API**.
- `ahuva_food_portions` and `ahuva_food_aliases` remain empty. There are no imported source-defined household portions, and no curated aliases for everyday food names.
- Only 3,312 of the 5,993 CNF food records have an explicit preparation state; the rest must remain unavailable for state-specific calculation unless the user can select a supported preparation state with a defensible source match.
- Pot Math requires known edible mass in grams and matching preparation state. Do not convert cups, spoons, pieces or servings to grams without a verified food-specific portion record. Missing nutrients and unsupported measures must remain unknown.
- The Pantry API and persistence path exist, but full user-facing Pantry/Grocery Intelligence/Saved Meals integration and acceptance remain outstanding. Do not represent placeholder modules as complete.
- No authenticated save/reopen/recovery test has been completed. Automated checks and READY deployment are not substitutes for this test.

### Security and governance notes

Supabase security advisors currently report: (1) an informational RLS-enabled table with no policy on `private.api_rate_limits` (deny-all behaviour; retain unless a reviewed access requirement exists), and (2) leaked-password protection disabled. Do not change Auth security settings without the appropriate founder decision. Vercel/DeepSeek privacy and contractual due diligence remains a Production gate. Continue to use synthetic, ordinary cooking examples only; do not send personal identifiers, diagnoses, medications, allergies or other sensitive health data through this Preview path.

### Next execution

1. Run one authenticated Preview journey with synthetic meal data: natural entry, DeepSeek decomposition, clarification, corrections, manual fallback, save, reopen and recovery. Capture actual provider-call and persistence evidence.
2. Connect deterministic nutrition to Cooking using explicit food selection, approved provenance, explicit preparation state and known edible mass. Keep unsupported volume/household measures visibly unknown until source-defined portions are profiled and imported.
3. Profile and implement source-defined portions and controlled aliases only with source/quality checks; never fuzzy-match silently.
4. Finish user-facing module connections and acceptance tests. Keep Production, merge/release and additional spend separately gated.


## Cooking nutrition integration checkpoint — 5 December 2026

This checkpoint supersedes the preceding note that Pot Math was disconnected from the Cooking UI/API. The existing Cooking UI already contained verified-food selection and nutrition controls; the required backend routes were missing. They are now implemented on `feat/ahuva-kitchen-studio-completion`.

### Implemented

- `GET /api/kitchen/food-search`: authenticated and rate-limited search over verified food records whose source is approved for storage and redistribution. Search returns candidate records matching the selected preparation state; the user must explicitly select the exact record. No silent fuzzy match or automatic substitution.
- `POST /api/kitchen/nutrition/calculate`: authenticated and rate-limited calculation using approved source records read under the user's Supabase session/RLS.
- The route maps the selected food records and nutrient provenance into the existing deterministic `calculateMealNutrients` Pot Math engine. It calculates meal totals and per-serving values only when a numeric serving count is supplied.
- Strict edible-mass parsing supports g, kg, mg, oz and lb. It rejects volume, count and serving descriptions rather than guessing volume-to-mass conversions.
- Missing nutrient records remain incomplete. Blocked provenance classes are excluded. Source attribution is returned with the assessment.
- The existing Cooking UI calls these routes, displays candidate selection and nutrition results, and clears a selected food record if the ingredient name or preparation state changes.

### Verification

- Latest implementation commit: [d5d5e124667412b42aa05bf7f1d3ca8982ae98e6](https://github.com/Babatunmise/persifix/commit/d5d5e124667412b42aa05bf7f1d3ca8982ae98e6).
- GitHub Actions run [#47515161700](https://github.com/Babatunmise/persifix/actions/runs/47515161700) passed **142 tests**, lint, TypeScript checking and the full Next.js build.
- Vercel Git-linked Preview for the exact commit reached READY: https://persifix-dql589qe6-babatunmises-projects.vercel.app (deployment `dpl_88t5nX6aNf1GY1dtRhutBTXqqdbh`).
- The preceding Vercel build failure on commit `537b192e757f19a0798954411227abc2cc16d77e` was a TypeScript narrowing error. The preparation-state guard was corrected in the current commit; the latest deployment succeeded. Keep the failed attempt in the timeline as caught-and-corrected history.

### Remaining limitations and acceptance boundary

- The calculation uses the imported seven CNF nutrients and per-100g edible basis. The food-portion table and curated food-alias table remain empty; cups, tablespoons, pieces and household portions are not yet supported. Users must provide an explicit mass.
- Only 3,312 of 5,993 CNF food records have an explicit preparation state. Food search only returns records with a supported explicit state; it does not guess for the remaining 2,681.
- The current search returns candidate names from the CNF catalogue; global aliases, transliterations and broader food-source coverage remain future data work.
- No authenticated end-to-end user journey has been completed. The Preview is READY and CI is green, but the founder still needs to verify sign-in, food selection, calculation, save/reopen/recovery and the actual DeepSeek request path with synthetic ordinary meal data.
- All three Ahuva AI flags are enabled on the implementation branch's Preview only. The project-level encrypted Preview DeepSeek key remains configured; its value was not decrypted. This nutrition calculation is deterministic and does not call DeepSeek. No successful DeepSeek request is verified.
- Production Supabase, Production AI, merge/release and additional spend remain separately gated. Do not send personal identifiers, diagnoses, medications, allergies or other sensitive health data through this Preview path.

### Next actions

1. Complete one authenticated synthetic Preview journey and capture evidence for DeepSeek, nutrition, save/reopen and recovery.
2. Profile CNF measure-weight records before importing source-defined portions; keep any unverified measure unavailable.
3. Add curated exact aliases only with source, language and region provenance and explicit user confirmation.
4. Finish the remaining connected Kitchen Studio modules and founder acceptance.


## Executive checkpoint — 5 December 2026: Cooking, Pantry, Grocery and Saved Meals integration

This checkpoint supersedes the previous note that the nutrition engine was disconnected from Cooking and that the Pantry/Grocery/Saved Meals user-facing modules were still placeholders. It does **not** constitute authenticated product acceptance.

### Verified implementation state

- Implementation branch: `feat/ahuva-kitchen-studio-completion`.
- Latest implementation commit: [0b9ba8705ac62db490a4ad84ea6563f535a0d6d3](https://github.com/Babatunmise/persifix/commit/0b9ba8705ac62db490a4ad84ea6563f535a0d6d3).
- PR #17 remains open, draft and unmerged; it is still stacked on `feat/ahuva-deepseek-meal-understanding-preview`. Do not merge or retarget without a separate decision.
- GitHub Actions run [#47515817081](https://github.com/Babatunmise/persifix/actions/runs/47515817081) passed the Ahuva suite, 142 tests, lint, TypeScript and the full Next.js build.
- Git-linked Vercel Preview for the exact commit reached READY: [https://persifix-29r8c56dq-babatunmises-projects.vercel.app](https://persifix-29r8c56dq-babatunmises-projects.vercel.app), deployment `dpl_DQoJYVycjBFhQoTTLCwBjR8ZGZ7N`.

### Cooking and deterministic nutrition

- The existing Cooking UI is connected to authenticated, rate-limited `GET /api/kitchen/food-search` and `POST /api/kitchen/nutrition/calculate`.
- Food search only returns approved, verified food records matching an explicitly selected preparation state. The user must select the candidate; there is no silent fuzzy substitution.
- Nutrition calculations use the deterministic Pot Math engine and source-backed CNF values. Explicit edible mass is required (g, kg, mg, oz or lb). Volume, count and serving descriptions are not converted to mass without verified portions.
- Missing nutrient coverage remains incomplete and source provenance is retained. The calculation does not call DeepSeek.
- CNF Gate B currently contains 5,993 foods and 38,887 nutrient records across seven nutrients. Sodium is present for 5,829 foods (97.26%); potassium for 5,721 foods (95.46%). 3,312 foods have an explicit preparation state; 2,681 do not.
- CNF portion and curated alias tables remain empty. Household measures, translations and broader global aliases are not supported. Do not infer preparation state or volume-to-mass conversions.

### Pantry, Grocery and Saved Meals

- Pantry has authenticated owner-scoped read/add/remove flows.
- Grocery List has authenticated owner-scoped add/list/remove flows. Marking an item purchased creates a user-confirmed Pantry item through `ahuva_complete_grocery_item`; removing it from the list does not remove the Pantry record.
- Saved Meals can be listed and displayed. A new **Use this meal** action opens the saved plan back in Cooking through an authenticated, owner-filtered session API. The original saved plan remains saved; a reused plan starts a new Cooking session.
- Cooking sessions support save-progress and resumable-session lookup. These features still require authenticated user acceptance.
- Grocery Intelligence currently provides a personal shopping list and Pantry handoff. It does not yet provide verified brand, price, store availability or product recommendations; the UI must not imply those capabilities exist.

### Gate B security verification

Only disposable Supabase Gate B project `ebozlidprmsvbcsepzpz` was changed. Production Supabase was not touched.

- Cooking-session, session-context, Saved Meals, Pantry and Grocery writes are owner-scoped with RLS.
- Relevant write RPCs use SECURITY INVOKER.
- For `ahuva_grocery_items`, anonymous table privileges were revoked; authenticated users retain the required CRUD privileges under owner RLS.
- `ahuva_complete_grocery_item(uuid)` is executable by authenticated users only; anonymous execution was revoked.
- The Grocery privilege hardening was applied to Gate B and verified by querying table grants, function grants and owner policies.
- No Pantry, Grocery, Saved Meals or Cooking-session user records have been created as part of this infrastructure validation.

### AI Preview and acceptance boundary

- The three Ahuva AI Preview flags are true on `feat/ahuva-kitchen-studio-completion` only.
- An encrypted project-level Preview `DEEPSEEK_API_KEY` exists; its value has not been decrypted. The provider remains DeepSeek.
- No authenticated DeepSeek request or complete user journey has been verified. CI and a READY Preview are not product acceptance.
- Use ordinary synthetic cooking examples only. Do not send personal identifiers, diagnoses, medication details, allergies or other sensitive health information through the current Preview path.
- Production Supabase, Production AI, Production deployment, merge/release and additional spend remain separately gated.

### Next required work

1. Complete one authenticated synthetic Preview journey covering DeepSeek meal interpretation, follow-up, corrections, manual fallback, deterministic nutrition, save-progress, Saved Meals reuse and interrupted-session recovery.
2. Confirm grocery-to-Pantry handoff and Pantry CRUD with an authenticated account.
3. Profile source-defined CNF portions and add only defensible, provenance-backed portions and exact aliases.
4. Resolve any issues found in the authenticated journey, then present the Preview for founder acceptance.


## Kitchen Studio integration update — 5 December 2026

This update supersedes the prior status that Pantry/Grocery/Saved Meals were only placeholders. The current implementation branch now has working foundations for these flows, but the full Grocery Intelligence experience is not yet accepted.

### Newly implemented and verified in code

- **Pantry:** authenticated owner-scoped add/remove API and UI. Gate B RLS and grants constrain writes to the signed-in owner.
- **Grocery List:** Gate B table `ahuva_grocery_items`, owner-scoped RLS, authenticated CRUD route and UI. A purchased item is moved into Pantry through the atomic `ahuva_complete_grocery_item` RPC; the function runs as SECURITY INVOKER and is executable by authenticated users only. The table, policies, grants and RPC are present in Gate B.
- **Saved Meals:** the Saved Meals list now has a “Use this meal in Cooking” action. The authenticated, rate-limited `GET /api/kitchen/session?recipeId=...` route returns only the current user's saved recipe. Cooking validates and normalises the snapshot, opens it as a new editable session, clears stale AI/nutrition state and leaves the original saved meal unchanged.
- **Nutrition:** authenticated food search and deterministic Pot Math calculation endpoints remain connected to the Cooking UI. Food identity and preparation state require explicit user selection. Only explicit edible mass is accepted until source-defined portions are available.

### Current verification state

- Latest branch head: [b8d415bda3e2cccfe308731f97c6c6c799065b0e](https://github.com/Babatunmise/persifix/commit/b8d415bda3e2cccfe308731f97c6c6c799065b0e). This latest commit changes the CNF profiling script; the Cooking app code is included in the preceding app checkpoint.
- Full Ahuva CI run [#47515977261](https://github.com/Babatunmise/persifix/actions/runs/47515977261) passed for app commit `b531aa39396062d7d0208a5c67ce83862c38b135`, including tests, lint, TypeScript and build.
- Vercel Preview for the exact latest branch head is READY: https://persifix-kt50xhsha-babatunmises-projects.vercel.app (deployment `dpl_G1Sy7EuyDK1PB2t7PUo7EcjZeCT3`).
- PR #17 remains open/draft/unmerged. No authenticated end-to-end user journey or successful DeepSeek request has been verified. The three Ahuva AI Preview gates are enabled on this implementation branch only; Production AI remains off.

### Grocery and Saved Meals acceptance limits

The Grocery screen currently provides a basic list: add, remove, and mark purchased (which adds to Pantry). It does not yet provide price/stock comparison, brand/product intelligence, store availability, nutrition-aware basket suggestions or other market data. Do not market this as full Grocery Intelligence. Pantry currently supports basic item management; advanced expiry, stock and household workflows remain outstanding. Saved Meals can now reopen as a new Cooking session, but editing an existing saved recipe in place is not supported; saving a changed version creates a new saved plan.

### CNF household-measure investigation — no import yet

The first source-profile attempt found 21,207 CNF User-defined measure rows, 7,193 Refuse rows and 1,468 Yield rows. The profile's Measure Name header mapping did not resolve, so it reported zero eligible portion rows. **No portion rows were imported.** A dynamic source-header mapping has been added to the profile script, but a successful rerun has not yet been verified.

The official Health Canada CNF 2026 structure guide distinguishes Refuse (inedible material), User-defined (common household measures such as 250 ml or one medium fruit) and Yield. Only User-defined records are candidates for household portion conversion; Refuse and Yield must not be treated as portions. CNF 2026 measure weights are direct gram weights, and nutrient-per-portion calculation is per-100g nutrient value multiplied by measure weight and divided by 100. Source: [Health Canada, Canadian Nutrient File 2026 — database structure and file content description](https://publications.gc.ca/collections/collection_2026/sc-hc/H164-189-1-2026-eng.pdf), pages 16–19.

CNF 2026 also has 1,384 English alternate-description records and 2,259 French alternate-description records. They are not yet imported as aliases. Any future alias use must preserve Canadian source/region and language provenance and remain a user-confirmed candidate, not an automatic food match.

### Next execution

1. Founder-authenticated Preview test using ordinary synthetic meals: food search, explicit selection, nutrition, DeepSeek interpretation, save, reopen and interrupted-session recovery.
2. Re-run and independently verify CNF User-defined measure profiling; import only valid, unique, positive-weight rows with source provenance. Exclude Refuse and Yield.
3. Decide and implement controlled alias ingestion/search with region/language tags.
4. Complete remaining Pantry and Grocery Intelligence requirements, then founder acceptance. No Production changes, merge/release, sensitive-health-data testing or additional spend.


## Verified executive revalidation — 5 December 2026 (evening)

### Implementation and Preview
- Implementation branch: `feat/ahuva-kitchen-studio-completion`.
- Latest verified READY Preview deployment: `dpl_h43mGetGnQRLWqQYLmiLYsUssNPt`, resolving to commit `c44ced870b392176b7859dc7df9e95f7c720cbea` (`fix(ahuva): correct provider failure helper module syntax`). The branch alias used by the Preview E2E workflow resolves to this same READY deployment.
- The preceding deployment failed because TypeScript's `export type` syntax had been placed in `deepseek-failure.mjs`. The current module uses a JSDoc typedef; Vercel's subsequent build completed successfully. The build output includes the Cooking, Pantry, Grocery Intelligence and Saved Preparations routes. This is build evidence, not authenticated acceptance.
- GitHub combined status reports Vercel success for the current deployed commit. No full Ahuva CI run was found for this exact commit. The latest full Ahuva run, #47515977261, passed on earlier app commit `b531aa39396062d7d0208a5c67ce83862c38b135`; the current branch is five commits beyond that point. The current `ahuva-phase-1-validation.yml` push trigger does not include `feat/ahuva-kitchen-studio-completion`.
- A targeted local Node test of the exact current `deepseek-failure.mjs` and its test file passed 4/4 cases. This verifies the provider-failure classification helper only; it does not replace full CI.
- Runtime logs for the current Preview returned no entries in the inspected 50-minute window. No authenticated end-to-end DeepSeek success is recorded.

### Branch and PR integration
- Current implementation branch compared with `ahuva/unified-cooking-route`: 152 commits ahead, 0 behind.
- Compared with `feat/ahuva-deepseek-meal-understanding-preview`: diverged, 119 ahead and 20 behind. The 20 base-side commits touch seven files; five files are byte-identical across both branches, while the two differing files are additive in the current implementation branch (CNF profile workflow branch filter and the expanded CNF measure/alternate-description profile). This is not proof of PR mergeability.
- PR #15 and PR #17 remain open, draft and unmerged. PR #17 is documented as stacked on the DeepSeek/PR #15 work. The available GitHub issue response did not expose PR #17's actual base ref or mergeability.
- Integration recommendation: the unified Cooking branch is the cleanest candidate base because the current implementation is already 152 commits ahead of it with no commits missing. If PR #17 still targets the divergent DeepSeek branch, review its actual base and mergeability, then seek approval before retargeting. No retarget, merge or release was performed.

### DeepSeek gate and test boundary
- All three branch-scoped Preview flags are confirmed `true` for `feat/ahuva-kitchen-studio-completion`. A project-level encrypted Preview `DEEPSEEK_API_KEY` exists; its value was not decrypted. These settings do not enable Production.
- The two server endpoints remain scoped to Vercel Preview, require authenticated requests and explicit in-product consent, reject detected sensitive medical/allergy/medication context, redact detected direct identifiers, use a fresh random request ID, disable provider-side hidden reasoning, request structured JSON with the provider safety check, and use no-store/timeout handling. These controls do not resolve outstanding provider retention, processing-region, training-use or contractual questions.
- The existing authenticated E2E script sends two consented requests to DeepSeek using the synthetic meal description `Rice with vegetable soup and grilled chicken`, then checks deterministic nutrition, Grocery-to-Pantry handoff, Cooking-session save/restore and Saved Meal reopening. It creates a disposable Gate B test identity and attempts cleanup. Running it is an external provider test and requires fresh explicit founder approval for this exact synthetic Preview flow. No such request was made in this checkpoint.
- Production AI, Production data and Production deployment remain separately closed.

### CNF household-measure profile
- GitHub Actions CNF profile run #47516236457 completed successfully.
- The read-only profile found 21,206 eligible User-defined measure rows across 5,890 foods and 1,184 measure codes; zero duplicate key groups; one row rejected for a missing/unknown measure label. Refuse and Yield rows were excluded.
- Gate B tables `ahuva_food_portions` and `ahuva_food_aliases` both exist and currently contain zero rows. No portion or alias import, schema migration or Production write was performed. The acceptance checklist requires separate explicit approval before source import.

### Immediate next engineering actions
1. Obtain fresh explicit approval for the defined synthetic DeepSeek Preview E2E test; then run the existing authenticated flow against the verified branch alias and review the result.
2. Close the exact-head CI gap for `feat/ahuva-kitchen-studio-completion` without creating unnecessary Preview deployments.
3. Complete the remaining Cooking acceptance scenarios, then verify Pantry, Grocery and Saved Preparations together. Do not import CNF portions or aliases until separately authorised.
4. Update this record with exact run, deployment and acceptance evidence. No merge, retarget, Production action, migration or additional spend is authorised by this checkpoint.


## E2E workflow safety and PR integration audit — 5 December 2026 (evening)

### Actual PR topology
- GitHub API confirms PR #17 is open/draft, head `feat/ahuva-kitchen-studio-completion` at `c44ced870b392176b7859dc7df9e95f7c720cbea`, base `feat/ahuva-deepseek-meal-understanding-preview` at `9eacbe63fb82ab85cd9c0505e1a84ce5c37e3274`.
- GitHub reports `mergeable=false` and `mergeable_state=dirty`. Do not merge.
- Current implementation is 152 commits ahead and 0 behind `ahuva/unified-cooking-route`. Retargeting PR #17 to that unified base is the recommended integration path to assess, but no retarget was made; obtain founder approval before changing the PR base.

### Automatic E2E workflow audit
- `.github/workflows/ahuva-preview-e2e.yml` has both a push trigger on the implementation branch and a manual `workflow_dispatch` trigger. Its script sends two consented DeepSeek requests before testing nutrition, Grocery-to-Pantry, session persistence and Saved Meal reuse. Automatic push-triggered provider requests are not compatible with the separate explicit-approval requirement.
- Run #47516112038 failed at authenticated Preview session readiness with HTTP 401. The disposable test identity was created and then removed. The script did not enter `run_e2e`; no DeepSeek request or application-record write occurred.
- Run #47521090207 failed with HTTP 401 while creating the disposable test identity. No test identity was created and the script did not enter `run_e2e`; no DeepSeek request or application-record write occurred.
- These two failed runs therefore did not transmit meal content to DeepSeek. They do not constitute authenticated product acceptance.

### E2E cleanup blocker
- The current cleanup Edge Function verifies the `ahuva_e2e` marker and `@example.invalid` address, then deletes only the Supabase Auth user.
- Read-only Gate B inspection found no foreign keys from the Ahuva application tables to `auth.users`. User-owned application records therefore are not guaranteed to cascade when the Auth user is deleted.
- Before the E2E journey is run successfully, update cleanup to explicitly remove all rows owned by the synthetic user from the relevant Ahuva tables (including Grocery, Pantry, Cooking sessions/context and Saved Recipes), then delete the test Auth user and verify zero remaining rows. No cleanup code or database change was made in this audit.

### Required sequence
1. Make the E2E workflow manual-only or add a separately approved execution gate before any further push to its watched paths.
2. Repair and test the test-user cleanup routine; verify that all synthetic application rows are removed.
3. Resolve the Preview authentication 401 without weakening authentication or deployment protection.
4. Obtain fresh founder approval for the exact synthetic DeepSeek payload and one Preview E2E run.
5. Reassess PR #17's base and mergeability; retarget only with founder approval. No merge, release, Production action, schema migration, data import or provider request was performed in this audit.


## Preview authentication 401 — root cause confirmed — 5 December 2026

- Vercel project settings show SSO Protection enabled for `all_except_custom_domains`; password protection and trusted-IP restrictions are disabled.
- The E2E script calls the `.vercel.app` branch alias with only the Supabase test-user bearer token. That token authenticates the application user but does not bypass Vercel's deployment-level SSO protection. The observed 401 at `/api/kitchen/session` is therefore consistent with the Preview being blocked before the application route is reached.
- Do not disable Vercel SSO or weaken deployment protection. The E2E workflow needs a narrowly scoped, time-limited Vercel automation bypass or an approved trusted-source/OIDC mechanism, with the credential held only in the CI secret store. The existing IP-bypass feature is not available on the current Vercel team plan and is not the recommended path.
- No bypass secret, share link, protection override or SSO setting was created or changed.


## CI checkpoint correction — 5 December 2026

- The latest completed **Ahuva Phase 1 validation** on the implementation branch is run [#47516115262](https://github.com/Babatunmise/persifix/actions/runs/47516115262), which passed on commit `fd3e30a109d8e59ae32e602f4cefe694644de207`.
- Run #47515977261 on `b531aa39396062d7d0208a5c67ce83862c38b135` also passed, but it is an earlier run and should not be described as the latest.
- The current deployed PR head `c44ced870b392176b7859dc7df9e95f7c720cbea` has no matching full Ahuva Phase 1 validation run. The targeted `deepseek-failure.mjs` unit test passed 4/4 locally.
- E2E runs #47516112038 and #47521090207 both failed before entering the test's provider-request sequence, as documented above.


## Ahuva meal decomposition and independent preparation lifecycle — founder clarification — 5 December 2026

### Product requirement (accepted direction; implementation acceptance pending)

Ahuva must understand a meal description semantically and separate genuinely independent preparations while keeping ingredients that naturally belong to one dish together.

**Founder example:** “Jollof rice and tomato chicken soup” must be interpreted as exactly two preparations:
1. **Jollof rice** — its own ingredient list, quantities, cooking method, serving/portion context and intended usage.
2. **Tomato chicken soup** — its own ingredient list, quantities, cooking method, serving/portion context and intended usage.

Do not split “tomato chicken soup” into tomato, chicken and soup. Tomato and chicken are components of the soup; jollof rice is a separate preparation. Apply the same semantic rule across global cuisines and unfamiliar dishes: preserve dish identity, do not rely on conjunctions alone, and ask a concise clarification when the preparation boundary is genuinely ambiguous.

### Independent lifecycle clarification

Each preparation must have its own intended-use state. Ahuva must clarify, independently for each preparation, whether the user is preparing it for one eating occasion or for use across multiple days (the user's short-term/long-term distinction). Never assume all preparations in one meal share a lifecycle.

- Persist lifecycle against the individual preparation, not only against the overall meal/session.
- Keep each preparation's ingredients, quantities, servings, cooking method, sodium/salt context, cooking-fat context and subsequent guidance attached to that preparation.
- If one preparation is intended for one occasion and another for multiple days, the resultant guidance must reflect those different intentions without cross-contamination.
- Ask only the next useful clarification; do not turn the experience into a long questionnaire. Preserve unanswered lifecycle values as undecided rather than guessing.
- Any storage, cooling, reheating or food-safety guidance must be evidence-based, jurisdiction-aware where relevant, and bounded by validated food-safety rules. The AI must not invent storage durations or guarantee safety.
- Lifecycle must inform relevant portioning and preparation guidance. It must not change deterministic nutrition calculations or create unsupported clinical claims.

### Required acceptance scenario

Input: “Jollof rice and tomato chicken soup”.

Expected:
- Ahuva identifies two preparations: Jollof rice; Tomato chicken soup.
- The soup remains one preparation, with tomato and chicken treated as its constituent ingredients/components unless the user explicitly says otherwise.
- The user can review and edit each preparation independently.
- Ahuva asks for intended usage separately for each preparation where not already supplied.
- The user can assign different usage states to the two preparations.
- Each preparation retains its own lifecycle and context after navigation, save and restore.
- Resultant guidance uses the correct preparation-specific lifecycle and never applies one preparation's context to the other.
- Ambiguous descriptions trigger a focused clarification rather than a confident guess.
- Ordinary meal descriptions must not fail silently behind a generic fallback; provider rejection, malformed output, timeout and contract-validation failure must remain distinguishable in sanitised diagnostics and recoverable user-facing states.

### Current incident evidence — 5 December 2026

The founder entered “Jollof rice and tomato chicken soup” and received: “Ahuva couldn't process this meal just now. Please try again.” A matching Preview runtime log at 19:21:41 UTC records POST /api/kitchen, HTTP 400 from DeepSeek, classified as provider_rejected. The current handler intentionally does not log the provider response body, so the exact rejected parameter/content reason is not established. Do not claim the root cause is known. Do not weaken provider safety checks or change model/provider parameters speculatively. Next diagnostic step is safe, sanitised capture of provider error type/code (never prompt text, secrets or personal data), followed by a controlled synthetic Preview reproduction subject to the existing approval gate.

### Execution instructions for the next chat / Hephaestus

Treat this section as a product requirement and acceptance contract, not as permission to deploy or send provider traffic. Recover the latest implementation branch, commit, PR topology, Preview deployment and CI evidence before changing code. Trace the exact /api/kitchen 400 path; add privacy-safe error diagnostics; inspect and test semantic decomposition and per-preparation lifecycle persistence; implement the smallest safe change without rebuilding the Kitchen Studio foundation. Preserve authentication, consent, clinical guard, deterministic Pot Math, privacy controls and provider safety settings. Do not call DeepSeek, change Preview/Production flags, create test identities or write Gate B/Production data without the required fresh founder approval. Do not merge, retarget, deploy, migrate or spend without approval. Update this handover, the new-chat prompt and the acceptance checklist in GitHub and Notion after material progress.

### Copy-ready continuation prompt

You are continuing Sanctos as Hephaestus under Argus executive oversight. Read the latest Sanctos Master Product & Engineering Handover, New Chat Handover Prompt and Kitchen Studio Acceptance Checklist before acting. Do not restart or redesign the project. The founder's explicit requirement is that “Jollof rice and tomato chicken soup” becomes two independent preparations (Jollof rice; Tomato chicken soup), while tomato and chicken remain components of the soup. Each preparation must have its own independently clarified one-occasion versus multi-day intended usage, and its own ingredients, quantities, servings, cooking method, context and resultant guidance. Persist each lifecycle independently; never assume all preparations share one lifecycle. Preserve uncertain states and ask focused clarifications. Storage/food-safety guidance must be evidence-based and validated. A real Preview incident for this input returned DeepSeek HTTP 400 and was classified provider_rejected; the provider's exact rejection reason is not yet known. First inspect the latest code, runtime evidence and CI; implement privacy-safe diagnostics and trace the failure without logging meal text or secrets. Do not guess at provider parameter changes or weaken safety checks. Preserve the existing Kitchen Studio foundation. No DeepSeek request, test identity, Gate B/Production write, flag change, merge, retarget, deployment, migration or spend is authorised without the applicable fresh founder approval. Update GitHub and Notion continuity documents and report only verified evidence.


## 17 December 2026 — Kitchen Studio V2 implementation checkpoint (isolated draft branch)

This checkpoint records progress on a separate V2 workspace branch. It does **not** replace the canonical Cooking foundation, satisfy founder acceptance, or authorise a merge.

### Branch and governance
- Repository: `Babatunmise/persifix`.
- Branch: `feature/ahuva-kitchen-studio-v2`.
- Draft PR #18: https://github.com/Babatunmise/persifix/pull/18
- PR base remains `ahuva/phase-1-short-term-cooking`; PR #18 remains draft and unmerged. Do not retarget, rebase, merge or change ancestry without founder approval; do not rely on transient GitHub mergeability status.
- Latest branch head at this checkpoint: `1b03a43559474153bb7c7f317ffa2f6226bc80c3`.
- Latest full CI: [run #81](https://github.com/Babatunmise/persifix/actions/runs/50053103662) passed 116 Ahuva tests, ESLint, TypeScript and Next.js production build.
- Vercel Preview is READY for earlier code commit `fc12ceaf03033cfc82b51e0d2bffa57c7fb14749`. There is not yet a Preview deployment for the latest shopping-list copy change. No manual deployment has been triggered.
- No Production deployment, merge, retarget, schema migration, paid service, subscription or provider request has occurred.

### V2 implementation now present
- Progressive meal description, preparation review, ingredient entry, targeted clarification, intended batch quantity and workspace.
- Deterministic decomposition separates clear dish pairs such as “Jollof rice and tomato chicken soup”; compound dishes such as “Rice and beans” remain together for review.
- Ingredient recognition includes local aliases; unknown names remain user-entered.
- Ingredient lists, amounts, intended batch quantities, cooking methods, clarifications and user-entered cooking steps are scoped independently per preparation.
- Preparation lifecycle is stored per preparation as `single_occasion`, `extended_use`, `undecided` or unknown. Explicit text may classify a preparation; a question appears only when the meal description signals meal prep, batch cooking, advance preparation, leftovers or multi-day use and a preparation remains unresolved. Dish type, cuisine, household size and quantity alone never imply extended use.
- Lifecycle remains editable in the workspace and is preserved in local drafts. Extended-use state does not create storage, cooling, refrigeration, reheating or food-safety claims.
- Preparation-aware shopping list is derived only from items explicitly marked “Need to buy”; copy action preserves preparation grouping and separate amounts.
- Optional batch scaler previews user-selected original/new batch sizes. It scales only numeric amounts for recognised staples, vegetables, proteins and legumes; seasonings, fats, sweeteners, liquids, unknown items, ranges and “to taste” remain for manual judgement.
- Explicit Save / Restore / Delete uses a bounded, versioned local-browser draft. It is not server persistence or cross-device sync.

### Remaining capability gaps — do not report V2 as complete
- The full Cooking assistant contract and gated `/api/kitchen/assist` route on branch `feat/ahuva-kitchen-studio-completion` have not yet been integrated into this V2 workspace.
- DeepSeek remains the selected provider under the canonical handover. The separate Cooking-assistance Preview approval gate remains closed. Do not make a provider request, change an AI flag or broaden the payload without fresh founder approval.
- The V2 branch's existing `/api/kitchen/route.ts` is a legacy endpoint containing a hard-coded sodium dictionary and a 100 mg fallback for unknown ingredients. The V2 component does not call it. **Do not connect or reuse this route** for the new experience.
- The user-facing V2 workspace currently uses deterministic meal/ingredient recognition and user-entered cooking steps. It does not yet provide model-generated meal understanding, verified recipe-specific ingredient quantities, generated cooking instructions, validated cooking times/temperatures, or food-safety guidance.
- The batch scaler only scales user-supplied quantities; it is not a recipe database or recommendation engine.
- Browser/device QA and authenticated founder testing remain outstanding. The Preview route is protected; no Vercel SSO bypass or test identity has been created.

### Next engineering sequence
1. Finish and verify the latest shopping-list copy increment on the exact current branch head.
2. Port the existing strict Cooking-assistant response contract, sensitive-context filter, sanitised DeepSeek diagnostics and consent-gated `/api/kitchen/assist` route into the V2 branch. Adapt the prompt/request to the user's intended batch amount, not eating portions or prescribed servings.
3. Build the V2 assistant surface (“Your Way” / “Ahuva's Way”, meal review, optional improvements, guided cooking and follow-up) with explicit per-request consent. Keep client and server gates closed; no provider request.
4. Add tests for the exact request schema, sensitive-context rejection, response contract and fail-closed Preview gate.
5. Build source-backed recipe quantity guidance and verified cooking instructions without inventing measurements or safety advice.
6. Obtain fresh founder approval before any synthetic DeepSeek Preview request, test identity, SSO bypass, flag change, merge, retarget, database migration, Production deployment or spend.
7. Update this handover, the acceptance checklist, the new-chat prompt and Notion after each material verified increment.

**Current status:** V2 workspace implementation is active work, not completed or accepted. Preserve the canonical branch and all approval gates.


## 17 December 2026 — V2 AI integration checkpoint

This is an update to the earlier V2 checkpoint. The AI routes and UI that were previously listed as outstanding are now implemented on the isolated V2 branch. They remain disabled pending approval.

### Current branch and verification
- Branch: `feature/ahuva-kitchen-studio-v2`; draft PR #18 remains open and unmerged; base remains `ahuva/phase-1-short-term-cooking`.
- Current head: `4975f187310ca94b19747ac280b444c5a8d0d5a8`.
- [CI run #136](https://github.com/Babatunmise/persifix/actions/runs/50056418062) passed 166 Ahuva tests, ESLint, TypeScript and Next.js production build.
- The latest known Vercel Preview record is an ERROR build for earlier commit `a3eaca8aabec7a5b963aadcdd018b772a7d5773e`. No Preview deployment exists for the current head and no manual deployment has been triggered.

### AI meal understanding and Cooking assistant now integrated
- New V2 endpoint `/api/kitchen/understand` identifies preparations and bounded ambiguities from the meal description only. It uses authentication, rate limiting, direct-identifier redaction, sensitive-context rejection, explicit per-request consent and a temporary random provider request ID.
- The V2 UI offers optional AI meal understanding with a manual setup fallback. Preparations are always reviewed and editable. Ambiguities can be answered and rechecked with fresh consent.
- New V2 endpoint `/api/kitchen/assist` uses the strict response contract, sensitive-context filter, sanitised provider diagnostics and explicit consent. The UI offers “Your Way” / “Ahuva's Way”, meal review, optional improvements, guided cooking and follow-up. Suggestions remain separate from confirmed ingredients until the user chooses Add.
- Both endpoints require Vercel Preview, `SANCTOS_EXTERNAL_AI_APPROVED=true`, and their own scoped Preview approval flag. Client feature flags default to disabled. No AI flag has been changed and **no DeepSeek/provider request has been made**.
- The user consent text discloses possible DeepSeek processing in China, temporary disk caching described in its API documentation and unclear API-specific retention/training terms. No Sanctos profile or health records are sent. Users are told not to include personal, medical, allergy or medication details.
- The assistant request carries per-preparation `batchSize`, ingredient amounts, cooking method and cooking notes. V2 rejects `servings` and `portionContext`; it does not model or prescribe eating portions.
- The response contract requires exact batch-size preservation, rejects unverified numeric ingredient amounts (including amounts transferred between different ingredients), rejects numeric cooking times/temperatures, and blocks clinical, storage and food-safety claims until source-backed rules exist.
- The legacy `/api/kitchen/route.ts` remains disconnected from V2 and must not be reused; it contains an older hard-coded sodium fallback.

### Remaining work before founder testing
1. Build a source-backed recipe-template and quantity-guidance engine. The current batch scaler only scales user-entered amounts; the assistant cannot invent recipe quantities.
2. Add verified preparation-specific cooking instructions, including sourced cooking times/temperatures and food-safety guidance.
3. Complete a latest-head Preview deployment and browser/device QA after the experience is complete; the current Vercel record is an older failed build.
4. Obtain founder acceptance. Keep AI gates closed until fresh approval for a synthetic Preview request.

No provider request, environment change, paid service, migration, merge or Production deployment has occurred. V2 remains active work, not accepted or complete.


### Vercel Preview deployment limit — 17 December 2026
- The account owner unpaused the existing Vercel project.
- A Preview deployment request for the latest V2 branch was rejected by Vercel with HTTP 402: `api-deployments-free-per-day` limit exceeded; retry after 24 hours.
- The current usable Preview remains on earlier commit `fc12ceaf03033cfc82b51e0d2bffa57c7fb14749` and does not include the latest assistant integration.
- No deployment was created by the rejected request; no billing/plan setting was changed and no Production action was attempted.
- Continue code implementation and CI validation without further deployment attempts until the 24-hour window resets or the account owner resolves the limit. Do not upgrade or incur spend without explicit approval.


### Latest branch/CI correction — 17 December 2026
- Latest V2 branch head is `f692717dcd25a22b7582dc741f8144fe3b4a667f`; commits after code commit `4975f187310ca94b19747ac280b444c5a8d0d5a8` are documentation-only.
- [CI run #140](https://github.com/Babatunmise/persifix/actions/runs/50056797972) passed all 166 Ahuva tests, ESLint, TypeScript and Next.js production build on the latest branch head.
- Vercel Preview remains on `fc12ceaf03033cfc82b51e0d2bffa57c7fb14749`; the attempted latest deployment was rejected with HTTP 402 `api-deployments-free-per-day` (24-hour retry window). No deployment or billing change occurred.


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
