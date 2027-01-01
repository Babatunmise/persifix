# Ahuva Kitchen Studio — Production Readiness Record

**Audit date:** 31 December 2026  
**Release candidate:** `release/ahuva-getsanctos-2026-12-31`  
**Candidate commit audited:** `d27710ee09d9936c4a7120c4c692fab81f5e5e84`  
**Pull request:** [#22 — Draft: Ahuva Kitchen Studio production release candidate](https://github.com/Babatunmise/persifix/pull/22)  
**Status:** Candidate code validation passed; Production release is not ready and has not been authorised.

This record captures the latest verified release state. It does not authorise a merge, deployment, Production database/configuration change, payment activation, or external AI activation.

## 1. Product and launch decisions

The initial public experience opens directly into Ahuva Kitchen Studio on `https://getsanctos.com`.

Launch scope:
- Cooking assessment only. Eating Out, pantry, grocery intelligence, saved preparations and long-term cooking are excluded.
- The experience explains the meal, ingredient contributions and cardiovascular relevance, the bigger picture, and meaningful optional improvements.
- Users retain control of their food choices. Suggestions are optional, not commands.
- No mandatory ingredient quantities, portion calculations, or food-record forms.
- Ask only material clarification questions, together in one pass. Skipping a question must not block a useful qualitative assessment.
- Never fabricate nutrient values or present reference values as actual meal totals. Source-backed nutrient information must retain food identity, preparation state, source, version, basis and confidence.
- Global audience. Regional data must be identified honestly; one country's database must not be presented as universal.

Commercial launch direction:
- Three free successful anonymous assessments.
- Thereafter, account creation and a US$5/month subscription are required.
- Trial usage increments only after a complete assessment is successfully delivered.
- Email/password identity; username optional.
- Payment integration and entitlement activation remain outstanding.

## 2. Code candidate and validation

PR #22 is open, draft, unmerged and mergeable. Its base is `main`; its audited head is `d27710ee09d9936c4a7120c4c692fab81f5e5e84`.

Verified on that head:
- 290 Ahuva unit tests passed.
- ESLint passed for the launch experience and supporting API routes.
- TypeScript check passed.
- Next.js production build passed.
- High-severity dependency audit passed.
- Isolated PostgreSQL tests passed for the three-assessment ceiling, account/subscription gate, persistence and row-level security.
- Existing HEP-002 validation passed.

GitHub Actions:
- Ahuva release validation PR run #27: success.
- HEP-002 validation PR run #246: success.

These checks validate code and isolated test infrastructure. They do not validate Production credentials, settings, data, email delivery, payments, or the live user journey.

## 3. Verified Production state

### Vercel

Project: `persifix` (`prj_ZGVPOjM0xhLVxiHtfSzsYZYk0kNt`).

- The latest Production deployments inspected still run `main` at `cf9cb766d5f35ef3b6d4120cf7a297ea4a167ecd`.
- The Ahuva candidate has not been promoted to Production.
- Both custom domains are verified.
- Current direction is wrong for the intended canonical URL: `getsanctos.com` redirects (308) to `www.getsanctos.com`; the desired direction is `www.getsanctos.com` to `getsanctos.com`.
- Production Vercel environment inventory currently exposes only three Ahuva-related variables: the public UI flag is `true`, while `SANCTOS_EXTERNAL_AI_APPROVED` and `SANCTOS_AHUVA_COOKING_AI_PRODUCTION_APPROVED` are both `false`.
- No Production `DEEPSEEK_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, or `NEXT_PUBLIC_SUPABASE_ANON_KEY` was found in the Vercel Production environment inventory. Existing DeepSeek and disposable Supabase variables are scoped to Preview branches.

**Release implication:** Do not deploy the candidate until the correct Production Supabase configuration and all required server-side settings are prepared and verified.

### Supabase

Production project: `sanctoss` (`hvraudfhafyjuhuvyasq`), status `ACTIVE_HEALTHY`, PostgreSQL 17.

- Production has only the nine existing HEP-002 migrations.
- The two Ahuva assessment/history migrations are not applied.
- The public schema currently contains the existing Sanctos tables; it does not contain the Ahuva assessment, subscription or food-composition tables required by the candidate.
- Food-composition tables and records are absent. Source-backed ingredient reference values therefore cannot be served by the current Production database.
- Supabase security advisor currently reports leaked-password protection disabled.
- The advisor also reports one private rate-limit table with RLS enabled and no policies; this is an informational finding for a private schema and should be reviewed in context.
- Performance findings include unindexed foreign keys and RLS init-plan warnings. These are not all launch blockers, but should be triaged rather than silently ignored.
- Anonymous sign-in, email/password auth, redirect allow-list, custom SMTP, CAPTCHA/abuse protection and email delivery have not yet been verified as configured for this release.

**Release implication:** Prepare and review migrations, auth configuration and security settings separately. Do not apply them to Production until the founder explicitly authorises that change.

## 4. Food-composition data: research findings

The application already has a source-aware food-composition contract and adapter boundary. The missing piece is an approved, populated Production dataset.

### Candidate sources

| Source | Verified characteristics | Commercial-use position | Ahuva use |
|---|---|---|---|
| USDA FoodData Central | API and downloadable food-composition data; multiple data types | Public domain / CC0 1.0 | Strong general-purpose base for supported records; retain data type and source record. |
| Canadian Nutrient File 2026 | Health Canada database; 5,993 foods; up to 173 nutrients; relational CSV files | Health Canada states commercial and non-commercial use is allowed; attribution required and nutrient values must not be modified | Useful additional reference source, not a universal global food table. |
| HealthyDiets4Africa 2025 | 196 foods across vegetables, fruits, seeds/nuts, roots/tubers; developed for foods consumed in eight African countries | Repository record identifies CC0 1.0 Universal | Promising African plant-food supplement; limited coverage and not a complete meal/ingredient database. |
| FAO/INFOODS Western Africa 2019 | Regional table includes Nigeria and eight other West African countries; broad regional food coverage | CC BY-NC-SA 3.0 IGO; commercial use requires permission | Do not import into the commercial product unless FAO grants the necessary commercial rights. |
| Nigeria Food Composition Table 2023 | Referenced as a source in the African database | Commercial reuse terms not yet verified | Investigate directly with the publisher before importing. |

Primary references:
- [USDA FoodData Central API guide and licence](https://fdc.nal.usda.gov/api-guide/)
- [Health Canada — Canadian Nutrient File](https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/nutrient-data/canadian-nutrient-file-about-us.html)
- [Canadian Nutrient File 2026 — Open Government Portal](https://open.canada.ca/data/en/dataset/1b6139bd-ed7e-4043-bc28-ff00e10f3109)
- [HealthyDiets4Africa 2025 dataset record and CC0 licence](https://jlupub.ub.uni-giessen.de/items/79f1670d-2396-492d-be5c-69e30a065c16)
- [FAO/INFOODS Western Africa 2019 dataset](https://www.fao.org/food-composition/tables-and-databases/detail/food-composition-tables/en)
- [FAO WAFCT 2019 copyright and commercial licensing terms](https://pnin.ins.ne/web/toolkits/formation-info-nutrition/1.3_Documents%20Formes%20et%20mesures/2019%20FAO%20tables%20composition.PDF)

### Data recommendation — proposal, not approved implementation

Use a multi-source, provenance-preserving catalogue rather than claiming one dataset is globally representative:
1. Evaluate USDA FoodData Central and CNF 2026 for the initial commercially reusable generic-food foundation.
2. Evaluate the CC0 HealthyDiets4Africa dataset as a limited African plant-food supplement.
3. Seek commercial permission for WAFCT 2019 if its West African coverage is needed.
4. Verify the commercial terms and data quality of Nigeria Food Composition Table 2023 before considering it.
5. Import only records whose source, licence, food identity, preparation state, nutrient basis, units, quality and attribution can be preserved and audited.

Do not combine records from different sources into an apparently single definitive value. Do not silently substitute a nearby food or preparation. Where no suitable verified record exists, show a qualitative explanation and clearly state that numerical reference data are unavailable.

## 5. Outstanding release gates

1. **Food data:** approve the source strategy, verify all reuse rights, map the initial useful ingredient set, and populate/test the source-aware schema.
2. **Supabase:** review and prepare the Ahuva migrations, auth settings, SMTP, redirect URLs, abuse protection and leaked-password protection. No Production changes yet.
3. **AI:** verify the intended Production DeepSeek credential privately, confirm provider/privacy terms and cost controls, then obtain explicit approval before enabling the Production server-side gates.
4. **Payments:** Paystack's official documentation confirms USD transactions are supported for Nigerian merchants, with a documented US$2 transaction minimum. The proposed US$5 monthly price is above that minimum. Nigerian merchants must have international payments enabled to accept international cards; eligibility is subject to Paystack review and activation. USD payouts require a Zenith Bank USD domiciliary account; otherwise use local-currency pricing/settlement. Paystack-managed monthly subscriptions support cards, but failed subscription charges are not automatically retried. The application must process signed events, update entitlements safely, handle failed/expired subscriptions and provide a recovery path. The documented Nigerian international USD card fee is currently 3.9%.

   Official references: [supported currencies](https://paystack.com/docs/v2/api/supported-currencies), [subscriptions](https://paystack.com/docs/payments/subscriptions/), [international payments activation](https://support.paystack.com/en/articles/2130690), [recurring charges](https://paystack.com/docs/payments/recurring-charges/), [transaction pricing](https://support.paystack.com/en/articles/2130306).

   **Still unverified for this merchant:** whether the founder's Paystack account is activated for international payments and USD, whether the required payout arrangement is available, and whether a live recurring plan can be created. Verify these in the merchant dashboard before implementing or activating live billing.
5. **Domain:** change the redirect direction so the apex is canonical and www redirects to it, after explicit approval.
6. **Release:** obtain explicit approval to merge PR #22 and deploy to Production. Then run live smoke tests for guest trials, account conversion, email verification/recovery, meal assessment, persistence and paywall behaviour.

## 6. Governance

- **Completed:** isolated release candidate assembled and automated validation passed.
- **Active:** Production readiness audit and data-source research.
- **Proposed:** multi-source food-composition strategy described above.
- **Not approved:** Production merge/deployment, database migrations, auth/SMTP changes, domain changes, Production AI activation, payment activation or any paid infrastructure upgrade.

The next work should remain focused on resolving the data and Production configuration gates. Do not expand scope into Eating Out or other Ahuva modules before the cooking release is launched and tested.
