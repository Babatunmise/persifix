# Sanctos Development Timeline & Continuity Log

**Purpose:** Durable chronological handover for future Executive Office sessions and authorised teams. This log records what happened, what was decided, what is authorised, what is implemented, what has been tested, what remains unverified, and the exact next step.

**Repository:** `Babatunmise/persifix`  
**Directory branch:** `product-directory`  
**Last updated:** 15 December 2026  
**Authority:** The Product Directory is the product source of truth. This timeline is a continuity record; the current detailed specification and latest explicit execution authorisation govern where they are more specific or later than this log.

## How to maintain this log

Add a dated entry whenever a material product or engineering event occurs. Do not silently rewrite history. If a decision changes, add a new entry that identifies the superseded decision and links the governing document. Record:
- the event and date;
- the decision or requirement and its rationale;
- its status (proposed, discussed, agreed, authorised, implemented, tested, verified, blocked, or parked);
- the evidence (document path, branch, commit, PR, CI run, deployment, test result);
- constraints, dependencies, and approval gates;
- the precise next action and who/what must perform it.

Never describe a proposal as approved, a commit as accepted, a successful build as user-journey verification, or a Preview deployment as Production. Record unknowns explicitly. Keep this file on `product-directory`; do not commit product governance records to an engineering branch as a substitute for updating the directory.

---

## Chronological record

### 30 November 2026 — Product Directory established

**Event:** The founder designated the GitHub Product Directory as the official durable record for Sanctos product decisions and requirements.

**Status:** Agreed operating convention.

**Record and implications:**
- Directory location: `PRODUCT_DIRECTORY/` in `Babatunmise/persifix`.
- Dedicated branch: `product-directory`; product governance updates are made there, not on `main` or an engineering implementation branch.
- The directory is the product source of truth. Conversation history is supporting context, not a substitute for recorded decisions.
- Preserve distinctions between proposed, discussed, agreed, authorised, implemented, tested, and verified.
- Future sessions must consult the directory before continuing product work and record material decisions there.

**Evidence:** `PRODUCT_DIRECTORY/README.md` operating instructions and the dedicated `product-directory` branch.

### 1 December 2026 — Ahuva requirements consolidated and expanded

**Event:** The Product Directory was updated with additional Ahuva/Kitchen Studio requirements, including meal understanding and structure, and intelligent ingredient assessment and low-friction clarification.

**Status:** Founder-approved product direction recorded; detailed implementation authority remained separate.

**Key principles recorded:**
- Ahuva is a Heart Health Guardian working through the cooking experience; heart health is the purpose and cooking is the environment.
- Understand the user's intended meal; preserve cuisine, flavour, preference, and user control.
- Ask only questions whose answers could materially change cardiovascular assessment, safety, or practical guidance.
- Reuse information already provided; allow unknowns; do not create a long nutrition questionnaire.
- Ingredient roles are assessed internally; users should not be asked to perform nutritional classification.
- Suggestions remain unconfirmed until selected or entered by the user.

**Evidence:** Sections 7.11 and 7.12 of `PRODUCT_DIRECTORY/README.md` on `product-directory`.

### 1 December 2026 — Cooking specification and execution authority formalised

**Event:** The detailed Cooking Experience specification and a dated execution-authorization record were established.

**Status:** Requirements agreed; implementation authority limited to the exact scope of the written authorisation.

**Important governance rule:** Product agreement does not automatically authorise code changes, database changes, external AI activation, merges, production changes, or deployment. The specific execution authorisation must be checked independently.

**Evidence:**
- `PRODUCT_DIRECTORY/COOKING_EXPERIENCE_SPEC.md`
- `PRODUCT_DIRECTORY/EXECUTION_AUTHORIZATION_2026-12-01.md`

### 2 December 2026 — Unified Cooking supersedes the earlier two-route model

**Event:** The founder-approved update in the execution authorisation superseded the earlier Short-term Cooking / Long-term Cooking split.

**Status:** Product direction and scoped implementation authorised on the isolated Ahuva branch; later acceptance and any further approval gates remain outstanding.

**Current unified model:**
- One user-facing Cooking entry and one continuous Cooking session; no Short-term / Long-term mode chooser.
- Intended use is classified internally and independently for each preparation: immediate use (one eating occasion) or extended use (kept for multiple occasions/days).
- A single meal may contain preparations with different intended-use lifecycles.
- Each preparation retains its own identity, ingredients, ingredient uses, quantities, method, lifecycle intention, batch/yield, assessment, and relationship to the overall meal.
- Do not infer extended use from dish type, cuisine, customary practice, or quantity.
- Ask lifecycle questions only when the answer is not already clear and materially affects the next step.
- The user must be able to correct the decomposition without re-entering the meal.
- AI interpretation, when later authorised, is a proposal—not user-confirmed fact. Structured safeguards must preserve preparation identity, associations, uncertainty, and user-confirmed choices.

**Supersession note:** Earlier directory wording describing two distinct Short-term and Long-term entry journeys is historical and no longer governs the current unified Cooking direction. The current detailed specification and the 2 December update to the execution authorisation take precedence. The older text should be reconciled in the main register when convenient; do not revive the two-route chooser.

**Evidence:** Latest reviewed `PRODUCT_DIRECTORY/COOKING_EXPERIENCE_SPEC.md` and `PRODUCT_DIRECTORY/EXECUTION_AUTHORIZATION_2026-12-01.md`, including the 2 December superseding direction.

### 2 December 2026 — Latest Ahuva Preview build verified at CI/deployment level

**Event:** The latest implementation checkpoint was inspected through GitHub and Vercel.

**Status:** Automated validation passed; deployment is Preview-ready. Full user-journey acceptance is NOT yet verified.

**Implementation checkpoint:**
- Repository: `Babatunmise/persifix`
- Branch: `ahuva/unified-cooking-route`
- Commit: `6dc524afe3a72f3109b21c8ba9232dfd85aae968`
- Commit message: `Product Directory: specify AI-led preparation decomposition`
- Vercel deployment ID: `dpl_47maFxq3f6DZ4qTePzQneojViNSw`
- Deployment alias: `persifix-git-ahuva-unified-cooking-route-babatunmises-projects.vercel.app`
- Deployment state: `READY`
- GitHub Vercel status: `success`
- GitHub Actions run: `46862424450`, `Ahuva Phase 1 validation`, completed successfully.
- Job: `Ahuva unified Cooking checks`; reported successful meal/preparation recognition tests, lint, type-check, application build, and dependency security audit/reporting.

**What this proves:** The recorded CI checks passed and the Preview deployment reached READY.

**What this does not prove:** It does not establish that the authenticated end-to-end user journey has passed founder acceptance. The founder said the Preview looked good, but has not yet reported completion of the full sign-in → Ahuva → Kitchen Studio → Cooking journey or the representative mixed-preparation tests.

**Evidence:** GitHub commit and Actions run; Vercel deployment record inspected on 2 December 2026.

### 2 December 2026 — AI-led decomposition recognised as the next capability, but provider activation remains gated

**Event:** The founder identified that the current decomposition appeared hard-coded rather than genuinely AI-led. The distinction between deterministic recognition and AI-led natural-language interpretation was discussed and accepted.

**Status:** AI-led decomposition is a required product capability in the specification and is sequenced after acceptance of the current unified Cooking baseline. External AI provider activation is NOT authorised.

**Required architecture direction:**
- AI should interpret the user's natural-language meal description, propose preparation structure, and identify only relevant follow-up questions.
- Deterministic structured logic must validate and preserve preparation identity, associations, user-confirmed choices, and safety constraints.
- AI-generated interpretation is not confirmation. Do not turn inferred ingredients, quantities, methods, lifecycle, or user intent into confirmed facts.
- Provider selection, credentials, external calls, data handling, privacy review, safeguards, and activation require a separate explicit approval gate.
- Do not activate DeepSeek or another external provider merely because AI-led behaviour is a product requirement.

**Evidence:** Current Cooking specification and the 2 December execution-authorisation sequence.

---

## Current verified position — 2 December 2026

### Product authority
- Product requirements: `PRODUCT_DIRECTORY/COOKING_EXPERIENCE_SPEC.md`.
- Execution boundaries: `PRODUCT_DIRECTORY/EXECUTION_AUTHORIZATION_2026-12-01.md`, including its later 2 December superseding direction.
- Continuity: this file.
- The root `PRODUCT_DIRECTORY/README.md` contains older wording in places. Where it conflicts with the later unified Cooking specification/authorisation, use the later dated governing records and reconcile the README rather than reverting the decision.

### Engineering checkpoint
- Latest known branch: `ahuva/unified-cooking-route`.
- Latest known commit: `6dc524afe3a72f3109b21c8ba9232dfd85aae968`.
- Latest known Preview deployment: READY.
- Automated CI checks: passed.
- Full authenticated journey and representative functional acceptance: pending founder test report.

### Next action — do not skip the acceptance gate

1. Founder tests the current Preview through the authenticated journey: sign in → Ahuva → Kitchen Studio → Cooking.
2. Use a representative mixed-preparation description: **“I want to prepare rice, vegetable soup and grilled chicken.”**
3. Observe and report:
   - whether the system identifies the intended distinct preparations correctly;
   - whether ingredients remain attached to the correct preparation;
   - whether ambiguity (for example, whether chicken is separate or part of another preparation) is handled without an unjustified assumption;
   - whether lifecycle/intended-use clarification is asked independently only where necessary;
   - whether the user can correct the interpretation without re-entering the meal;
   - whether questions are selective and materially useful.
4. Record actual outcomes and defects here and in the relevant specification/acceptance record. Do not claim acceptance before the test is reported and reviewed.
5. Once the unified baseline is accepted, prepare the next authorised increment for AI-led decomposition and preparation-specific clarification, preserving the separate external-provider approval gate.
6. Any change outside the written authority—database/schema/migrations, production data writes, external AI activation, clinical Guidance activation, PR merge, production changes, release, or Production deployment—requires separate explicit approval.

## Standing handover checklist for every new session

A future assistant must:
1. Read this timeline first, then the current Cooking specification and latest execution authorisation.
2. Check the live `product-directory` branch for newer commits before relying on this snapshot.
3. Check the live engineering branch, latest commit, PR/CI state, and Vercel deployment before reporting implementation status.
4. Ask for the founder's latest Preview test result only if it is not already recorded in the directory or current conversation.
5. Continue from the precise next action above; do not restart discovery or invent completed work.
6. Update this timeline after each material decision, implementation checkpoint, test, approval, blocker, or verified milestone.
7. Keep product requirements, implementation evidence, and approval status distinct.


### 2 December 2026 — Product Directory source-of-truth reconciliation

**Event:** During the next build review, a branch discrepancy was discovered. The dedicated `product-directory` branch still contained the 1 December Cooking specification (two separate entry journeys, 28 criteria, and “not authorised”), while the engineering branch `ahuva/unified-cooking-route` contained the founder-updated 2 December unified specification (one route, preparation-level lifecycle classification, 33 criteria, and isolated-branch implementation authorisation) plus the execution-authorisation addendum.

