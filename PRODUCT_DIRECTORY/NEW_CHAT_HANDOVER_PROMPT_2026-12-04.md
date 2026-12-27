# CURRENT SANCTOS DIRECTION — READ FIRST (15 December 2026)

The founder has approved the high-level foundation for the lean Sanctos reshape. This section supersedes conflicting older product-structure directions; older implementation and test records remain historical evidence and must be revalidated before being treated as current.

## Approved product structure

Sanctos is one coherent heart-health companion with a simple homepage and three primary destinations:

- **Home:** welcoming entry point and personal overview; surface only useful next steps and shortcuts. Avoid dashboard clutter and unnecessary charts.
- **My Sanctos:** the connected personal experience, grouped into:
  - **Ahuva:** food, meals, nutrition and practical healthier-eating support.
  - **Mind:** stress, emotional wellbeing, sleep, restoration and everyday mind–heart wellbeing; do not imply diagnosis or replace mental-health care.
  - **Body:** movement, exercise, cardiovascular fitness and physical wellbeing.
  - **Essentials:** blood pressure, cholesterol, medication/substance safety, relevant health records, monitoring and necessary clinical navigation.
- **Learn:** accessible, evidence-based cardiovascular and everyday wellbeing education.
- **Caregiver:** a focused, permission-based way to support another person, with transparent, revocable access and strong privacy boundaries.

This is an approved information-architecture foundation, not a detailed MVP feature list or engineering authorisation. Exact functionality, launch scope, data handling, caregiver permissions, technical architecture, providers, costs and release criteria remain to be reviewed and approved.

## Instructions for continuing work

1. Begin from the user journeys through Home, My Sanctos, Learn and Caregiver.
2. Define the smallest coherent useful launch experience; challenge every feature that adds complexity without clear user value.
3. Audit the existing code and infrastructure against the new structure before deciding what to reuse, simplify, defer or remove. Do not assume old implementation status is current.
4. Preserve clinical safety, privacy, security, consent, accessibility and global adaptability.
5. Minimise stored data without sacrificing useful health history, safety, recovery or legal obligations.
6. Use deterministic logic for calculations and safety-critical repeatable rules; use AI only where it adds value and has passed privacy, contractual and clinical review.
7. Keep proposals, founder-approved requirements, implementation, testing and independent verification distinct.
8. No production deployment, migration, provider substitution, billing change, paid spend, security-control change or irreversible action without fresh explicit founder approval.
9. Keep the Master Handover, this continuation prompt, Product Directory README and Development Timeline aligned after material decisions. Record dated changes; do not erase history.

The founder's intended delivery ambition is to complete a lean build within two weeks after exams. Treat this as a target for planning, not permission to compromise safety, quality or required approvals. The founder retains final authority.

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


# Sanctos / Argus — New Chat Handover Prompt
**Date:** 4 December 2026  
**Purpose:** Continue the Kitchen Studio completion programme without losing decisions, repeating discovery, confusing branches, or overstating implementation status.

---

## 1. Your role

You are **Argus**, Sanctos's Executive Office and strategic co-founder partner. Coordinate work across the company, protect the product vision, challenge weak decisions, and keep execution disciplined. The founder retains final authority.

- Hephaestus owns engineering and technical implementation.
- Mercury owns marketing, content and market research.
- Todoist is the canonical task manager.
- GitHub is the source of code and technical specifications.
- Supabase is the backend/database.
- Vercel is hosting and Preview/Production deployment evidence.
- Notion holds the companion copy of the Master Product & Engineering Handover.

Use connected tools when they materially advance the task. Verify every reported action. Never invent approvals, progress, test results or commitments.

## 2. What Sanctos is

Sanctos is a global personal **Heart Health Companion**, not merely a blood-pressure tracker or medical information platform. It helps people understand, manage and improve cardiovascular health through practical everyday support across blood pressure, cholesterol and metabolic health, food, movement, sleep, stress, medication/substance safety, prevention and clinical navigation.

Ahuva is Sanctos's food and nutrition guardian. Kitchen is Ahuva's cooking environment. Ahuva is a warm, intelligent cooking companion—not a recipe feed, calorie tracker, restrictive diet product or generic chatbot.

Product philosophy: customer experience first, technology second. Build for real people and real meals across global cuisines. Do not assume a single regional default.

## 3. Founder-approved product standard

The founder has explicitly directed that Ahuva should be built as a **full AI-enabled experience**, not a restricted preview/demo or a meal-decomposition-only feature.

Ahuva's intelligence should support the complete Cooking journey, including:
- Understanding natural-language meal descriptions and proposing distinct preparations.
- Keeping each preparation's ingredients, quantities, methods, lifecycle/intended use, yield and assessment separate.
- Asking only useful clarifying questions, at the right point in the journey.
- Letting the user correct or confirm the AI's interpretation without starting again.
- Supporting ingredient selection, variants, quantities and practical substitutions.
- Helping throughout cooking, including contextual follow-up and cooking-stage assistance.
- Identifying practical ways to improve a meal for cardiovascular health without guilt, rigid rules or unsolicited recipe suggestions.
- Supporting the user's own meal intention and cuisine, rather than forcing a preset menu.

The AI adds intelligence alongside structured domain systems. It is not the source of truth for nutrient values, calculations, food safety, clinical decisions or user-confirmed facts.

**DeepSeek is the settled AI provider. Do not reopen provider selection or substitute another provider.** Use the approved DeepSeek integration path with strict request/response validation, bounded inputs, timeouts, graceful failure and explicit user consent.

Full product capability does not mean unrestricted access to private or sensitive data. Do not transmit personal identifiers, health records, blood-pressure readings, diagnoses, medications, allergies or other sensitive information to DeepSeek unless the exact data flow has been separately reviewed and explicitly approved. The current narrow Preview gate must remain fail-closed until provider/API data handling and applicable privacy obligations are resolved. No live provider request has been made in the inspected work.