**Status:** Reconciliation performed on the dedicated Product Directory branch.

**Corrective action:**
- Sync the current `COOKING_EXPERIENCE_SPEC.md` from `ahuva/unified-cooking-route` into the `product-directory` branch.
- Add the current `EXECUTION_AUTHORIZATION_2026-12-01.md` to the directory branch, including section 9 dated 2 December.
- Replace the stale Cooking summary in `README.md` with the unified route, current 33 acceptance criteria, implementation scope, and approval gates.
- Preserve earlier decisions in this timeline as historical events; do not treat the superseded two-route model as current.

**Why this matters:** Future sessions must not infer which branch copy is authoritative. The dedicated directory now contains the governing current documents; the implementation branch remains evidence of code and CI, not the source of product authority.

**Build checkpoint reaffirmed:**
- Implementation branch: `ahuva/unified-cooking-route`.
- Latest known Preview commit: `6dc524afe3a72f3109b21c8ba9232dfd85aae968`.
- Latest known Preview deployment: `dpl_47maFxq3f6DZ4qTePzQneojViNSw`, state READY.
- Automated validation passed.
- Founder previously confirmed the Kitchen Studio homepage → Cooking/navigation flow worked well; authenticated sign-in → Ahuva → Kitchen Studio → Cooking and mixed-preparation acceptance remain unreported/unverified.

**Next action:** Founder tests the latest Preview using a meal containing multiple preparations (for example, rice, vegetable soup, and grilled chicken), reporting decomposition, ingredient ownership, ambiguity handling, preparation-specific lifecycle clarification, correction behaviour, and unnecessary questions. After the baseline is accepted, proceed to AI-led decomposition in the same unified Cooking session. External AI provider activation remains separately gated.


## 2 December 2026 — Founder approval and first AI meal-understanding implementation

**Decision:** Founder approved DeepSeek integration for Ahuva Cooking in Preview only, subject to explicit per-request consent, data minimisation, strict validation, provider safeguards and a separate Ahuva-only gate. The global external-AI flag must not be enabled; Journal and Narrator remain disabled.

**Engineering branch:** `feat/ahuva-deepseek-meal-understanding-preview`, created from `ahuva/unified-cooking-route` at `6dc524afe3a72f3109b21c8ba9232dfd85aae968`.

**Implemented in code:**
- Replaced the client-side deterministic meal split with an authenticated call to the server-side Cooking endpoint.
- Added DeepSeek meal-decomposition instructions and strict server-side response validation for 1–8 distinct preparations, confidence levels and bounded ambiguity questions.
- Added user-facing consent before each description is sent.
- Added request bounds, authentication, existing Kitchen rate limiting, direct-identifier redaction, sensitive-context rejection, no-store responses and timeout/failure handling.
- Restricted the new provider gate to Vercel Preview and the Ahuva Cooking endpoint. No account profile, medical records, blood pressure, medications, allergies or dietary-restriction context is sent. No nutrition calculations or clinical conclusions are generated.
- Added validator tests for valid proposals, bounds, duplicate preparations, confidence and ambiguity structures.
- Copied the isolated Ahuva Preview Supabase environment variables to this feature branch; no Production variables were changed.

**Verified:** Vercel Preview deployment `dpl_B1E48wtffvmihZY9SG2oeLkcLVws` reached READY for commit `da2cd69e2d0b6cfefe4a3c0514a53465125ab410`. The Next.js production build compiled and TypeScript completed successfully.

**Not yet verified:** Automated unit tests and end-to-end authenticated meal interpretation have not yet been confirmed. The Preview has no configured DeepSeek API credential for this branch. The dedicated `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED` flag is set to false; no real meal description is currently transmitted to DeepSeek.

**Outstanding safeguards:** Confirm the DeepSeek API terms and data-processing position, including processing region, retention and training use; configure the API credential as a Preview-only secret; then enable the scoped flag only after those checks. No Production use, database migration, merge or release is authorised.

**Next action:** Open a draft PR against `ahuva/unified-cooking-route`, run the existing CI and unit tests, resolve any failures, then complete the provider due-diligence and Preview credential steps before live AI testing.


## 2 December 2026 — DeepSeek public-terms due diligence checkpoint

Reviewed the current official DeepSeek Open Platform Terms (effective 29 April 2026) and its public Privacy Policy (last updated 10 February 2026).

**Verified public terms:**
- DeepSeek requires downstream developers to disclose personal-information processing rules to end users and obtain consent or another legal basis where applicable. The developer remains responsible for the downstream application and user obligations. <https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html>
- The Open Platform terms state that downstream end-user processing is not covered by DeepSeek's general Privacy Policy; Sanctos must publish and own its own disclosures and processing obligations. <https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html>
- The public Privacy Policy says DeepSeek directly processes and stores personal data in the People's Republic of China and describes retention as necessary for service and other stated purposes, rather than giving Sanctos a specific API retention commitment. <https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html>
- The public policy describes use of data to develop and improve services and technology, including model training, and provides a training opt-out right. The reviewed public materials do not establish a Sanctos-specific API no-training commitment or a clear API-specific retention schedule. <https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html>

**Executive disposition:** The public documentation is insufficient to clear live user-data transmission. The scoped Ahuva Preview gate remains false. Before enabling it, obtain API-specific written confirmation of processing location, retention/deletion, training/optimization use and opt-out scope, plus applicable data-processing terms and international-transfer safeguards. The Preview implementation may be validated with synthetic test descriptions only after a credential is configured and the founder accepts the residual terms risk. Do not use real user health or dietary data.

**Current code checkpoint:** Feature branch `feat/ahuva-deepseek-meal-understanding-preview`; draft PR #15 targets `ahuva/unified-cooking-route`. Latest branch commit at this entry: `b0754ec66cce61b99744408b7e38b7e2097f9eb6`. The latest PR CI run is still in progress; the latest Vercel Preview deployment is queued. No merge, Production change or live external call has occurred.


## 2 December 2026 — Ahuva AI meal understanding implementation validated in Preview

**Current engineering branch:** `feat/ahuva-deepseek-meal-understanding-preview`  
**Latest branch commit:** `f9f101dade1c2861732d12e1cad67d01a6aa9496`  
**Draft PR:** #15 — Ahuva: add DeepSeek meal understanding in Preview — targets `ahuva/unified-cooking-route`. It remains open and unmerged.  
**Latest Vercel Preview:** `dpl_3bgDjuHDCYMgvCv1oRgA3X2SrFwE`, state READY.

**Implemented capability:**
- Ahuva's meal entry now calls an authenticated server-side endpoint instead of relying on client-side string splitting.
- DeepSeek Flash is used for preparation decomposition; provider safety review is enabled.
- The model proposes preparation names, confidence and selective ambiguity questions. The existing structured Cooking flow remains responsible for ingredient capture, preparation lifecycle, nutrition and clinical safeguards.
- The user must provide fresh consent for each request. The disclosure identifies DeepSeek as an external provider and explains the public data-handling uncertainty.
- Requests are bounded, rate-limited, authenticated, direct-identifier-redacted and rejected when detected medical, allergy, medication or dietary-restriction context is included.
- The model response is strictly validated before display. Invalid responses fail closed.
- Added tests for valid proposals, list bounds, duplicate preparation identities, confidence and ambiguity shape.
- Updated the Ahuva CI workflow to cover the new endpoint and validator and to avoid a concurrent lockfile auto-commit on this feature branch.

**Verified automated checks:** The PR run for commit `8f66eb7807c4b7b85b0ab53cc2c1359852f6c4e6` completed successfully, including unit tests, lint, TypeScript and build. The latest branch commit changes only the workflow's lockfile-commit condition; its corresponding PR run is still completing. Vercel Preview is READY for the latest branch commit.

**External activation status:** The code is integrated but live DeepSeek calls remain disabled. `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=false`; no `DEEPSEEK_API_KEY` is configured for this branch. The global external-AI flag is untouched. No external meal description has been sent. No database change, merge, Production change or release has occurred.

**Vendor risk decision still required:** DeepSeek's public materials describe China-based processing and temporary disk caching, but do not clearly establish API-specific retention/training controls for Sanctos. The founder's approval covers integration subject to safeguards; it does not yet constitute acceptance of this residual provider risk. Keep the scoped gate false until the founder decides whether to proceed with non-sensitive Preview testing under the published terms or obtain written API-specific clarification first.


## 2 December 2026 — Final source cleanup and CI verification

Rebuilt `src/components/AhuvaKitchen.tsx` from the complete governing engineering-branch source and reapplied the AI integration cleanly. This removed formatting artefacts introduced during an earlier file update; no intended product behaviour changed.

- Latest engineering commit: `1b1b1cfb3ae7fedd70ce8bce054a4e5361d0d298`.
- Draft PR #15 remains open, mergeable and unmerged.
- Latest PR validation run #204 completed successfully: meal/decomposition tests, lint, TypeScript and application build all passed.
- The last READY Vercel Preview is deployment `dpl_3bgDjuHDCYMgvCv1oRgA3X2SrFwE` at commit `f9f101dade1c2861732d12e1cad67d01a6aa9496`. Vercel rejected a new deployment for commit `1b1b1cf` because the project reached its build-rate limit. The change since the READY deployment is a source-formatting cleanup; the latest code has passed GitHub CI.
- External AI remains disabled: scoped Preview gate false, no Preview API credential configured, no DeepSeek request made.
- Next decision remains whether to accept DeepSeek's published data-handling terms for non-sensitive Preview tests or obtain API-specific written clarification first. Do not merge or enable external calls without the appropriate approval.


## 2 December 2026 — Definitive Ahuva build direction and AI provider substitution

**Founder direction:** The founder rejected synthetic-only testing as the product objective and instructed the Executive Office to build a definitive, functional Ahuva experience that can turn real user-provided meal information into useful action. This does not waive clinical, privacy, data-integrity, database, merge, or Production approval gates.

**Product target reaffirmed:** A user describes a real meal; Ahuva understands distinct preparations, asks only material questions, works with actual user-confirmed ingredients and quantities, supports preparation-specific lifecycle decisions, provides evidence-grounded cardiovascular guidance, and preserves user choices and progress. The authoritative functional source remains `COOKING_EXPERIENCE_SPEC.md`.

**Provider decision:** In response to the founder's direction to use a provider with clearer data protections, the Executive Office selected the OpenAI API for Ahuva meal understanding instead of proceeding with DeepSeek. The implementation uses model `gpt-6.2-sol`. OpenAI's current API documentation states that API data is not used to train models by default; abuse-monitoring logs may retain customer content for up to 30 days. Zero Data Retention / Modified Abuse Monitoring require eligibility and prior approval. Sources: <https://developers.openai.com/api/docs/guides/your-data> and <https://developers.openai.com/api/docs/models/gpt-6.2-sol>.

**Data boundary:** Only the meal description is sent for decomposition. Account profile, blood pressure, medication, allergies, diagnoses, health conditions, dietary restrictions, and stored records remain excluded. The existing sensitive-context rejection, consent, authentication, rate limit, server-side credential, strict response validation, and no-store response remain. No clinical judgement, nutrition calculation, or health profile is delegated to the model.

**Engineering action:** Created isolated branch `feat/ahuva-definitive-cooking` from `feat/ahuva-deepseek-meal-understanding-preview`. Replaced the DeepSeek request with OpenAI Chat Completions using `gpt-6.2-sol` and updated the user-facing disclosure. Latest known branch commits:
- Route provider substitution: `2a5d0b18da4f41a807c45fd47408191679b78625`.
- UI disclosure update / current branch head: `963558dc1f728dc73f1db3d24e4ab0dc0406f8c2`.

**Activation status:** No `OPENAI_API_KEY` has been configured, no live external request has been made, and the existing Ahuva-only Preview gate remains false. No merge, database migration, Production credential, Production change, or release has occurred. The global external-AI gate remains untouched.

**Next build work:** Extend Ahuva beyond decomposition into selective conversational clarification and preparation-specific ingredient understanding, then connect those confirmed facts to the existing structured Cooking flow. Preserve the explicit distinction between AI proposals and user-confirmed records. Server-authoritative persistence, licensed global food data, deterministic nutrition, clinical review, and the remaining acceptance criteria must be resolved before release.


## 2 December 2026 — Founder correction: DeepSeek remains the selected provider

**Correction to the preceding entry:** The founder did not authorise switching Ahuva from DeepSeek to OpenAI. The OpenAI substitution was an unauthorised Executive Office decision and is withdrawn. The preceding provider-substitution entry must not be treated as founder approval or an active provider decision.

**Current provider decision:** DeepSeek only, as explicitly directed by the founder on 2 December 2026. The isolated branch `feat/ahuva-definitive-cooking` has been restored to:
- API endpoint: `https://api.deepseek.com/chat/completions`
- Model: `deepseek-flash`
- Server credential: `DEEPSEEK_API_KEY`
- High-level API safety check: `safety_check: { level: "high" }`
- Existing authentication, rate limiting, user consent, sensitive-context rejection, bounded input/output validation, server-side key handling, and no-store response retained.
- UI disclosure again identifies DeepSeek and describes the currently known processing/caching uncertainty.

**Latest restoration commits:**
- Route: `1d47e59a7c291e05ecfe8f7fa1ce580ced3b7ae2`
- UI disclosure / current branch head: `345dfc8db8cb3ef57e1b81fe5c8694ae72a09fd7`

**Limits:** The founder's direction selects DeepSeek; it does not remove the obligation to disclose processing accurately, obtain user consent, minimise data, protect credentials, or comply with applicable law and the provider's terms. No provider restriction, legal requirement, safety safeguard, or platform security control can be overridden by an instruction in this chat. In particular, do not send health records or sensitive personal data through this meal-understanding endpoint. The existing scoped Preview gate remains false until a Preview credential is configured and the integration is verified. No external call, merge, database change, Production deployment or release is authorised by this correction.


## 2 December 2026 — DeepSeek integration implementation and verification status