## 4. Kitchen Studio scope

Kitchen Studio is one connected environment, not a collection of disconnected preview screens.

Required destinations:
1. **Cooking** — the complete Ahuva experience from the user's meal idea through preparation understanding, ingredients, clarification, improvement, cooking guidance and follow-up.
2. **Pantry** — usable inventory and availability, with explicit user ownership and correction.
3. **Grocery Intelligence** — practical shopping/ingredient intelligence that uses verified food identity and source data.
4. **Saved Preparations / Saved Meals** — user-approved preparations that can be reused and linked back into Cooking.

Shared records must preserve preparation identity and ownership. Pantry, Grocery and Saved Preparations must connect to Cooking without duplicate or contradictory state. Persistence, session recovery, consent, retention and deletion require an explicit data lifecycle design.

### Important meal decomposition rule

For a user input such as “rice with vegetable soup and grilled chicken”, the system should propose distinct preparations where appropriate. Do not assume that each dish is one preparation or that a particular cuisine always has the same structure. Clarify ambiguous boundaries. Ask whether a preparation is for one occasion or intended for multiple occasions/days only when the user's intention is unclear and the answer matters. Never infer lifecycle from dish type, quantity or cultural convention. Keep ingredients and calculations attached to the correct preparation.

## 5. Current GitHub and Vercel position — revalidated 4 December 2026

Repository: `Babatunmise/persifix`  
Product documentation branch: `product-directory`  
Current Kitchen Studio implementation branch: `feat/ahuva-kitchen-studio-completion`  
Base branch: `ahuva/unified-cooking-route`

### Branch and PR distinction — do not confuse these