- **Provider:** DeepSeek only, as directed by the founder. The unauthorised OpenAI substitution was reverted on the isolated implementation branch.
- **API contract checked against current official DeepSeek documentation:** `POST https://api.deepseek.com/chat/completions`, model `deepseek-flash`, JSON Output via `response_format: { type: "json_object" }`, `max_tokens`, and `safety_check: { level: "high" }` are documented. The system prompt explicitly requests valid JSON. The route now rejects non-`stop` completions, refusals, empty/invalid JSON, and schema-invalid output before the UI receives a proposal.
- **Implementation branch:** `feat/ahuva-definitive-cooking`; latest route hardening commit `6d055492be16f13f7b237a805f240fc006c4c4db`.
- **Draft PR:** [#16 — Ahuva: DeepSeek meal understanding for unified Cooking](https://github.com/Babatunmise/persifix/pull/16), based on `ahuva/unified-cooking-route`. It remains draft and unmerged.
- **Current runtime gate:** `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=false`. No `DEEPSEEK_API_KEY` has been configured for this branch; no live provider request has been made. Do not enable the gate until the founder configures the Preview secret and approves the scoped live Preview check.
- **Validation limitation:** the PR's base-branch workflow currently does not include `ahuva/unified-cooking-route` in its `pull_request.branches` filter and omits the API route from its path filter. No GitHub Actions run is therefore evidenced for this PR. The Vercel status reports a build-rate-limit failure, not an application build result. Do not report the latest code as CI/build verified.
- **Product gap:** the current user journey still captures meal/preparation/ingredient context only. Source-backed nutrition, user-facing heart-health Guidance, Clinical Guard rules, lifecycle-targeted clarification, extended-use batch safety guidance, and durable session persistence/recovery are not integrated. The existing Pot Math and food-composition modules are foundations only.
- **Data dependency:** no food-composition dataset is approved for ingestion. The existing source review recommends a limited USDA FoodData Central CC0 pilot but explicitly leaves selection/ingestion subject to founder decision and nutrition/clinical review.
- **Governance:** no database schema changes, data ingestion, external-AI activation, merge, Production changes, release, or Production deployment occurred. This is a working implementation increment under validation, not a definitive or launch-ready Ahuva release.


### Preview configuration follow-up — 2 December 2026

- Added branch-scoped Preview-only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` for `feat/ahuva-definitive-cooking`, pointing to the existing disposable Gate B Supabase project `ahuva-gate-b-disposable` (`ebozlidprmsvbcsepzpz`). No production Supabase project or production environment variables were changed.
- Added branch-scoped `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=false`. This was read back and verified. DeepSeek calls remain disabled.
- A global Preview `DEEPSEEK_API_KEY` is present in Vercel, but no request has been made from this branch; the branch gate remains false.
- The only READY Vercel deployment for this branch is still commit `1d47e59a7c291e05ecfe8f7fa1ce580ced3b7ae2`, before the latest response-validation hardening. The latest commit `6d055492be16f13f7b237a805f240fc006c4c4db` has a Vercel build-rate-limit failure status and has not been deployed. Do not treat the older READY deployment as verification of the latest code.


### Branch consolidation correction — 2 December 2026

- The temporary duplicate PR #16 was closed and superseded by the original founder-authorised DeepSeek PR #15. Continue all work on `feat/ahuva-deepseek-meal-understanding-preview`; do not use the temporary OpenAI-substitution branch.
- Latest PR #15 head: `c9f2b6ccf7a19d9c6235a5f7081a9470c2c03b56`. The DeepSeek route now validates successful completion status, rejects refusals and incomplete output, and uses an explicit valid-JSON instruction. The UI disclosure identifies DeepSeek and accurately states the known uncertainty.
- GitHub Actions run #208 is executing on the latest head. Its final conclusion has not yet been observed.
- PR #15 remains draft and unmerged. Vercel's daily deployment limit prevents a fresh Preview deployment for the latest head; the prior READY deployment is older and cannot verify the latest code.
- The isolated branch has Preview-only Supabase configuration pointing to the disposable Gate B project. The dedicated Ahuva DeepSeek gate remains false. A project-scope Preview key exists, but no live external request has been made.


### CI result — latest DeepSeek implementation commit — 2 December 2026

- GitHub Actions run [#208](https://github.com/Babatunmise/persifix/actions/runs/46871976430) completed successfully for commit `c9f2b6ccf7a19d9c6235a5f7081a9470c2c03b56`.
- **88/88 Ahuva tests passed.**
- ESLint passed.
- TypeScript check passed.
- Full Next.js production build passed; `/api/kitchen` was included in the generated route list.
- npm audit reported **0 vulnerabilities**.
- This is code/CI verification only. It does not prove the live DeepSeek request, authenticated browser journey, user experience, or deployed runtime works. The Preview gate remains false, and Vercel has not deployed this latest head because of its daily deployment limit.
- PR #15 remains draft/unmerged. No Production changes or external provider calls occurred.


### Preview deployment and one-request test boundary — 2 December 2026

- Deployed latest CI-passing head `c9f2b6ccf7a19d9c6235a5f7081a9470c2c03b56` to Vercel Preview. Deployment `dpl_B1fg1war56ENG222QfcjXa5BZm3Y` reached READY; a subsequent Preview deployment `dpl_aHys763pf8cu9wH5BCMkkef6yKMv` also reached READY with the temporary one-request test gate enabled.
- The Cooking page responds HTTP 200 on the latest Preview deployment. This verifies page delivery only, not a signed-in interactive session or API operation.
- The founder approved one synthetic, non-personal DeepSeek request. No request was sent: the endpoint requires a valid Sanctos user session, rate-limit context and explicit in-product consent. No authenticated synthetic test session is available through the connected tools, and no authentication control was bypassed or weakened.
- The branch-scoped Vercel environment variable was changed back to `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=false` immediately after the attempt. This setting applies to future deployments; the already-built READY deployment retains its build-time environment snapshot. Vercel then rejected another deployment with the free-tier 100-deployments-per-day limit (retry after 24 hours). Do not claim the active deployment has been redeployed with the gate off.
- The current Preview deployment is isolated and the endpoint still requires Sanctos authentication and explicit consent; nevertheless, do not initiate further provider requests from it. The founder must perform the single synthetic in-product consented request from their authenticated Preview session, or a properly provisioned synthetic test account must be made available. Once the request is verified, redeploy with the gate false when Vercel's limit resets.
- No Production deployment, merge, database change or user-data transmission occurred.


---

## 2 December 2026 — Canonical Master Product & Engineering Handover created

**Event:** The founder requested that Sanctos' product definition, architecture, progress, timeline, and continuation directives be consolidated into one document that any future ChatGPT conversation or authorised team member can access and understand.

**Status:** Documentation consolidation completed on the dedicated `product-directory` branch.

**Canonical starting document:** `PRODUCT_DIRECTORY/SANCTOS_MASTER_PRODUCT_AND_ENGINEERING_HANDOVER.md`  
**Short name:** Sanctos Master Handover.

**Directory entry point:** `PRODUCT_DIRECTORY/README.md` now directs every new session to the Master Handover first and links the supporting authoritative records.

**Contents consolidated:** Sanctos identity and product principles; My Sanctos and guardian ecosystem; Ahuva's six destinations; Kitchen Studio and shared data ownership; unified Cooking requirements; conceptual and technical architecture; DeepSeek-only provider decision and privacy boundaries; current implementation branch, commit, PR, CI, Preview deployment, exact one-request approval; unimplemented capabilities; HEP-002 status; roadmap/discovery context; change-control rules; and the exact next action.

**Current status reaffirmed:**
- Implementation branch: `feat/ahuva-deepseek-meal-understanding-preview`.
- Latest implementation head: `c9f2b6ccf7a19d9c6235a5f7081a9470c2c03b56`.
- PR #15 remains draft, open, and unmerged.
- GitHub Actions run #208 passed 88/88 Ahuva tests, ESLint, TypeScript, full Next.js production build, and npm audit (zero vulnerabilities).
- Preview deployment `dpl_aHys763pf8cu9wH5BCMkkef6yKMv` is READY; HTTP 200 on the Cooking page proves page delivery only.
- No DeepSeek request has been sent. Founder approval is limited to exactly one synthetic, non-personal meal-description request from the authenticated Preview experience with explicit in-product consent. Founder deferred the test until later.
- Branch-scoped environment gate is false for future deployments; the active READY deployment retains its build-time true snapshot and requires redeployment to turn it off. Vercel's daily deployment limit temporarily blocks redeployment.
- No Production changes, merge, database changes, migrations, or release.

**Next action:** Founder performs the one approved synthetic request when available. Inspect runtime logs before reporting outcome. Then redeploy with the gate false when Vercel's limit resets. Do not initiate another provider request, merge PR #15, or perform Production work without separate explicit approval.

**Maintenance rule:** Any future session must read the Master Handover first, check the live directory and implementation branch, and update the handover plus this timeline after material changes. The detailed Cooking specification and execution authorisation remain linked domain authorities.

---

## 3 December 2026 — Preview gate and test authorisation reconciled

**Event:** Argus performed a read-only continuity and configuration audit before resuming Ahuva work.

**Verified position:**
- PR #15 remains open, draft, and unmerged. Head: `c9f2b6ccf7a19d9c6235a5f7081a9470c2c03b56`.
- GitHub Actions run #209 completed successfully on the current head. Run #208 on the same head also passed 88/88 Ahuva tests, ESLint, TypeScript, full Next.js production build, and npm audit with zero vulnerabilities.
- Latest READY Preview deployment: `dpl_aHys763pf8cu9wH5BCMkkef6yKMv`, built from the current head. The Cooking page had previously returned HTTP 200; this remains page-delivery evidence only.
- A project-scope Preview-only `DEEPSEEK_API_KEY` is configured. Its value was not decrypted or exposed. No Production DeepSeek credential was present in the environment-variable inventory.
- The Ahuva feature branch's `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED` value is `false`. Its Vercel metadata comment explicitly records that the one-request connectivity-verification window was closed unused and must remain disabled until an authenticated synthetic test session is available and explicitly approved.
- The previous 2 December one-request approval was not used: no authenticated request was sent. Treat that approval as historical, not active permission. Fresh explicit founder approval is required before any future provider request.
- Official DeepSeek Open Platform Terms effective 29 April 2026 apply to API developers and place downstream privacy, disclosure and lawful-basis responsibilities on the developer. DeepSeek's separate Privacy Policy explicitly excludes end-user data processed by downstream developer applications; its statements about China storage, retention and sensitive-data suitability therefore cannot be treated as API-specific guarantees for Sanctos. No API-specific DPA, retention schedule, training-use guarantee or processing-region commitment was established from the public materials reviewed. Provider data-processing risk remains unresolved.
- The latest READY deployment was created before the environment gate was reset to false and retains its earlier build-time snapshot. A fresh deployment is required to guarantee that the deployed gate is fail-closed.
- Vercel rejected the last deployment attempt under its 24-hour free-tier deployment limit. The recorded retry window should expire around 12:10 Lagos time on 3 December.

**Actions taken:** Read-only inspection only. No API request, credential decryption, environment change, deployment, merge, database operation, or Production action was performed.

**Next action:** When the deployment limit permits, redeploy the feature branch with the gate false and verify the deployed configuration. Resolve the provider data-processing risk and obtain fresh explicit founder approval before considering a new synthetic request. Keep PR #15 draft and unmerged.



## 3 December 2026 — Founder reaffirms DeepSeek-first delivery and removes unnecessary engineering blockers

**Decision:** Founder explicitly reaffirmed DeepSeek as Sanctos's primary AI engine and directed Argus/Hephaestus to proceed towards a working AI-backed product without unnecessary delays or repeated provider-selection discussions.

**Status:** Provider decision reaffirmed; DeepSeek-first implementation priority authorised. Production activation, merge, spending, and unrestricted sensitive-data transmission remain separate approval matters.

**Operating direction:**
- DeepSeek remains the selected provider. Do not propose a substitute or reopen provider selection.
- Unresolved API-specific contractual questions must not stop provider-independent engineering, deterministic domain work, local/synthetic testing, or completion of the wider product journey.
- Build the primary AI interpretation/reasoning path around DeepSeek, with bounded inputs, schema validation, graceful failure handling, and reliable fallbacks.
- Clinical facts, nutrition calculations, food-safety decisions, and confirmed user records must remain grounded in verified evidence, deterministic controls, provenance, and appropriate review. DeepSeek is not itself clinical authority.
- Continue data minimisation; do not send direct identifiers or sensitive health, medication, allergy, or other restricted context until the exact data flow and applicable obligations are addressed.
- The earlier one-request Preview approval was closed unused and remains expired. A live provider request requires fresh, narrowly scoped founder approval after stating the exact synthetic payload, environment, consent flow, safeguards, and material data-handling risk.
- Engineering acceptance is based on real, tested user journeys and useful outcomes—not tickets, CI, or Preview deployment alone.

**Actions taken:**
- Argus recorded the directive on canonical PR #15 as a GitHub comment (comment ID `7370747517`).
- The Master Handover's exact resume point was revised to prioritise DeepSeek-first product delivery and parallel engineering rather than making the entire build wait on provider-term clarification.
- Vercel deployment history was rechecked. New READY deployments were visible for the `product-directory` documentation branch on 3 December. This does not verify the Ahuva feature branch, a DeepSeek API request, or user-journey acceptance.

**Evidence:** Master Handover update commit `4befe33fb29059237745592f11a4ef4d0120d3f5`; PR #15 comment ID `7370747517`; Vercel deployment history inspected 3 December 2026.

**Next action:** Hephaestus continues implementation against real Cooking user outcomes. Recheck current feature-branch deployment status before any deployment. Obtain fresh, narrowly scoped founder approval before a live provider request; do not allow that approval boundary to block independent product work. Record implementation and test evidence as it becomes available.

## 4 December 2026 — Preparation-specific lifecycle clarification implemented and CI-verified

**Scope:** Hephaestus continued the authorised Ahuva unified Cooking work on `feat/ahuva-deepseek-meal-understanding-preview`.

**Implementation:**
- Added deterministic recognition of explicit preparation-local lifecycle wording in the user's original meal description.
- The helper recognises only unambiguous explicit phrases such as “for one meal” or “for several days” when clearly associated with one named preparation.
- It does not infer lifecycle from dish identity, cuisine, customary practice, quantity, or a generic meal-prep phrase. Missing, repeated, conflicting, vague, or unmatched wording remains unknown.
- Updated the UI to show recognised classifications, ask lifecycle questions only for preparations whose intended use remains unclear, and let users reopen a classification to change it.
- DeepSeek's prompt, request payload, provider, and privacy/safety gates were not changed.

**Files:** `src/lib/ahuva/preparation-lifecycle-understanding.mjs`, `src/lib/ahuva/preparation-lifecycle-understanding.test.mjs`, and `src/components/AhuvaKitchen.tsx`.

**Verification:** GitHub Actions run [#220](https://github.com/Babatunmise/persifix/actions/runs/47313429152) passed on implementation commit `2231c0e9e3338f4896ef75b9537e8f63297566af`:
- 94/94 Ahuva tests passed.
- ESLint passed.
- TypeScript passed.
- Full Next.js production build passed.
- npm audit reported zero vulnerabilities.

**Status and boundaries:** Implemented and automated-test verified; not yet validated in an authenticated user journey or accepted by the founder. No deployment, provider request, merge, database change, or Production action occurred. PR #15 remains draft and unmerged.

**Next action:** Continue with ambiguity-resolution UX, robust failure/fallback handling, and session continuity/recovery, then exercise the complete Cooking journey against its acceptance criteria.

**Validation workflow refinement — 4 December 2026:** After run #220 passed, Argus identified that the workflow's ESLint command did not explicitly include the newly added lifecycle helper and test file. The workflow was updated to lint both files. Current implementation head: `c3de5cf4ff171a8d268551b465e5fabc557e5d51`. GitHub Actions run [#223](https://github.com/Babatunmise/persifix/actions/runs/47313848365) completed successfully: 94/94 Ahuva tests, expanded ESLint coverage including the new lifecycle helper and test file, TypeScript, full Next.js production build, and npm audit (zero vulnerabilities) all passed.

## 4 December 2026 — Actionable ambiguity review and recoverable errors implemented

**Scope:** Continued authorised Ahuva unified Cooking implementation on `feat/ahuva-deepseek-meal-understanding-preview`.

**Actionable ambiguity review:**
- Added stable IDs and validated answer state for each AI-generated ambiguity.
- Replaced passive interpretation text with selectable options.
- Added an explicit manual-review path so users can choose to correct the preparation list themselves.
- Requires every ambiguity to be answered or assigned to manual review before the user continues to ingredients.
- Clarifies that a selected interpretation does not automatically merge, split, or rename preparations. The user remains in control of the proposed list.

**Recoverable request errors:**
- Added specific user-facing messages for network failures, timeout-shaped errors, unreadable responses, and unknown failures.
- Preserves the original meal description after failure so the user can retry.
- DeepSeek request scope, provider, and safeguards were not changed.

**Files:** `src/components/AhuvaKitchen.tsx`, `src/lib/ahuva/ambiguity-review.mjs`, `src/lib/ahuva/ambiguity-review.test.mjs`, `src/lib/ahuva/meal-understanding-errors.mjs`, `src/lib/ahuva/meal-understanding-errors.test.mjs`, and `.github/workflows/ahuva-phase-1-validation.yml`.

**Verification:** GitHub Actions run [#237](https://github.com/Babatunmise/persifix/actions/runs/47315241321) passed on commit `66cfafea563adab8f3ca26e52bb580a9f26b6373`:
- 103/103 Ahuva tests passed.
- ESLint passed, including the new helpers and tests.
- TypeScript passed.
- Full Next.js production build passed.
- npm audit: zero vulnerabilities.

**Deployment and approval boundary:** Vercel automatically generated Preview deployments from branch pushes; latest is READY on this commit. No manual deployment action or DeepSeek request was made. This does not establish authenticated journey acceptance. PR #15 remains draft and unmerged.

**Session continuity:** No browser or database persistence was introduced. Meal and ingredient data require a privacy, consent, retention, and recovery design before storage or cross-device continuity is implemented.

**Next action:** Exercise ambiguity review and retry behaviour in a non-provider authenticated journey; define the privacy-safe session recovery design; continue full Cooking acceptance. Any live DeepSeek request requires fresh, specific founder approval.


## 4 December 2026 — Founder sets full Ahuva AI standard and Kitchen Studio completion objective

**Decision:** Founder confirmed that Ahuva must be a complete, genuinely working AI-powered cooking companion. DeepSeek is to add intelligence throughout the experience alongside the structured product systems already designed. The product must not be limited to a meal-decomposition demo or narrow preview.

**Required capability:** Natural-language meal understanding; preparation decomposition and correction; intelligent clarification; ingredient and method understanding; preparation-specific lifecycle handling; cooking-stage assistance; practical heart-health improvements; and contextual reasoning throughout the Cooking journey. AI works alongside structured domain services, verified food-composition data, deterministic calculations, provenance, user confirmation, and safety rules.

**Product and delivery standard:**
- Do not artificially restrict the product to one AI capability. Build the complete intended Cooking experience and test realistic scenarios end to end.
- DeepSeek is the settled AI engine; do not reopen provider selection.
- AI supports interpretation and contextual reasoning. Structured systems remain authoritative for confirmed facts, nutrition calculations, validated rules, state transitions, and consequential safety decisions.
- Privacy, transparent consent, security, clinical integrity, and provider obligations are product requirements. Sensitive health, medication, allergy, direct-identifier, or other restricted records are not to be transmitted without a separately reviewed and authorised data flow.
- Engineering acceptance is based on working, reliable user journeys, not preview screens, isolated tests, CI, or deployment status alone.
- Founder expects Kitchen Studio to be completed and the roadmap to move on today. Hephaestus is to focus on the minimum coherent remaining work, close genuine blockers, demonstrate end-to-end acceptance, and then move to the next Ahuva destination. Do not reopen settled decisions or expand scope unnecessarily.

**Status boundary:** This is an approved product direction and delivery standard, not evidence that the full functionality is already implemented or verified. Existing branch, PR, DeepSeek gate, provider-request, and Production states remain unchanged until separately inspected and acted upon. No provider request, gate change, merge, deployment, or release is recorded by this decision.

**Immediate next action:** Compare the current Cooking implementation with the complete acceptance criteria, isolate the remaining user-visible gaps, implement the complete DeepSeek-assisted journey, test realistic meal/cooking scenarios including corrections and failures, and report verified acceptance plus any genuine residual blockers.


## 4 December 2026 — Kitchen Studio acceptance contract and branch reconciliation

**Acceptance contract:** Added `PRODUCT_DIRECTORY/KITCHEN_STUDIO_ACCEPTANCE_AND_EXECUTION_CHECKLIST.md` on `product-directory`. It defines the complete Kitchen Studio journey, a capability-level implementation/verification matrix, nine representative scenarios, seven delivery phases after state recovery, exit gates, and current blockers. The detailed Cooking and Kitchen Studio specifications remain authoritative.

**Branch evidence:** PR #15 is open/draft and targets `ahuva/unified-cooking-route`; its head is `feat/ahuva-deepseek-meal-understanding-preview`. The PR branch contains 33 commits beyond its unified-route base (merge base `6dc524afe3a72f3109b21c8ba9232dfd85aae968`). `feat/ahuva-definitive-cooking` is a separate divergent line: five commits unique to that branch and 18 unique to the PR line when compared. Both have different edits in the Cooking API route and Ahuva component. The inspected definitive-cooking component still states that verified nutrition and Guidance are not connected. The unified-route Kitchen Studio destinations still state that Pantry, Grocery Intelligence and Saved Preparations are not connected to persistent records.

**Decision:** No blind merge, branch reset, cherry-pick or replacement. PR #15 remains the integration candidate based on the approved unified route. Review the five commits unique to `feat/ahuva-definitive-cooking` individually before deciding whether any valid, non-conflicting work should be ported. No merge or cherry-pick has occurred.

**Operational tracking:** Created Todoist project `Sanctos — Kitchen Studio Completion` and six tasks covering branch reconciliation, food data validation, DeepSeek data contract/consent, complete Cooking, connected Kitchen Studio, and final integrated acceptance. Phase 0 reconciliation is P1.

**Current status:** Acceptance contract drafted; branch relationship established but unique commits not yet reconciled. No new product implementation, external AI request, gate change, migration, merge, Production deployment or release was performed in this step.


## 4 December 2026 — Gated Ahuva Cooking assistance foundation

- Completed the branch review. PR #15 remains the stronger unified-Cooking foundation; the divergent `feat/ahuva-definitive-cooking` branch was not merged or cherry-picked. The legacy `feat/ahuva-cooking-intelligence` branch is too divergent for wholesale reuse and its route does not meet the current per-request consent requirement.
- Created `feat/ahuva-kitchen-studio-completion` from PR #15's head and opened stacked draft PR #17 against that head. Both remain unmerged.
- Added a strict Cooking-assistance response normalizer and tests. The contract rejects model-invented serving counts, model assertions of Pantry availability, unreviewed nutrient figures, clinical outcome claims and food-safety/storage advice.
- Added a new authenticated, rate-limited, bounded DeepSeek Cooking-assistance endpoint. It requires per-request consent, removes selected common identifiers (email addresses, phone numbers and standard ID/date patterns); it does not guarantee removal of names or addresses, which the consent notice tells users not to submit, blocks detected sensitive medical/allergy/medication context, validates outputs, and is protected by a separate Preview-only gate. The endpoint is now wired into the Cooking UI with Your Way/Ahuva's Way, meal review, improvement, guided cooking and follow-up. Each request has a separate consent step covering the meal description, preparation and ingredient details, preparation states, portion context, sodium-source and cooking-fat clarifications, lifecycle, mode and conversation. The gate remains disabled; no provider request has been made.
- Vercel Preview for commit `d284ed623a6d89e19d3c5426057bdabbe870e791` reached READY. GitHub Actions run #254 completed successfully for the backend/contract foundation: tests, ESLint, dependency audit, TypeScript and full Next.js build all passed. The later UI and expanded-context commits are awaiting their own latest-head CI and Preview verification.
- No merge, migration, Production deployment or release occurred. Phase 2 now includes the Cooking UI integration in code, but remains fail-closed and not accepted as a live AI journey. Next: finish CI verification, audit and selectively port safe UX/ingredient modules, then wire the gated assistant into Cooking and complete the food-intelligence/Guidance dependency review.


## 4 December 2026 — DeepSeek Open Platform data-flow review

Reviewed the official Open Platform Terms (effective 29 April 2026), first-party Privacy Policy (10 February 2026) and model-mechanism disclosure. The Open Platform Terms require downstream developers to disclose data processing and obtain consent or another legal basis. They state that first-party Privacy Policy rules do not cover end-user data processed in downstream apps; Sanctos remains responsible for its own downstream processing. The first-party policy and model-mechanism page describe input collection, training/improvement, opt-out and China processing for DeepSeek's own services, but the reviewed materials do not clearly establish API-specific retention, processing location or no-training commitments for downstream end-user prompts.

Recorded the exact Preview payload and boundaries in Master Handover Section 21. Both the UI and server-side Cooking-assistance flags remain disabled. The UI is wired but actions remain disabled; no provider request has been made. Next gate: written API-specific clarification from DeepSeek, jurisdictional privacy review and explicit founder approval of the exact Preview-only data flow.


## 4 December 2026 — CNF 2026 and nutrient provenance foundation

- Created `PRODUCT_DIRECTORY/FOOD_COMPOSITION_SOURCE_REGISTER.md` to govern source licences, regional coverage, nutrient quality, ingestion and global expansion.
- Verified CNF 2026 commercial reuse conditions: commercial/non-commercial use allowed without further permission, with attribution, due diligence, no modification of source nutrient values and no implied Health Canada endorsement. CNF 2026 contains 5,993 foods and up to 173 nutrients but covers foods commonly consumed in Canada. The read-only profile found nonblocked-source coverage of sodium 97.26%, potassium 95.46%, total fat 97.68%, saturated fat 91.57%, fibre 70.23%, energy 98.83% and protein 97.83%. The high external-reference share and fibre gap require supplementary sources.
- Identified USDA FoodData Central as a CC0 candidate and FAO/INFOODS as a discovery directory, not a blanket licence. Global source selection remains source-by-source.
- Extended Ahuva's food-composition contract to preserve source classifications and metadata; added explicit CNF source-type mapping and a joined-row adapter.
- Hardened Pot Math: provisional and assumed-zero values cannot produce exact meal totals; imputed/calculated provenance is retained in outputs. Added tests for these cases.
- GitHub Actions run #270 completed successfully: tests, lint, audit, TypeScript and full Next.js build all passed. Vercel Preview for latest commit `2d1ef2243b52273a4324b2d9b32cbedc47d564b9` is READY. The official archive was downloaded and profiled read-only in CI run #6; all nine CSV tables were detected, and 4,798 foods were found with USDA NDB codes (4,622 distinct). No dataset import or database migration has occurred.


## 4 December 2026 — CNF ↔ USDA SR Legacy lineage profile

- Added a read-only workflow comparing CNF 2026 USDA NDB codes with USDA FoodData Central SR Legacy (final April 2018, CC0).
- 4,619 normalized CNF NDB codes; 4,448 distinct codes matched SR Legacy, covering 4,615 CNF food records.
- Potential missing/blocked CNF nutrient matches with an SR Legacy value: sodium 4, potassium 5, total fat 2, saturated fat 137, dietary fibre 1,067, energy 2, protein 2.
- The fibre candidates may materially improve the current 70.23% nonblocked CNF fibre coverage, but no substitution is accepted until identity, form, preparation state and source lineage are validated.
- Report recorded at `PRODUCT_DIRECTORY/CNF_USDA_SR_LEGACY_LINEAGE_PROFILE_2026-12-04.md`. Workflow run #4 succeeded. No data merge, import or migration occurred.


## 4 December 2026 — USDA Foundation Foods April 2026 profile

- Profiled the official FDC Foundation Foods archive read-only (workflow run #7).
- The archive has 87,990 mixed records but only 469 core `foundation_food` entries; sample/sub-sample/acquisition records are not separate user-facing foods.
- Core Foundation Foods coverage: sodium 85.93%, potassium 93.60%, total fat 88.06%, saturated fat 32.41%, fibre 51.39%, energy 28.78%, protein 90.62%.
- Decision: supplementary analytical source only, not a broad primary catalogue. Derivation ID lookup and food-state mapping require validation before use.
- Report: `PRODUCT_DIRECTORY/FDC_FOUNDATION_FOODS_2026_PROFILE_2026-12-04.md`. No data import or migration occurred.


## 4 December 2026 — New-chat handover and Kitchen Studio status reconciliation

Created `PRODUCT_DIRECTORY/NEW_CHAT_HANDOVER_PROMPT_2026-12-04.md` as the copy-ready continuation brief for the next chat.

- Reconciled the current broader implementation branch as `feat/ahuva-kitchen-studio-completion`, 96 commits ahead and 0 behind `ahuva/unified-cooking-route`.
- Confirmed PR #15 remains a separate open draft on the older `feat/ahuva-deepseek-meal-understanding-preview` branch; it is not the broader branch's PR.
- Latest verified Preview for the broader branch is READY on `5c283c2015b844fd59fcdfe7d844fd17845b6f51`. Exact-head CI was not returned by the queried run endpoints and remains to be rechecked. Vercel project `persifix` reports not Live.
- Expanded Cooking UI and the fail-closed DeepSeek assistant endpoint/contract exist in code, but the complete Cooking journey is not accepted.
- CNF 2026, USDA SR Legacy lineage and USDA Foundation Foods 2026 profiles are read-only research only. No source merge, ingestion or migration.
- Pantry, Grocery Intelligence, Saved Preparations, verified nutrition/Guidance, persistence and final user acceptance remain incomplete.
- No DeepSeek request, database migration, Production write, merge or release occurred.

**Resume:** Revalidate branch head, CI, Preview and AI gate; reconcile branch/PR strategy; then execute the accepted phase plan. See the new prompt and Master Handover Section 25.


### 4 December 2026 — CNF source-description normalization correction

**Change:** Fixed whitespace normalization in `src/lib/ahuva/food-composition-adapter.mjs`. The prior expression matched a literal escaped sequence rather than whitespace, so source descriptions containing repeated spaces could fail exact mapping. Added a regression test for mixed case and repeated/leading/trailing whitespace.

**Evidence:**
- Branch: `feat/ahuva-kitchen-studio-completion`
- Source correction commit: `b7c5489e648536296a3b7b7633ee6ac26f0d2121`
- Regression test commit / latest verified commit: `49ef194ffc9da2faf11376d3938bf54c941bdb3c`
- GitHub Actions run #309 (`47342579080`): success; meal/preparation tests, lint, TypeScript and full application build passed.
- Vercel Preview: READY for the same latest commit, deployment `dpl_2aE26yvyAZUVAfxgPKngEGs7sKxh`, URL https://persifix-1x1vlmw36-babatunmises-projects.vercel.app.
- Branch comparison: 98 ahead, 0 behind `ahuva/unified-cooking-route`.

**Scope and limitations:** This was a deterministic data-adapter correction only. No data ingestion, migration, provider request, merge, Production write or release. Full Cooking user-journey acceptance remains outstanding. DeepSeek remains disabled pending the documented data-handling and approval gate.


### 4 December 2026 — Nutrient provenance calendar validation

**Change:** Added `isValidIsoDate` to the canonical food-composition contract and used it in both the CNF row adapter and canonical record validator. Impossible calendar dates are rejected rather than accepted solely because they match YYYY-MM-DD syntax. Added regression tests for leap-year validity, impossible dates, and adapter/canonical-record rejection.

**Correction during execution:** Intermediate CI run #311 (`47343079112`) failed because the adapter rejected impossible dates but the canonical food-record validator still accepted them. The missing canonical check was corrected in commit `5a0cc5e2a361a9a8667c82a8e269e2f2957d7965`. Latest CI run #312 (`47343125935`) passed tests, lint, TypeScript and full application build.

**Latest branch checkpoint:** `feat/ahuva-kitchen-studio-completion`; 103 commits ahead, 0 behind `ahuva/unified-cooking-route`. Legacy Short-term and Long-term Cooking URLs were inspected and both redirect to `/kitchen/cooking`.

**Deployment:** Latest commit has no READY Preview because Vercel is rate-limited. Last READY Preview is commit `49ef194ffc9da2faf11376d3938bf54c941bdb3c`; it does not contain the later calendar-validation changes.

**Restrictions:** No provider request, dataset import, migration, Production write, PR retarget, merge or release. DeepSeek remains fail-closed; full user-journey acceptance remains outstanding.


### 4 December 2026 — Manual Cooking fallback implemented

**Change:** Added a user-controlled manual preparation path to the Cooking entry screen. It is available whether or not the user grants AI-processing consent. The user's full meal description is preserved as one editable preparation draft; the system does not guess preparation boundaries. The existing review workspace lets the user split or add preparations. After an automatic interpretation error, the user can continue without another AI request.

**Tests:** Added pure-helper tests for trimming, preserving the complete description without guessing boundaries, and rejecting empty/oversized descriptions.

**Verification:** Intermediate CI run #314 failed TypeScript because the optional helper result was not narrowed before use. Added an explicit guard. Latest commit `2600fb0a96bb8e019127e20bb85829b64bfb5eb8`; GitHub Actions run #316 (`47343946550`) passed meal/preparation tests, lint, TypeScript and full application build.

**Deployment:** Vercel rate limit remains active. No READY Preview for latest commit; last READY Preview is commit `49ef194ffc9da2faf11376d3938bf54c941bdb3c`, which predates this fallback.

**Status:** Code and CI verified; authenticated user-journey acceptance pending. No provider request, migration, Production write, merge or release. DeepSeek remains fail-closed.


### 4 December 2026 — Deterministic food-alias integrity

**Implementation branch:** `feat/ahuva-kitchen-studio-completion`. Compared with `ahuva/unified-cooking-route`: 112 commits ahead, 0 behind. Latest code commit: `d4337bb5b698decb916bc35c6b912251d25a2a14`.

**Defect corrected:** The global food resolver previously allowed a verified alias whose synonym scope was missing, and did not verify that the alias's source-record ID matched a source record retained by the canonical food identity. This could promote an unproven alternate name into an exact identity match.

**Change:** Added `src/lib/ahuva/food-reference-matching.mjs` and integrated it into `src/lib/kitchen/food-reference.ts`. A verified alias now resolves only when its synonym scope is explicitly `exact`, its source is approved for use, and its source ID plus source-record ID exactly match a provenance record on the canonical food. Missing scope, broad/narrow/related/unknown scope, unapproved source, pending alias or mismatched provenance is rejected. Canonical-name matching and ambiguity behaviour are unchanged. No fuzzy matching, translation, nutrient calculation, dataset ingestion or regional defaults were added.

**Tests:** Added `src/lib/ahuva/food-reference-matching.test.mjs`; five focused Node tests passed locally, covering positive exact match and rejection of missing/non-exact scope, mismatched provenance, unapproved sources, pending and malformed aliases. This is local helper-test evidence only; a full GitHub Actions run and integrated TypeScript/build validation have not yet been confirmed for this commit.

**Deployment / CI:** No READY Preview exists for this commit. The only reported commit status is Vercel failure due to the account build-rate limit; the queried GitHub Actions run endpoint returned no workflow run for this commit. Do not treat the Vercel quota failure as an application build failure, and do not claim full CI verification.

**Governance:** DeepSeek remains fail-closed. No provider request, data import, nutrient merge, Supabase migration, Production write, PR retarget, merge or release occurred. PR #15 and PR #17 were not changed. Authenticated Cooking/Kitchen Studio acceptance remains outstanding.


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



## Implementation scope clarification — 4 December 2026

This clarification supersedes the earlier wording that described the current Ahuva AI implementation as only meal decomposition. Two distinct DeepSeek endpoints are present in the implementation branch:

1. **Meal understanding:** `POST /api/kitchen`, gated by `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=true`. It identifies preparations and asks selective boundary questions.
2. **Full Cooking assistance:** `POST /api/kitchen/assist`, gated separately by `SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED=true`, with the client experience additionally controlled by `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_ASSISTANCE_ENABLED=true`.

The full Cooking assistant endpoint and UI are implemented in code. It supports `meal_review`, `improve`, `guided_cooking` and `follow_up`, plus Your Way/Ahuva's Way modes. The request includes the user's meal description; preparation names; intended-use choices; portion context; sodium-source and cooking-fat clarifications; ingredient names, amounts and preparation states; servings; selected mode/action; and bounded conversation turns. The UI consent text describes these categories. The endpoint authenticates and rate-limits, validates bounded inputs, redacts direct identifiers, blocks a broad set of detected sensitive medical context, validates the model's structured response, rejects unreviewed clinical/nutrient/food-safety/storage claims, and prevents model-generated pantry availability from being treated as confirmed.

**Privacy limitation:** This is a broader payload than meal decomposition. Identifier redaction is not guaranteed to remove names or addresses; the UI warns users not to submit personal details. Free-text pattern blocking is a safeguard, not proof that all sensitive context is removed. The full request schema must be reviewed as a whole before enabling it.

**Current Preview configuration:** The Vercel inventory contains an encrypted shared Preview `DEEPSEEK_API_KEY`, not decrypted. The current implementation branch has no branch-specific Supabase Preview settings, no meal-understanding gate, no full-assistance gate and no client enable flag. Missing gates keep the endpoints closed. Other branches contain separate disposable Supabase settings and false gates; do not assume they carry over or copy unrelated approvals. No Production DeepSeek key was found in the returned inventory.

**Current status:** Full Cooking assistance is implemented in source but remains unverified in an authenticated running Preview. GitHub Actions #318 passed on commit `d4337bb5b698decb916bc35c6b912251d25a2a14`; Vercel currently reports the build-rate limit and no READY Preview exists for that commit. No provider request has been made.

**Next:** Prepare the isolated branch-scoped Supabase Preview configuration and keep both server gates false; restore a READY Preview; verify the manual path and authenticated flow; complete API-specific privacy/contractual review; then request fresh explicit founder approval for a synthetic full-Cooking test. Production remains separate.



## Preview environment prepared — 4 December 2026

The current implementation branch now has an isolated, branch-scoped Vercel Preview configuration. Five variables were created and re-read to verify their names, Preview target, branch scope and fail-closed values:

- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`: copied from the existing isolated disposable Ahuva Gate B Supabase Preview configuration. Values remain encrypted and were not printed.
- `SANCTOS_AHUVA_COOKING_AI_PREVIEW_APPROVED=false`.
- `SANCTOS_AHUVA_COOKING_ASSISTANCE_PREVIEW_APPROVED=false`.
- `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_ASSISTANCE_ENABLED=false`.

The shared encrypted Preview `DEEPSEEK_API_KEY` already exists and was not decrypted. Configuration applies only to `feat/ahuva-kitchen-studio-completion`. No Production variables were created or changed. Both provider routes remain disabled and the full assistant UI remains disabled. No DeepSeek request was made.

**Remaining deployment blocker:** Vercel has not produced a deployment for the current reviewed commit; the Vercel status check reports the build-rate limit. The last READY Preview is an older commit and cannot validate the current code or this new branch-scoped configuration. Once Vercel permits a new build, verify authentication and manual Cooking first; keep the AI gates false until provider due diligence and fresh test approval are complete.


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



## Clinical-output guard hardening — 4 December 2026

A review of the full Cooking-assistant response contract found that it rejected explicit clinical outcome claims and numeric nutrient figures, but did not explicitly reject several qualitative cardiovascular suitability claims (for example, “heart-healthy”, “blood-pressure-friendly”, “supports cardiovascular health”, “suitable for people with hypertension”, or “low-sodium”). These could be mistaken for clinically validated advice while the deterministic nutrition layer is still separate.

**Change:** The output guard in `src/lib/ahuva/cooking-assistant-contract.mjs` was expanded to reject those unsupported qualitative claims. Five regression cases were added to `src/lib/ahuva/cooking-assistant-contract.test.mjs`.

**Verification boundary:** A direct regex smoke check confirmed all five new examples are blocked. The code and test commits are `b7990b9b5a9d3e9aa8203e353589a1216eaa2103` and `404b8a2e8e92f1e07c005de3b5c778c1dd6203a3`. No GitHub Actions run has yet been found for the new test commit; do not report the new guard as CI-verified until a full run passes. Vercel still reports the build-rate limit, and no current READY Preview exists. Both DeepSeek gates remain false.



## Output-guard CI correction — 4 December 2026

The first attempt to expand the qualitative-claim guard used a multi-line JavaScript regex literal, which is invalid syntax. GitHub Actions run #325 (`47356331431`) correctly caught this at the Ahuva test step with `SyntaxError: Invalid regular expression: missing /`; lint, TypeScript and build were skipped. The guard was corrected to a valid single-line regex in commit `b4d9f8930f75c7c0cedb676000cd7c3f0da545de`. GitHub Actions run #326 (`47356454258`) has started against that corrected PR head and is still in progress. The five qualitative-claim examples pass a direct regex smoke check, but the full test suite and application build are not yet verified for the corrected commit. Do not mark the hardening complete until run #326 passes.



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



## Output-guard validation completed — 4 December 2026

The syntax issue from the first output-guard attempt was corrected in implementation commit `b4d9f8930f75c7c0cedb676000cd7c3f0da545de`. GitHub Actions run #326 (`47356454258`) has now completed successfully on the current PR head.

Verified steps: meal/preparation tests (including the five new qualitative cardiovascular/dietary-claim regression cases), lint, TypeScript checking and full Next.js build all passed. The earlier run #325 failure is retained in the history as a caught-and-corrected syntax defect; it is not the current source status.

**Remaining blocker:** Vercel's status check still reports `upgradeToPro=build-rate-limit`. No READY Preview for the corrected current implementation commit exists. The isolated branch-scoped Supabase Preview configuration is prepared; both server-side DeepSeek gates and the client assistant flag are false. No DeepSeek request was made. No Production action was taken.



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



## Validation result — DeepSeek cache-isolation change — 4 December 2026

GitHub Actions **run #329 (`47356850036`) completed successfully** for implementation commit `b93908200a8767830844523148600ac094e4d9ae`. The Ahuva unified Cooking job passed:
- meal and preparation recognition tests;
- Ahuva lint;
- TypeScript type-check;
- full Next.js production build.

The workflow's compatible dependency security update step completed; its optional lockfile auto-commit step was skipped, so no CI-generated lockfile commit was made.

The Vercel status check remains failed specifically because of the account build-rate limit. This is separate from GitHub CI and does not invalidate the passing source checks. No READY Preview exists for the updated commit. All three branch-scoped Preview flags remain false. No DeepSeek request was made.

**Next:** Wait for the Vercel build-rate limit to clear before creating a Preview; do not create repeated failed deployments. In parallel, complete the provider privacy/contractual inquiry and full Cooking endpoint review. Keep Production closed.



## Latest implementation validation — 4 December 2026

GitHub Actions run #328 (`47356780718`) has completed successfully on the current PR #17 head `5c00396c90170359860ad5ab54298267bb6b1467`. The run passed the Ahuva meal/preparation test suite, lint, TypeScript checking and the full Next.js build. It includes the qualitative cardiovascular/dietary-claim output guard and its five regression cases. The underlying code fix is commit `b4d9f8930f75c7c0cedb676000cd7c3f0da545de`.

Vercel remains the deployment blocker: the current status check reports `upgradeToPro=build-rate-limit`; no READY Preview for the current code is available. The Preview environment is prepared branch-scoped with the isolated disposable Supabase configuration and all DeepSeek gates/client flag false. No provider request or Production action has occurred.



## DeepSeek per-request cache isolation verified — 4 December 2026

Both DeepSeek request paths now attach a fresh `randomUUID()` as the API `user_id` for each request. No Sanctos account ID or stable user identifier is sent. The consent copy explains that this temporary ID is used to isolate the provider KV cache. DeepSeek's official API documentation states that `user_id` can be used for KVCache isolation for privacy management. Its context-caching documentation says unused cache entries are automatically cleared, usually within a few hours to a few days; this is not an immediate deletion guarantee.

The change is in commit `b93908200a8767830844523148600ac094e4d9ae`; GitHub Actions run #329 (`47356850036`) passed the full Ahuva checks. The current PR #17 head `29c400937add1a67320c8298736bb9ceb71ad1b8` also passed run #331 (`47357120276`): tests, lint, TypeScript and full Next.js build.

This is an additional cache-isolation safeguard, not a resolution of DeepSeek's API retention, processing-region or training-use uncertainty. Both DeepSeek gates and the client assistant flag remain false. No provider request was made. Vercel still blocks a current Preview deployment with `upgradeToPro=build-rate-limit`.

Official API references:
- [DeepSeek Chat Completions API — user_id](https://api-docs.deepseek.com/api/create-chat-completion/)
- [DeepSeek Context Caching](https://api-docs.deepseek.com/guides/kv_cache/)



## Founder-side confirmations required before live AI or health-data deployment

No account-owner action is needed to continue code and documentation work. Before the next gated stages, the founder will need to:

1. **Confirm Vercel plan:** Open Vercel Dashboard → Team Settings → Billing and confirm whether `babatunmises-projects` is Hobby, Pro or Enterprise. Do not upgrade, add a payment method or start a trial yet.
2. **DeepSeek API terms:** Send a written API-specific request to `api-service@deepseek.com` (also available through the Open Platform's logged-in Contact us portal). Ask whether API prompts/outputs are used for model training or service improvement; how to opt out for API traffic; exact prompt/response/cache/log retention and deletion; processing/storage regions; subprocessors; security and incident commitments; and whether a developer DPA/no-training commitment is available.
3. **Vercel health-data terms:** Ask Vercel Privacy/Sales for written confirmation of whether Sanctos's global health data categories can be processed by the current hosting architecture, how the DPA Schedule 1 §6 sensitive-data restriction interacts with a HIPAA BAA, and what written approval/contract is required. The DPA lists `privacy@vercel.com`; account plan and BAA eligibility must be checked in the dashboard.

These are not approvals to activate either provider. After written responses are available, Argus will assess them and present a specific decision for founder approval. The synthetic Preview test also requires fresh explicit approval. No spend, upgrade, provider activation or Production deployment is authorised.



## Vercel deployment quota diagnosis — 4 December 2026, 15:45 WAT

Vercel returned **100 deployment records in the preceding 24 hours**, matching the documented Hobby allowance of 100 deployments per day. The oldest record in that rolling window was created at **10:15:05 UTC on 4 December** (11:15:05 WAT). The last-hour query returned only 4 deployments, below the documented 32 builds/hour limit. No deployment is currently stuck in BUILDING. Official limit: https://vercel.com/docs/limits

**Expected earliest recovery:** approximately **11:15 WAT on 5 December 2026**, when the oldest deployment reaches 24 hours. This should release the first deployment slot; capacity returns gradually as older records age out. This is an estimate because Vercel does not expose the exact quota reset timestamp in the project API.

Do not trigger more deployment attempts. After the first slot should have returned, make one controlled Preview deployment of the latest validated commit. If still blocked, escalate to Vercel support rather than repeatedly retrying or upgrading without founder approval.



## 30. Shared sensitive-context screening — 5 December 2026

A code review found that the meal-understanding endpoint and full Cooking-assistance endpoint used different sensitive-context screening rules. The former had a narrower pattern and could accept medical/care-context phrases that the latter rejected.

**Change:** Added a shared `containsSensitiveCookingContext` helper and focused tests. Both endpoints now use the same broader screening patterns for medical conditions, symptoms, diagnoses, treatment, clinician/care context, medication, allergies/intolerances, pregnancy/breastfeeding and dietary restrictions. Ordinary meal descriptions remain allowed by the helper tests. This is a targeted text filter, not comprehensive detection of sensitive health information.

**Implementation:** Commit `32b246e09076c3d34792cd6e5fe0bc55e684be57` on `feat/ahuva-kitchen-studio-completion`; four files changed in one commit.

**Verification:** GitHub Actions run #332 (`47510022092`) was in progress at the time of this entry. Await exact-head completion before claiming CI success. No local test run is claimed. No Preview was requested; Preview is deferred to a major integrated milestone.

**Governance:** Both DeepSeek gates and the client enable flag remain false. No provider request, migration, data import, Production action, merge, release or spend occurred.

**Founder-confirmed cadence:** Batch related work; reduce small commits; commit coherent milestones; use Preview only at major checkpoints. Keep GitHub and Notion continuity records synchronised.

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


## 5 December 2026 — Gate B CNF import and Preview configuration

- Founder approved non-production Gate B owner-scoped persistence changes and import of CNF 2026 records passing existing source/quality checks. Production Supabase remained untouched.
- CNF import workflow [#47513953790](https://github.com/Babatunmise/persifix/actions/runs/47513953790) succeeded: 5,993 foods and 38,887 nutrient records across protein, total fat, energy, dietary fibre, potassium, sodium and saturated fat. Unit normalisation was corrected after the initial failure on source unit label “Gram”.
- Provenance classes imported: external reference 27,465; analytical 5,366; calculated 3,424; calculated from recipe 1,104; literature-derived 737; imputed 594; label-declared 190; regulatory-adjusted 7. Blocked source classes excluded; no duplicate groups found.
- Gate B persistence schema and owner-scoped RLS/write paths are applied. UI save/resume and Saved Meals session RPCs are present; Pantry API/RPCs are present. No authenticated save/recovery acceptance test yet.
- Implementation commit [05e40aced57e83028a214f4e0d871fd5c4912600](https://github.com/Babatunmise/persifix/commit/05e40aced57e83028a214f4e0d871fd5c4912600). PR #17 remains open/draft/unmerged. GitHub Actions PR run [#47513957831](https://github.com/Babatunmise/persifix/actions/runs/47513957831) passed unified Ahuva checks.
- Latest Git-linked Preview reached READY: https://persifix-apz3nefo2-babatunmises-projects.vercel.app, deployment `dpl_5JnY6pgi25TdoCv8zfCYkfsbupUG`. This is not authenticated product acceptance.
- Branch Preview AI gates/client flag are true; project-level encrypted Preview DeepSeek key exists. No authenticated DeepSeek request is verified; Production remains off.
- Outstanding: deterministic Pot Math is not connected to UI/API; portions and aliases are empty; 2,681 foods lack explicit preparation state; household measures cannot be converted without verified portion records; Pantry/Grocery/Saved Meals full integration and end-to-end acceptance remain incomplete.
- Supabase advisor notes: `private.api_rate_limits` has RLS enabled and no policies (deny-all); leaked-password protection is disabled. No Auth security setting was changed.


## 5 December 2026 — Cooking nutrition endpoints connected

- Added authenticated, rate-limited `GET /api/kitchen/food-search` and `POST /api/kitchen/nutrition/calculate` routes. The existing Cooking UI's food selection and nutrition controls now have backend endpoints.
- Food search only returns verified records with approved source storage/redistribution status and the explicitly selected preparation state. Candidate selection remains user-confirmed; no silent fuzzy matching.
- Nutrition route loads approved provenance-backed records under the user's Supabase session/RLS and calls deterministic Pot Math. Supports explicit mass units g/kg/mg/oz/lb only; volume/count/serving-to-mass inference is blocked. Missing nutrient values remain incomplete.
- Latest commit [d5d5e124667412b42aa05bf7f1d3ca8982ae98e6](https://github.com/Babatunmise/persifix/commit/d5d5e124667412b42aa05bf7f1d3ca8982ae98e6). GitHub Actions [#47515161700](https://github.com/Babatunmise/persifix/actions/runs/47515161700) passed 142 tests, lint, TypeScript and full Next.js build.
- Latest Vercel Preview reached READY: https://persifix-dql589qe6-babatunmises-projects.vercel.app, deployment `dpl_88t5nX6aNf1GY1dtRhutBTXqqdbh`.
- Earlier build failure on commit `537b192e757f19a0798954411227abc2cc16d77e` due TypeScript narrowing was corrected in current commit; retain as caught-and-corrected history.
- CNF source data remains 5,993 foods and 38,887 nutrient records. 3,312 foods have explicit preparation state; 2,681 remain unknown. Portion and alias tables are empty, so household measures and global aliases are not supported yet.
- No authenticated end-to-end user journey or successful DeepSeek request has been verified. Preview AI flags are true only for the authorised implementation branch; production remains off.


## 5 December 2026 — Pantry, Grocery List, Saved Meals reuse and owner-grant hardening

- Added an authenticated Grocery List API and UI. Users can add/list/remove items and mark a purchase; the owner-scoped RPC creates a user-confirmed Pantry record. No brand, price, stock or store-availability claims are made.
- Added **Use this meal** to Saved Meals. The authenticated session endpoint now loads a saved recipe by ID and owner; Cooking validates the saved preparation snapshot and starts a new session without overwriting the original saved meal.
- Hardened Gate B Grocery access: revoked anonymous table privileges and anonymous execution of `ahuva_complete_grocery_item(uuid)`; authenticated CRUD/EXECUTE remains subject to owner RLS. Verified the resulting table grants, function privileges and policies. Production was not changed.
- Implementation commits: [5e50fcdfd16997f83cb691715662ba436c226378](https://github.com/Babatunmise/persifix/commit/5e50fcdfd16997f83cb691715662ba436c226378) (Grocery List), [a2c679875b08edd393bbfe903a44c41dfe8d61b2](https://github.com/Babatunmise/persifix/commit/a2c679875b08edd393bbfe903a44c41dfe8d61b2) (anonymous privilege hardening), [0b9ba8705ac62db490a4ad84ea6563f535a0d6d3](https://github.com/Babatunmise/persifix/commit/0b9ba8705ac62db490a4ad84ea6563f535a0d6d3) (Saved Meals reuse).
- Gate B schema migration and privilege changes are applied. Grocery, Pantry, Saved Meals and Cooking-session tables remain empty; no authenticated workflow has yet been exercised.
- GitHub Actions [#47515817081](https://github.com/Babatunmise/persifix/actions/runs/47515817081) passed 142 tests, lint, TypeScript and full Next.js build.
- Vercel Preview for commit 0b9ba870 is READY: https://persifix-29r8c56dq-babatunmises-projects.vercel.app (deployment `dpl_DQoJYVycjBFhQoTTLCwBjR8ZGZ7N`).
- PR #17 remains open/draft/unmerged. Preview AI flags are true only on the authorised implementation branch; the encrypted project-level Preview DeepSeek key remains configured and was not decrypted.
- No authenticated DeepSeek request is verified. The next acceptance step must cover AI interpretation, deterministic nutrition, saving/reuse/recovery and grocery-to-Pantry with ordinary synthetic cooking data only.


## 5 December 2026 — Kitchen Studio Pantry, Grocery List and Saved Meals

- Added Gate B `ahuva_grocery_items` table, owner RLS, authenticated CRUD route/UI and `ahuva_complete_grocery_item` SECURITY INVOKER RPC. Marking a grocery item purchased adds it to the user's Pantry in one transaction. Gate B table, policies, grants and RPC verified present.
- Pantry has basic owner-scoped add/remove UI/API. Grocery currently is a list, not full Grocery Intelligence (no prices, stock, brand/product or nutrition-aware basket comparison).
- Saved Meals now includes “Use this meal in Cooking”. The authenticated, rate-limited session API returns only the current user's saved recipe; Cooking validates/normalises the snapshot, loads it as a new editable session, clears stale AI/nutrition state and preserves the original.
- Ahuva CI run [#47515977261](https://github.com/Babatunmise/persifix/actions/runs/47515977261) passed on app commit `b531aa39396062d7d0208a5c67ce83862c38b135`. Latest branch head [b8d415bda3e2cccfe308731f97c6c6c799065b0e](https://github.com/Babatunmise/persifix/commit/b8d415bda3e2cccfe308731f97c6c6c799065b0e) has a profiling-script-only change; its Vercel Preview is READY at https://persifix-kt50xhsha-babatunmises-projects.vercel.app, deployment `dpl_G1Sy7EuyDK1PB2t7PUo7EcjZeCT3`.
- No authenticated end-to-end user journey or successful DeepSeek request is verified. Preview AI flags remain branch-scoped; Production remains off.
- CNF measure profile attempt: 21,207 User-defined, 7,193 Refuse and 1,468 Yield rows. Measure Name header mapping unresolved in first run; zero portions imported. Dynamic header mapping added to profile script but not yet successfully rerun. Only User-defined measures may be imported; Refuse and Yield excluded. Official guide: https://publications.gc.ca/collections/collection_2026/sc-hc/H164-189-1-2026-eng.pdf (pp. 16–19).
- CNF alternate descriptions: 1,384 English and 2,259 French records, not imported. Preserve source region/language and require user confirmation before using aliases.

## 15 December 2026 — Lean reshape foundation approved

The founder approved the high-level information architecture that will anchor the Sanctos reshape. This is a product-structure decision, not a detailed feature specification or engineering authorisation.

### Approved structure

- **Home:** a simple, welcoming entry point and personal overview, surfacing useful next steps without dashboard clutter.
- **My Sanctos:** one connected personal heart-health experience with four capability groups:
  - **Ahuva:** food, meals, nutrition and practical healthier-eating support.
  - **Mind:** stress, emotional wellbeing, sleep, restoration and everyday mind–heart wellbeing.
  - **Body:** movement, exercise, cardiovascular fitness and physical wellbeing.
  - **Essentials:** blood pressure, cholesterol, medication/substance safety, relevant health records, monitoring and necessary clinical navigation.
- **Learn:** accessible, evidence-based education about cardiovascular health, prevention and everyday wellbeing.
- **Caregiver:** focused support for people caring for another person, with transparent, permission-based and revocable access.

### Design and governance implications

- Treat Sanctos as one coherent companion, not four separate apps or disconnected tools.
- Keep Home simple and action-oriented.
- Let Learn and Caregiver complement the core My Sanctos experience without becoming oversized standalone products.
- Preserve clinical safety, privacy, security, accessibility and global adaptability.
- Audit existing implementation against the new structure before deciding what to retain, simplify, defer or remove.
- The exact launch feature list, user journeys, caregiver permission model, data map, architecture, providers, costs and acceptance criteria remain open for deliberate review.
- The founder's intended target is to complete the lean build within two weeks after exams. This is a planning target, not permission to bypass testing or safety gates.
- No code, database, provider, billing, deployment or production setting was changed as part of recording this decision.

### Documentation alignment

The same foundation is recorded at the top of the Master Product & Engineering Handover and in the current continuation prompt. The Product Directory README points contributors to this decision. Older technical and implementation records remain historical until revalidated.


---

## Current founder-approved Ahuva Kitchen Studio direction — 27 December 2026

**Governing decision:** Kitchen Studio is now a personalised cardiovascular nutrition intelligence workspace, not a cooking-process assistant. Ahuva explains each ingredient's nutritional composition and cardiovascular relevance, provides verified standard household reference quantities and estimated nutrient values, identifies cumulative interactions (such as sodium from salt plus seasoning), compares the meal with relevant user-stated personal goals/requirements, aggregates the complete meal and gives a balanced verdict with optional advice. The user remains in control; Ahuva informs, explains, evaluates and advises.

**Critical architecture boundary:** DeepSeek handles free-text understanding, ingredient candidate identification, material clarifications and explanation. Verified food-composition records, food-specific household conversions, nutrient calculations, personal requirement rules, ingredient aggregation and safety logic must be deterministic, traceable and evidence-based. Standard measures are references, not universal safe portions. Distinguish dry/cooked state and disclose uncertainty. Never infer weight loss from BMI alone or turn daily limits into per-meal limits.

**Status:** Product direction founder-approved. Implementation and reuse of existing nutrition data, household conversions, calculations, personalisation and DeepSeek contracts are not yet verified against this direction. Next step is an audit and reuse/gap matrix before code changes. No provider activation, migration, external data processing, spending, merge, deployment or release is authorised by this decision.

**Canonical records:** [Sanctos Master Product & Engineering Handover](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/SANCTOS_MASTER_PRODUCT_AND_ENGINEERING_HANDOVER.md); [Kitchen Studio Decision Addendum](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/AHUVA_KITCHEN_STUDIO_DECISION_ADDENDUM_2026-12-19.md); [Cooking Experience Spec](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/COOKING_EXPERIENCE_SPEC.md); [Kitchen Studio Acceptance Checklist](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/KITCHEN_STUDIO_ACCEPTANCE_AND_EXECUTION_CHECKLIST.md); [AI Foundation Implementation Plan](https://github.com/Babatunmise/persifix/blob/feature/ahuva-ai-foundation-v1/PRODUCT_DIRECTORY/AHUVA_AI_FOUNDATION_IMPLEMENTATION_PLAN.md); [AI Contract and Safety Spec](https://github.com/Babatunmise/persifix/blob/feature/ahuva-ai-foundation-v1/PRODUCT_DIRECTORY/AHUVA_COOKING_AI_CONTRACT_AND_SAFETY_SPEC.md).

Incoming engineering work must read these current records and treat the 27 December decision as superseding earlier cooking-workflow direction. Do not assume prior implementation or acceptance criteria still apply without mapping them to the new experience.