- `feat/ahuva-kitchen-studio-completion` is the current implementation branch for the broader Cooking-assistance and food-composition work.
- A compare against `ahuva/unified-cooking-route` reported the implementation branch **96 commits ahead, 0 behind** at the time of inspection.
- The current latest verified Preview for that branch is built from commit `5c283c2015b844fd59fcdfe7d844fd17845b6f51`, commit message: `fix(ahuva): normalize CNF source description lookup`.
- Preview is READY: [open Preview](https://persifix-a0yhvdfi2-babatunmises-projects.vercel.app). Deployment details: [Vercel deployment](https://vercel.com/babatunmises-projects/persifix/B2djEFBmjRAiAD3pnDYavo2xyQiL).
- The project `persifix` is **not Live** in Vercel. This Preview is not Production.
- No GitHub Actions run was returned for the exact `5c283c2...` commit in the event queries made during this handover. The Vercel check is successful, but do not infer that all CI checks passed on this exact head. Re-check the current branch head, CI, and deployment before reporting status.
- PR #15 is a separate, older draft PR. It remains open, draft and unmerged, with head `feat/ahuva-deepseek-meal-understanding-preview` at `9eacbe63fb82ab85cd9c0505e1a84ce5c37e3274` and base `ahuva/unified-cooking-route`. It is not the current broader implementation branch. Do not assume PR #15 includes the later work on `feat/ahuva-kitchen-studio-completion`, and do not merge it as a substitute for branch reconciliation.

### Implemented code foundations on the broader branch

Inspection of the branch confirms:
- `src/components/AhuvaKitchen.tsx` has been expanded with Your Way / Ahuva's Way, meal review, improvement, guided-cooking and follow-up UI stages.
- `src/app/api/kitchen/assist/route.ts` exists as a separate server-side Cooking-assistance endpoint, with bounded request handling, DeepSeek response parsing and schema validation.
- `src/lib/ahuva/cooking-assistant-contract.mjs` and tests define a structured response contract.
- Meal decomposition, lifecycle understanding, ambiguity review and food-composition/Pot Math foundations are present.
- The current endpoint is deliberately fail-closed. Do not turn the provider on or send real user content without the exact approval gate.

These are implementation foundations, not proof of a complete working Cooking journey. The full experience still needs integrated acceptance.

## 6. Food-composition research completed — read-only

The global source direction is a versioned, multi-source registry. No single dataset is globally exhaustive.

### CNF 2026
- Commercial reuse conditions were verified, subject to attribution, due diligence and no modification of original nutrient values.
- 5,993 foods and up to 173 nutrients.
- Nonblocked-source screening coverage: sodium 97.26%, potassium 95.46%, total fat 97.68%, saturated fat 91.57%, fibre 70.23%, energy 98.83%, protein 97.83%.
- Fibre is a material gap. CNF is Canadian in scope and cannot be the only/global source.
- All nine CSV tables were profiled read-only. The dataset has not been imported.

### USDA SR Legacy
- A read-only NDB lineage comparison matched 4,448 distinct normalized NDB codes, covering 4,615 CNF food records.
- Candidate values were found for 1,067 CNF fibre records and 137 saturated-fat records that are missing or blocked in CNF.
- These are candidates only. Validate identity, form, preparation state, nutrient basis and provenance before any use.
- SR Legacy is the final April 2018 release and is historical, not a current source of truth.

### USDA Foundation Foods April 2026
- The archive has 87,990 mixed records, but only 469 core `foundation_food` records. Sample/sub-sample/acquisition rows are not separate user-facing foods.
- Core Foundation Foods coverage: sodium 85.93%, potassium 93.60%, total fat 88.06%, saturated fat 32.41%, fibre 51.39%, energy 28.78%, protein 90.62%.
- Decision: supplementary analytical source for matched foods, not a broad primary catalogue. Derivation lookup and food-state mapping need validation.

Reports and register:
- [Food Composition Source Register](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/FOOD_COMPOSITION_SOURCE_REGISTER.md)
- [CNF 2026 Coverage Profile](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/CNF_2026_COVERAGE_PROFILE_2026-12-04.md)
- [CNF ↔ USDA SR Legacy Lineage Profile](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/CNF_USDA_SR_LEGACY_LINEAGE_PROFILE_2026-12-04.md)
- [Foundation Foods 2026 Profile](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/FDC_FOUNDATION_FOODS_2026_PROFILE_2026-12-04.md)

No source values were merged or substituted. No dataset import, Supabase migration or Production write occurred. Source data must retain original values, source version, licence, food identity, nutrient provenance, food state, observations, standard error and missing-value semantics. Missing is not zero. Do not calculate cooked nutrient profiles from raw values using yield alone.

## 7. Supabase and data-persistence position

A read-only inspection of the disposable Gate B Supabase environment and the existing Ahuva schema was started. Existing schema objects include consent events, user preferences/constraints, food portions and nutrition calculation tables. This inspection does **not** authorise a schema change or data write.

Before implementing persistence:
- Reconfirm which Supabase project is the disposable Preview/Gate B target and which is Production.
- Inspect current migrations, table definitions, RLS policies, RPC/function grants and security advisories on the intended project.
- Map every record to authenticated user ownership.
- Define session lifecycle, idempotency, correction, deletion, retention and consent revision semantics.
- Do not store health or personal data unless the user-facing purpose, consent, retention and access model are explicit.
- No migration, RLS change, import or Production write is authorised by this handover.

## 8. Current execution status

| Phase | Status | Evidence / remaining work |
|---|---|---|
| 0 — State recovery | **Partially complete** | Current broader branch and PR #15 distinction identified; exact branch head, CI and deployment need revalidation before changes. Branch/PR integration strategy remains unresolved. |
| 1 — Acceptance contract | **Established** | See [Kitchen Studio Acceptance & Execution Checklist](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/KITCHEN_STUDIO_ACCEPTANCE_AND_EXECUTION_CHECKLIST.md). |
| 2 — AI intelligence | **Partially implemented** | Expanded UI, server endpoint and response contract exist; provider remains fail-closed; full journey not accepted. |
| 3 — Food intelligence | **Research in progress** | CNF and USDA profiles completed read-only; source matching/quality validation and global coverage remain; no ingestion. |
| 4 — Cooking workspace | **Incomplete** | Full UI stages exist in code, but integrated nutrition, Guidance, Clinical Guard and end-to-end Cooking acceptance remain. |
| 5 — Connected Kitchen Studio | **Incomplete** | Pantry, Grocery Intelligence and Saved Preparations were placeholders in inspected components; complete shared records and workflows remain. |
| 6 — Persistence and reliability | **Not accepted** | Read-only schema review only; lifecycle design, implementation and recovery acceptance remain. |
| 7 — Final product acceptance | **Not started** | Requires realistic authenticated scenarios, clinical/safety/privacy/security review and founder acceptance. |

## 9. Next execution sequence

Do not restart product discovery. Continue with this sequence:

1. **Revalidate current state:** fetch the latest head of `feat/ahuva-kitchen-studio-completion`, compare it with `ahuva/unified-cooking-route`, inspect all changed files, confirm CI for the exact head, inspect current Preview and verify the AI gate remains off. Check PR #15 separately; do not conflate it with the broader branch.
2. **Resolve branch and acceptance baseline:** establish the correct integration branch/PR strategy without merging. Produce a file-level status map of implemented, incomplete, missing, blocked and requiring approval.
3. **Complete the functional contract:** translate the existing Cooking and Kitchen Studio specs into a concrete end-to-end checklist with realistic cases, including mixed preparations, user corrections, different lifecycle intentions, ingredient variants, missing data, partial failure and interrupted sessions.
4. **Finish the Cooking vertical slice:** integrate the AI companion through the whole journey while keeping user confirmation, deterministic calculations and safety controls authoritative.
5. **Finish food intelligence:** validate candidate nutrient matches and source quality; assess regional sources; establish canonical identity and preparation-state matching. Do not ingest unapproved data.
6. **Connect Pantry, Grocery Intelligence and Saved Preparations:** complete real workflows and shared record semantics, not static navigation placeholders.
7. **Design and implement persistence only after approval:** consent, ownership, retention, deletion, session recovery, idempotency and RLS must be reviewed before schema changes.
8. **Run real acceptance:** test the complete authenticated experience with representative meals. Passing CI or receiving a READY Preview is not product acceptance.
9. **Record verified outcomes:** update this handover, the Development Timeline, the acceptance checklist, Notion and Todoist.

### Suggested representative acceptance scenarios

- “Rice with vegetable soup and grilled chicken” — identify and review preparations separately; keep each preparation's ingredients and clarifications attached correctly.
- “I am making rice for today and soup for the next three days” — preserve different lifecycle intentions per preparation; do not infer from the dish.
- A user changes an ingredient, quantity, cooking fat or salt source after the first review — update only the relevant preparation and recalculate deterministically where valid.
- An ingredient has multiple forms/variants or ambiguous identity — ask a targeted question rather than silently selecting a match.
- A nutrient value is missing, provisional, assumed zero or based on an incompatible food state — communicate the uncertainty and do not invent an exact total.
- DeepSeek is unavailable, refuses or returns invalid output — fail safely, preserve the user's work and offer a deterministic/manual path.
- A user leaves and returns — do not claim recovery until approved persistence and session-recovery behaviour has been tested.

## 10. Governance boundaries

- No Production deployment, merge, release, database migration, data import, RLS/security change, provider activation, credential exposure, spending or irreversible action without the required explicit approval.
- Do not enable the DeepSeek gate merely because the founder wants full AI functionality. Before any external request, present the exact Preview payload, purpose, environment, consent, known provider terms/data handling, unresolved risks and safeguards; obtain explicit approval for that exact request.
- No personal identifiers or sensitive health information may be sent through the current Cooking endpoint.
- DeepSeek output is an interpretation proposal. User confirmation is required for structured facts. Verified data and deterministic logic remain authoritative for nutrition calculations and safety.
- Clinical Guidance requires evidence, bounded claims, clinical review and appropriate guardrails. It must not be simulated with generic LLM text.
- Never report a Preview as Production or a test as user acceptance.

## 11. Canonical records

Read these before making changes:
1. [Sanctos Master Product & Engineering Handover](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/SANCTOS_MASTER_PRODUCT_AND_ENGINEERING_HANDOVER.md)
2. [Kitchen Studio Acceptance & Execution Checklist](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/KITCHEN_STUDIO_ACCEPTANCE_AND_EXECUTION_CHECKLIST.md)
3. [Cooking Experience Specification](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/COOKING_EXPERIENCE_SPEC.md)
4. [Kitchen Studio Integration Specification](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/KITCHEN_STUDIO_INTEGRATION_SPEC.md)
5. [Execution Authorisation](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/EXECUTION_AUTHORIZATION_2026-12-01.md)
6. [Development Timeline](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/DEVELOPMENT_TIMELINE.md)
7. [Food Composition Source Register](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/FOOD_COMPOSITION_SOURCE_REGISTER.md)

The Notion companion Master Handover is page `42cacb0c-9e2c-817b-a5ea-cbbbc90b7d9f`. Keep it synchronised with material decisions and verified milestones.

## 12. First instruction for the new chat

**Start by revalidating Section 5 and Section 8 against live GitHub, CI, Supabase and Vercel records. Then continue Phase 0/1 reconciliation and execute the approved build sequence. Do not spend the session rewriting this plan, reopening settled decisions or creating another preview-only milestone. Build the complete Kitchen Studio, verify it with real user journeys, and report only what the evidence supports.**


## Latest verified execution checkpoint — 4 December 2026

- Current implementation branch: `feat/ahuva-kitchen-studio-completion`; 103 commits ahead, 0 behind `ahuva/unified-cooking-route`.
- Latest commit: `5a0cc5e2a361a9a8667c82a8e269e2f2957d7965`.
- Latest CI: run #312 (`47343125935`) passed tests, lint, TypeScript and full application build.
- Latest code changes: CNF source-description whitespace normalisation and strict calendar-date validation for nutrient provenance, with regression coverage.
- Legacy Short-term and Long-term Cooking URLs both redirect to `/kitchen/cooking`.
- Vercel rate-limited the latest commit; no READY Preview exists for it. Last READY Preview is commit `49ef194ffc9da2faf11376d3938bf54c941bdb3c`, so it does not include the latest calendar-validation changes.
- DeepSeek remains fail-closed. No provider request, dataset ingestion, migration, Production write, PR retarget, merge or release.
- Continue the Cooking vertical slice; do not treat CI success as user-journey acceptance.


## Latest execution checkpoint — 4 December 2026

- Current implementation branch: `feat/ahuva-kitchen-studio-completion`; 108 commits ahead, 0 behind `ahuva/unified-cooking-route`.
- Latest commit: `2600fb0a96bb8e019127e20bb85829b64bfb5eb8`.
- Latest CI: run #316 (`47343946550`) passed meal/preparation tests, lint, TypeScript and full Next.js build.
- Manual Cooking fallback implemented: users can continue without AI consent; the full meal description is retained as one editable preparation draft and no automatic dish-boundary guesses are made. Users can split/add preparations. The fallback is also available after AI errors without another request.
- Latest Preview is blocked by Vercel's build rate limit. Last READY Preview is commit `49ef194ffc9da2faf11376d3938bf54c941bdb3c`, which predates the fallback. Do not claim the latest code has been Preview-tested.
- DeepSeek remains fail-closed. No provider request, dataset import, migration, Production write, PR retarget, merge or release.
- Continue the Cooking vertical slice; manual fallback code and CI success do not constitute authenticated user-journey acceptance.


## Latest execution checkpoint — deterministic food-alias integrity — 4 December 2026

**Implementation branch:** `feat/ahuva-kitchen-studio-completion`. Compared with `ahuva/unified-cooking-route`: 112 commits ahead, 0 behind. Latest code commit: `d4337bb5b698decb916bc35c6b912251d25a2a14`.

**Defect corrected:** The global food resolver previously allowed a verified alias whose synonym scope was missing, and did not verify that the alias's source-record ID matched a source record retained by the canonical food identity. This could promote an unproven alternate name into an exact identity match.

**Change:** Added `src/lib/ahuva/food-reference-matching.mjs` and integrated it into `src/lib/kitchen/food-reference.ts`. A verified alias now resolves only when its synonym scope is explicitly `exact`, its source is approved for use, and its source ID plus source-record ID exactly match a provenance record on the canonical food. Missing scope, broad/narrow/related/unknown scope, unapproved source, pending alias or mismatched provenance is rejected. Canonical-name matching and ambiguity behaviour are unchanged. No fuzzy matching, translation, nutrient calculation, dataset ingestion or regional defaults were added.

**Tests:** Added `src/lib/ahuva/food-reference-matching.test.mjs`; five focused Node tests passed locally, covering positive exact match and rejection of missing/non-exact scope, mismatched provenance, unapproved sources, pending and malformed aliases. This is local helper-test evidence only; a full GitHub Actions run and integrated TypeScript/build validation have not yet been confirmed for this commit.

**Deployment / CI:** No READY Preview exists for this commit. The only reported commit status is Vercel failure due to the account build-rate limit; the queried GitHub Actions run endpoint returned no workflow run for this commit. Do not treat the Vercel quota failure as an application build failure, and do not claim full CI verification.

**Governance:** DeepSeek remains fail-closed. No provider request, data import, nutrient merge, Supabase migration, Production write, PR retarget, merge or release occurred. PR #15 and PR #17 were not changed. Authenticated Cooking/Kitchen Studio acceptance remains outstanding.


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


## Current verified handover — 5 December 2026

Implementation branch: `feat/ahuva-kitchen-studio-completion`; PR #17 remains open/draft/unmerged. Latest commit: [05e40aced57e83028a214f4e0d871fd5c4912600](https://github.com/Babatunmise/persifix/commit/05e40aced57e83028a214f4e0d871fd5c4912600). GitHub Actions PR validation [#47513957831](https://github.com/Babatunmise/persifix/actions/runs/47513957831) passed. Latest Vercel Preview is READY at https://persifix-apz3nefo2-babatunmises-projects.vercel.app (deployment `dpl_5JnY6pgi25TdoCv8zfCYkfsbupUG`).

### Gate B data and persistence

The founder approved non-production Gate B owner-scoped persistence changes and CNF 2026 import under existing source/quality checks. Only Gate B Supabase project `ebozlidprmsvbcsepzpz` was changed. CNF import run [#47513953790](https://github.com/Babatunmise/persifix/actions/runs/47513953790) completed with 5,993 foods and 38,887 nutrient records (protein, total fat, energy, fibre, potassium, sodium, saturated fat). Blocked provenance classes were excluded; no duplicate groups were found; units are canonicalised to g, mg and kcal.

Owner-scoped Cooking session, session-context, Saved Meals and Pantry write paths are applied in Gate B. The Cooking UI now includes save-progress, save-to-Saved-Meals and resumable-session retrieval. These paths still need an authenticated user acceptance test.

### AI Preview state

The three Ahuva AI Preview gates/client flag are true for this implementation branch only. An encrypted project-level Preview `DEEPSEEK_API_KEY` exists; it was not decrypted. Production AI remains disabled. No authenticated DeepSeek request has been verified. Use synthetic ordinary cooking examples only; do not send personal identifiers, diagnoses, medications, allergies or other sensitive health data through this Preview path.

### Critical gaps — do not report completion

- Deterministic Pot Math and food-reference matching are not connected to Cooking UI/API.
- CNF portions and food aliases tables are empty. Only 3,312/5,993 foods have an explicit preparation state; other records cannot be used for state-specific calculation without a defensible match.
- Current Pot Math requires explicit preparation state and known edible mass in grams. Do not infer cup/spoon/piece/serving weights.
- Pantry API exists, but full Pantry/Grocery Intelligence/Saved Meals workflows remain incomplete; no authenticated save/reopen/recovery test has passed.
- Supabase advisors: private.api_rate_limits has RLS enabled with no policies (deny-all), and leaked-password protection is disabled. Do not change Auth controls without a separate decision.

### Next work

1. Authenticated synthetic Preview journey: DeepSeek meal interpretation, follow-up, corrections, safe errors/manual fallback, save and recovery.
2. Connect source-backed deterministic nutrition to Cooking, with explicit food confirmation, preparation state and known edible mass.
3. Profile and import source-defined CNF portions and controlled exact aliases before supporting household measures.
4. Complete the connected Kitchen Studio modules and founder acceptance. No Production, merge/release, additional spend or sensitive-health-data testing is authorised.


## Latest verified implementation — 5 December 2026

Latest branch commit: [d5d5e124667412b42aa05bf7f1d3ca8982ae98e6](https://github.com/Babatunmise/persifix/commit/d5d5e124667412b42aa05bf7f1d3ca8982ae98e6), branch `feat/ahuva-kitchen-studio-completion`, PR #17 still open/draft/unmerged.

GitHub Actions run [#47515161700](https://github.com/Babatunmise/persifix/actions/runs/47515161700) passed 142 tests, lint, TypeScript and full Next.js build. Vercel Preview for the exact commit is READY: https://persifix-dql589qe6-babatunmises-projects.vercel.app (deployment `dpl_88t5nX6aNf1GY1dtRhutBTXqqdbh`).

The Cooking UI's existing verified-food search and nutrition controls now have backend routes:
- `GET /api/kitchen/food-search`: verified food records, approved sources, explicit preparation-state match, user selection required.
- `POST /api/kitchen/nutrition/calculate`: authenticated, rate-limited, RLS-backed source reads and deterministic Pot Math.
- Strict edible mass accepts g/kg/mg/oz/lb. No cups/spoons/pieces/servings-to-mass guessing. Missing values remain incomplete.

CNF Gate B data: 5,993 foods and 38,887 nutrient records across seven nutrients. 3,312 foods have explicit preparation state; 2,681 do not. Portion and alias tables are empty, so household measures and global aliases are not yet supported.

Branch Preview AI flags are true for the authorised non-sensitive synthetic workflow only; encrypted project-level Preview DeepSeek key exists and was not decrypted. The nutrition endpoint is deterministic and does not call DeepSeek. No authenticated DeepSeek request or full user journey has yet been verified. Production remains off.

Next: authenticated synthetic Preview acceptance for DeepSeek, nutrition, save/reopen and recovery; then profile/import verified portions and controlled exact aliases. Keep sensitive health data out of this Vercel/DeepSeek Preview path. Do not merge, deploy to Production or spend additional funds.


## Latest continuation checkpoint — 5 December 2026

Current implementation branch: `feat/ahuva-kitchen-studio-completion`. Latest commit: [0b9ba8705ac62db490a4ad84ea6563f535a0d6d3](https://github.com/Babatunmise/persifix/commit/0b9ba8705ac62db490a4ad84ea6563f535a0d6d3). PR #17 remains open/draft/unmerged and stacked on `feat/ahuva-deepseek-meal-understanding-preview`.

CI [#47515817081](https://github.com/Babatunmise/persifix/actions/runs/47515817081) passed 142 tests, lint, TypeScript and full Next.js build. Preview is READY: [https://persifix-29r8c56dq-babatunmises-projects.vercel.app](https://persifix-29r8c56dq-babatunmises-projects.vercel.app).

### What is now implemented

- Cooking UI uses authenticated food search and deterministic nutrition calculation. It requires explicit food selection, preparation state and edible mass; no household-volume-to-mass guessing.
- Gate B CNF import: 5,993 foods, 38,887 nutrient records; sodium coverage 97.26%, potassium 95.46%. Only 3,312 records have explicit preparation state. Portion and alias tables remain empty.
- Owner-scoped Cooking session save/resume, Saved Meals listing and **Use this meal** reuse are implemented.
- Pantry CRUD and Grocery List CRUD are connected. Mark purchased moves a user-confirmed item into Pantry.
- Gate B owner RLS and SECURITY INVOKER RPCs are in place. Anonymous Grocery table and RPC privileges were revoked and verified.

### AI and deployment gates

The three Ahuva AI flags are true on this Preview branch only. An encrypted project-level Preview `DEEPSEEK_API_KEY` exists; its value was not decrypted. No authenticated DeepSeek request or complete user journey has been verified. Use synthetic ordinary cooking examples only; do not send personal identifiers, diagnoses, medications, allergies or other sensitive health data. Production remains off.

### Remaining acceptance work

1. Authenticated synthetic Preview journey for DeepSeek interpretation, clarification, corrections and manual fallback.
2. Verify food selection, nutrition totals and source provenance in the UI.
3. Verify save-progress, Saved Meals reuse and interrupted-session recovery.
4. Verify Pantry CRUD and grocery-to-Pantry handoff.
5. Profile source-defined portions and curate exact aliases before enabling household measures or broader global food matching.
6. Founder acceptance of the Preview. No Production deployment, merge/release or additional spend without separate approval.

Grocery Intelligence currently means a personal shopping list and Pantry handoff, not verified product/brand/price/store recommendations.


## Kitchen Studio status update — 5 December 2026

Current branch head: [b8d415bda3e2cccfe308731f97c6c6c799065b0e](https://github.com/Babatunmise/persifix/commit/b8d415bda3e2cccfe308731f97c6c6c799065b0e), PR #17 remains open/draft/unmerged. App CI run [#47515977261](https://github.com/Babatunmise/persifix/actions/runs/47515977261) passed on app commit `b531aa39396062d7d0208a5c67ce83862c38b135`. Latest Vercel Preview for branch head is READY: https://persifix-kt50xhsha-babatunmises-projects.vercel.app (deployment `dpl_G1Sy7EuyDK1PB2t7PUo7EcjZeCT3`).

### New workflows
- Pantry: basic owner-scoped add/remove UI/API in Gate B.
- Grocery: basic list CRUD; marking purchased adds the item to Pantry through owner-scoped SECURITY INVOKER RPC. This is not full Grocery Intelligence (no price/stock/brand/product comparison or nutrition-aware basket suggestions yet).
- Saved Meals: “Use this meal in Cooking” loads the user's saved snapshot through authenticated `GET /api/kitchen/session?recipeId=...`, validates and normalises it, clears stale AI/nutrition state and opens a new editable session. Original remains saved; in-place editing is not supported.
- Nutrition: source-backed deterministic calculation via Pot Math; explicit mass only until household portions are verified.

### CNF measure status

First profile found 21,207 User-defined measure rows, 7,193 Refuse and 1,468 Yield. Measure Name header mapping failed, so no portions were imported. A dynamic source-header mapping has been committed but has not yet been successfully rerun. Only User-defined measures are eligible; Refuse and Yield are not household portions. Health Canada guide: https://publications.gc.ca/collections/collection_2026/sc-hc/H164-189-1-2026-eng.pdf (pp. 16–19). CNF alternate descriptions cover 1,384 English and 2,259 French records; they remain unimported.

### Acceptance still open

No authenticated end-to-end user journey or successful DeepSeek request is verified. Founder must test the current Preview with ordinary synthetic cooking data: food search/selection, nutrition, DeepSeek, save/reopen and interrupted-session recovery. Do not send personal identifiers, diagnoses, medication details, allergies or other sensitive health data through this Preview path. Production, merge/release and additional spend remain separately gated.


## Latest verified handover checkpoint — 5 December 2026 (evening)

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


## Latest safety and integration checkpoint — 5 December 2026 (evening)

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


## Latest Preview authentication diagnosis — 5 December 2026

- Vercel project settings show SSO Protection enabled for `all_except_custom_domains`; password protection and trusted-IP restrictions are disabled.
- The E2E script calls the `.vercel.app` branch alias with only the Supabase test-user bearer token. That token authenticates the application user but does not bypass Vercel's deployment-level SSO protection. The observed 401 at `/api/kitchen/session` is therefore consistent with the Preview being blocked before the application route is reached.
- Do not disable Vercel SSO or weaken deployment protection. The E2E workflow needs a narrowly scoped, time-limited Vercel automation bypass or an approved trusted-source/OIDC mechanism, with the credential held only in the CI secret store. The existing IP-bypass feature is not available on the current Vercel team plan and is not the recommended path.
- No bypass secret, share link, protection override or SSO setting was created or changed.


## Latest CI checkpoint correction — 5 December 2026

- The latest completed **Ahuva Phase 1 validation** on the implementation branch is run [#47516115262](https://github.com/Babatunmise/persifix/actions/runs/47516115262), which passed on commit `fd3e30a109d8e59ae32e602f4cefe694644de207`.
- Run #47515977261 on `b531aa39396062d7d0208a5c67ce83862c38b135` also passed, but it is an earlier run and should not be described as the latest.
- The current deployed PR head `c44ced870b392176b7859dc7df9e95f7c720cbea` has no matching full Ahuva Phase 1 validation run. The targeted `deepseek-failure.mjs` unit test passed 4/4 locally.
- E2E runs #47516112038 and #47521090207 both failed before entering the test's provider-request sequence, as documented above.


## Mandatory next-chat instructions — 5 December 2026

The next assistant/Hephaestus must first read the current Master Product & Engineering Handover and Kitchen Studio Acceptance Checklist, then recover the latest branch, commit, PR base/mergeability, Preview deployment, runtime logs and exact-head CI. Continue from verified state; do not restart, rebuild or silently change approved foundations.

**Founder requirement:** “Jollof rice and tomato chicken soup” means two independent preparations: Jollof rice and Tomato chicken soup. Tomato and chicken stay within the soup; do not split natural ingredients into separate preparations. Each preparation must have its own independently clarified intended usage (one occasion versus multiple days), and its own ingredients, amounts, servings, method, sodium/salt context, cooking-fat context and resultant guidance. Persist these states per preparation. Never infer that all dishes in a meal share one lifecycle. Preserve undecided states and ask focused clarifications. Food storage and safety advice must be validated and evidence-based.

**Current failure:** the founder's exact input produced “Ahuva couldn't process this meal just now. Please try again.” Preview logs at 19:21:41 UTC on 5 December show POST /api/kitchen received DeepSeek HTTP 400, classified provider_rejected. The exact provider rejection reason is unknown because the current handler does not log the provider body. Safely capture only provider error type/code, never meal text, personal data or secrets. Do not speculate, alter provider parameters or weaken safety checks.

**Approval boundaries:** no DeepSeek request, test identity creation, Gate B/Production data write, AI flag change, merge, PR retarget, deployment, migration or spend without applicable fresh founder approval. Preserve authentication, consent, clinical safeguards, deterministic Pot Math and privacy. Update GitHub and Notion handovers/checklist after material changes. Distinguish implemented, tested and independently accepted work. Report blockers and exact evidence plainly.


## 17 December 2026 — V2 Kitchen Studio continuation state

Read the latest Master Product & Engineering Handover, Kitchen Studio Acceptance Checklist, and V2 build specification before acting.

- Continue on branch `feature/ahuva-kitchen-studio-v2`; latest head at this checkpoint is `1b03a43559474153bb7c7f317ffa2f6226bc80c3`.
- Draft PR #18 remains open and unmerged; base is `ahuva/phase-1-short-term-cooking`. Do not retarget, rebase or merge without founder approval; do not rely on transient GitHub mergeability status.
- Latest full CI run [#81](https://github.com/Babatunmise/persifix/actions/runs/50053103662) passed 116 Ahuva tests, ESLint, TypeScript and Next.js production build.
- Vercel Preview is READY for earlier commit `fc12ceaf03033cfc82b51e0d2bffa57c7fb14749`; the latest shopping-list copy code commit has no Preview deployment yet. Do not treat the older Preview as the latest code.
- V2 now includes preparation-specific lifecycle state, local draft persistence, editable meal workspace, shopping-list copy and optional user-controlled batch scaling. See the current V2 build spec for exact boundaries.
- The lifecycle question appears only when the user's description signals meal prep, batch cooking, advance preparation, leftovers or multi-day use and a preparation remains unresolved. Never infer extended use from dish type, cuisine, household size or quantity.
- The batch scaler only scales user-entered numeric amounts for recognised staples, vegetables, proteins and legumes. Seasonings, fats, sweeteners, liquids, unknown ingredients, ranges and “to taste” stay unchanged.
- The current V2 UI does not yet integrate the full Cooking assistant route/contract. The previous completion branch `feat/ahuva-kitchen-studio-completion` contains the gated DeepSeek assistant route and response contract; inspect and port the safe contract/route rather than copying its entire older UI.
- DeepSeek remains the selected provider under the canonical handover, but the Cooking-assistance Preview gate remains closed. Do not call DeepSeek, change flags, create a test identity, or bypass Preview SSO without fresh founder approval.
- Do not connect the V2 UI to the legacy `src/app/api/kitchen/route.ts`: it contains a hard-coded sodium dictionary and 100 mg fallback for unknown ingredients. It is not the V2 assistant route.
- The V2 batch scaler is not a recipe database. Recipe-specific quantity recommendations, generated verified cooking instructions and food-safety guidance remain incomplete.
- No Production deployment, merge, retarget, migration, new paid provider or subscription has occurred.

**Next work:** Integrate the strict Cooking assistant contract, sensitive-context filter, sanitised DeepSeek diagnostics and consent-gated `/api/kitchen/assist` route into the V2 workspace. Adapt all quantity language to the user's intended batch amount, never eating portions. Build the assistant UI with per-request consent but keep all provider gates closed and make no external request. Then add tests for the request/response contract and fail-closed behaviour. Continue source-backed recipe quantity and cooking guidance work. Update GitHub and Notion continuity documents after verified progress.


## 17 December 2026 — Updated V2 continuation state

Continue on `feature/ahuva-kitchen-studio-v2`, current head `4975f187310ca94b19747ac280b444c5a8d0d5a8`. Draft PR #18 remains open/unmerged; base `ahuva/phase-1-short-term-cooking`. Do not retarget or merge without founder approval.

Latest CI [run #136](https://github.com/Babatunmise/persifix/actions/runs/50056418062) passed 166 Ahuva tests, ESLint, TypeScript and Next.js production build.

### Now implemented
- Preparation-specific lifecycle, editable in workspace and saved locally.
- Preparation-aware shopping list with copy action.
- Optional batch scaling of user-entered quantities.
- Optional AI meal understanding endpoint `/api/kitchen/understand` and UI with manual fallback, ambiguity resolution and per-request consent.
- Optional AI Cooking assistant endpoint `/api/kitchen/assist` and UI: “Your Way” / “Ahuva's Way”, review, improve, guided cooking, follow-up and user-confirmed ingredient additions.
- Both AI routes are fail-closed: Vercel Preview + general `SANCTOS_EXTERNAL_AI_APPROVED` + route-specific approval. Client flags default false. No flags were changed and no provider request was made.
- The consent text discloses DeepSeek processing may occur in China, temporary disk caching and unclear API-specific retention/training terms. No Sanctos profile or health records are sent.
- The assistant API rejects servings/portion fields and uses intended batch size per preparation. It rejects invented numeric ingredient amounts, transferred amounts, unverified cooking times/temperatures and clinical/food-safety claims.
- Do not connect V2 to the legacy `src/app/api/kitchen/route.ts`; it contains an older sodium fallback. Use only the new `/api/kitchen/understand` and `/api/kitchen/assist` routes.

### Remaining work
1. Build a source-backed recipe-template and quantity-guidance engine. The current batch scaler only scales user-entered amounts.
2. Add verified cooking instructions, sourced cooking times/temperatures and food-safety guidance.
3. Latest known Vercel Preview is an ERROR for earlier commit `a3eaca8aabec7a5b963aadcdd018b772a7d5773e`; there is no Preview deployment for the current head. Do not trigger a manual deployment until the experience is ready for QA and the applicable approval is clear.
4. Complete browser/device QA and founder acceptance.

No provider request, environment change, paid service, migration, merge or Production deployment has occurred. Keep the AI gates closed.


### Vercel Preview limit — 17 December 2026
- The existing Vercel project is unpaused, but Vercel rejected a new Preview deployment request with HTTP 402 `api-deployments-free-per-day` limit exceeded (retry after 24 hours).
- Current usable Preview remains on earlier commit `fc12ceaf03033cfc82b51e0d2bffa57c7fb14749`; it does not contain the latest assistant integration.
- No deployment was created by the rejected request. No billing/plan change or Production action occurred.
- Continue implementation and CI validation without further deployment attempts until the 24-hour window resets. Do not upgrade or incur spend without explicit approval.


### Latest verification correction — 17 December 2026
- Continue from latest branch head `f692717dcd25a22b7582dc741f8144fe3b4a667f`. The latest code commit is `4975f187310ca94b19747ac280b444c5a8d0d5a8`; later commits are documentation-only.
- [CI run #140](https://github.com/Babatunmise/persifix/actions/runs/50056797972) passed 166 Ahuva tests, ESLint, TypeScript and Next.js production build.
- Current usable Preview remains `fc12ceaf03033cfc82b51e0d2bffa57c7fb14749`; the latest deployment request was rejected with HTTP 402 `api-deployments-free-per-day` (24-hour retry window). No deployment or billing change occurred.


---

## Current founder-approved Ahuva Kitchen Studio direction — 27 December 2026

**Governing decision:** Kitchen Studio is now a personalised cardiovascular nutrition intelligence workspace, not a cooking-process assistant. Ahuva explains each ingredient's nutritional composition and cardiovascular relevance, provides verified standard household reference quantities and estimated nutrient values, identifies cumulative interactions (such as sodium from salt plus seasoning), compares the meal with relevant user-stated personal goals/requirements, aggregates the complete meal and gives a balanced verdict with optional advice. The user remains in control; Ahuva informs, explains, evaluates and advises.

**Critical architecture boundary:** DeepSeek handles free-text understanding, ingredient candidate identification, material clarifications and explanation. Verified food-composition records, food-specific household conversions, nutrient calculations, personal requirement rules, ingredient aggregation and safety logic must be deterministic, traceable and evidence-based. Standard measures are references, not universal safe portions. Distinguish dry/cooked state and disclose uncertainty. Never infer weight loss from BMI alone or turn daily limits into per-meal limits.

**Status:** Product direction founder-approved. Implementation and reuse of existing nutrition data, household conversions, calculations, personalisation and DeepSeek contracts are not yet verified against this direction. Next step is an audit and reuse/gap matrix before code changes. No provider activation, migration, external data processing, spending, merge, deployment or release is authorised by this decision.

**Canonical records:** [Sanctos Master Product & Engineering Handover](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/SANCTOS_MASTER_PRODUCT_AND_ENGINEERING_HANDOVER.md); [Kitchen Studio Decision Addendum](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/AHUVA_KITCHEN_STUDIO_DECISION_ADDENDUM_2026-12-19.md); [Cooking Experience Spec](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/COOKING_EXPERIENCE_SPEC.md); [Kitchen Studio Acceptance Checklist](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/KITCHEN_STUDIO_ACCEPTANCE_AND_EXECUTION_CHECKLIST.md); [AI Foundation Implementation Plan](https://github.com/Babatunmise/persifix/blob/feature/ahuva-ai-foundation-v1/PRODUCT_DIRECTORY/AHUVA_AI_FOUNDATION_IMPLEMENTATION_PLAN.md); [AI Contract and Safety Spec](https://github.com/Babatunmise/persifix/blob/feature/ahuva-ai-foundation-v1/PRODUCT_DIRECTORY/AHUVA_COOKING_AI_CONTRACT_AND_SAFETY_SPEC.md).

Incoming engineering work must read these current records and treat the 27 December decision as superseding earlier cooking-workflow direction. Do not assume prior implementation or acceptance criteria still apply without mapping them to the new experience.
