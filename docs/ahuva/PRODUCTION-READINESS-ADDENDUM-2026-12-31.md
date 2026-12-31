# Production Readiness Addendum — 31 December 2026

**Applies to:** PR #22 — [Ahuva Kitchen Studio production release candidate](https://github.com/Babatunmise/persifix/pull/22)  
**Latest code head validated:** `b943286f479bf68eecd483f1efcba0990d96f2cf`  
**Branch:** `release/ahuva-getsanctos-2026-12-31`  
**Status:** Branch-only food-composition foundation implemented and validated. No Production changes made.

This addendum supersedes earlier commit references and records fresh checks after the initial readiness document was written.

## 1. Candidate status and CI

- PR #22 remains **open, draft, unmerged and mergeable**.
- Latest validated code head: `b943286f479bf68eecd483f1efcba0990d96f2cf`. Subsequent documentation commits do not change application code.
- Ahuva Production Release Candidate Validation — run #200: **success**.
- HEP-002 validation — run #334: **success**.
- Validation included 306 Ahuva unit tests, 10 focused CNF importer tests, ESLint, TypeScript, Next.js production build, dependency audit, isolated PostgreSQL import/RLS tests and local Supabase Auth/PostgREST HTTP route integration.
- These checks validate branch code and disposable local/CI environments; they do not constitute Production acceptance.

## 2. Vercel re-verification

Project `persifix` remains the connected Vercel project.

- Latest inspected Production deployments still point to `main`, commit `cf9cb766d5f35ef3b6d4120cf7a297ea4a167ecd`.
- A deployment record exists for the release branch, but its target is not Production. It is not being used as the release destination or as a substitute for the canonical site.
- Both `getsanctos.com` and `www.getsanctos.com` are verified.
- Redirect remains reversed: apex `getsanctos.com` → `www.getsanctos.com` (308). Desired: `www.getsanctos.com` → apex.
- Production environment inventory:
  - `NEXT_PUBLIC_SANCTOS_AHUVA_COOKING_AI_ENABLED=true`
  - `SANCTOS_EXTERNAL_AI_APPROVED=false`
  - `SANCTOS_AHUVA_COOKING_AI_PRODUCTION_APPROVED=false`
  - No Production-scoped `DEEPSEEK_API_KEY` was found.
  - No Production-scoped `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` was found.
  - DeepSeek keys found in the inventory are Preview-scoped only. Secret values were not read.

**Implication:** Production UI flag alone does not activate AI. The two server-side approvals remain off, and the required Production provider key/configuration is absent.

## 3. Supabase Production re-verification

Project `sanctoss` (`hvraudfhafyjuhuvyasq`) is `ACTIVE_HEALTHY`, PostgreSQL 17.

- Migration history still contains only the nine HEP-002 migrations.
- The public schema still contains only the existing Sanctos tables; no Ahuva assessment/history, subscription, or food-composition tables are present.
- A full-schema table inventory also found no Ahuva food catalogue or nutrient-observation tables.
- Leaked-password protection remains disabled according to the Security Advisor.
- Advisor findings also include one private rate-limit table with RLS enabled and no policies (informational; review in context), eight unindexed foreign-key findings, and twenty RLS init-plan warnings.

**Implication:** Do not deploy the release candidate against the current Production database. The two Ahuva migrations and a reviewed food-data provisioning plan remain prerequisites. Auth, SMTP, redirect allow-list and abuse-protection configuration still require verification.

## 4. Domain and release gate

The canonical-domain redirect has not been corrected. No Vercel domain settings, Production environment variables, Supabase settings or schema, AI approvals, payment settings, or Production deployment were changed during this audit.

## 5. Current decision state

- **Completed:** branch-only catalogue schema; official CNF archive inspection/checksum; 27 exact food-code/description/preparation mappings; 27 foods and 216 nutrient observations imported in isolated staging; zero rejected nutrient rows; source provenance/unit preservation; all nine HEP-002 migration files restored; food-search/meal-intelligence schema alignment; preparation-aware matching; carbohydrate and unrated-confidence presentation; local Supabase Auth/PostgREST route integration; application and HEP-002 CI.
- **Active:** founder acceptance of the actual Ahuva experience and closure of Production release gates.
- **Not approved:** merge, Production deployment, Production migrations/configuration, domain correction, Production AI activation, or payment activation.

The Production and domain findings in sections 2–4 are from the preceding read-only audit. This continuation did not change or reconfigure those services. Preserve the draft PR and keep `getsanctos.com` as the only intended public release destination.

## 6. Food-composition foundation and actual staging import

### Catalogue schema

Migration `supabase/migrations/20261231220000_ahuva_food_composition_catalogue.sql` adds:
- `ahuva_nutrition_sources`
- `ahuva_foods`
- `ahuva_nutrients`
- `ahuva_food_nutrition`

The migration records licence, attribution, jurisdiction, version and permissions; enforces explicit preparation states and source-record consistency; preserves original food-source descriptions and original nutrient unit labels; and applies read-only authenticated RLS policies. Anonymous reads and direct client writes are denied.

It registers USDA FoodData Central Foundation Foods 2026-10 (CC0 1.0) and Health Canada's CNF 2026 (commercial and non-commercial use permitted with attribution; nutrient values must not be modified). The schema migration registers the source manifests with imports pending and seeds eight nutrient definitions. It does not seed food records. The CNF staging import script marks the CNF source completed only inside the disposable CI PostgreSQL database after the 27 mapped records are inserted.

### Actual source archive

The official CNF 2026 ZIP was downloaded in GitHub Actions and checksum-verified:
- 5,993 food records.
- 565,409 nutrient observations.
- 173 nutrient definitions.
- 21 nutrient-source descriptions.
- 29,868 food-specific measure-weight conversions.
- SHA-256: `f5faad8977ee6bbdd9d69c8649077cacd87d8658ad200509a4047db1e29edcdd`.

### Mapping and import

Added:
- `data/ahuva/cnf-2026-launch-mappings.json`: 27 explicit mappings with exact source code, exact English source description, canonical identity and preparation state.
- `scripts/ahuva/cnf-csv-import.mjs`: relational parser and provenance-preserving record adapter.
- `scripts/ahuva/import-cnf-staging.mjs`: validates the reviewed mappings against the actual archive, generates an idempotent SQL seed and writes an import report.
- CI download, checksum verification, isolated PostgreSQL import and RLS integration tests.

Actual staging result:
- **27/27 food records** imported and verified.
- **189 nutrient observations** imported (seven supported nutrients for each food).
- **0 rejected nutrient rows**.
- **0 failed food mappings**.
- Exact food names, source-food origin descriptions, preparation states and original unit labels retained.
- All observations remain per 100 g edible portion; nutrient values are copied without conversion or rounding.
- The staging test verifies authenticated read-only access, source completion state, canonical unit mapping, source provenance and the exact field set consumed by the food-search/meal-intelligence API queries.
- CNF does not publish a confidence-class field. All imported observations are marked `unrated`; the UI displays them with a transparent “not rated” label rather than inventing a high/moderate rating.
- Total carbohydrate (CNF nutrient code 205) is included alongside protein, total fat, energy, fibre, potassium, sodium and saturated fat.

Coverage includes white/brown rice, kidney/black/yardlong beans and cowpeas, chicken breast/thigh, tomato, onion, garlic, palm/canola/olive oils, table salt, black pepper and cayenne pepper. Distinct raw/dry and cooked source records remain distinct. Generic ingredient labels must not be silently substituted with a specific variety or oil.

### Validation on code head `b943286f479bf68eecd483f1efcba0990d96f2cf`

- Ahuva unit tests: **306 passed**.
- Focused CNF importer tests: **10 passed**.
- ESLint: **success**.
- TypeScript: **success**.
- Next.js production build: **success**.
- High-severity dependency audit: **success**.
- Isolated PostgreSQL assessment/trial/RLS tests: **success**.
- Isolated PostgreSQL food-composition migration and permissions tests: **success**.
- Actual CNF archive download, checksum, staging import and 27-food/216-observation integration tests: **success**.
- Exact food-search/meal-intelligence query-schema integration test: **success**.
- Ahuva Production Release Candidate Validation run #200: **success**.
- HEP-002 validation run #334: **success**.
- Local Supabase Auth/PostgREST HTTP route integration: **success**.

These checks use a disposable local Supabase stack in GitHub Actions. They exercise real local Auth and PostgREST routes without creating or modifying a hosted staging project. They do not constitute Production acceptance or browser-level founder acceptance.

### Migration-history recovery and local environment

- Production migration history contains nine HEP-002 migrations. The repository previously contained only the final migration.
- The eight missing migrations were recovered from the existing Production `supabase_migrations.schema_migrations` statement records and restored to the release branch in their original version order. This was a read-only Production inspection; no migration was applied to Production.
- The branch now contains all nine HEP-002 migrations followed by the three Ahuva migrations.
- Supabase CLI 3.8.0 starts the local Auth, PostgREST and PostgreSQL stack in CI. A minimal local-only Sanctos schema fixture supplies the pre-existing tables required by HEP-002; it is explicitly not a Production schema dump.
- The existing hosted `ahuva-gate-b-disposable` project was not reused because it contains existing assessment records and legacy schema. No new hosted project was created.
- Local HTTP tests verify anonymous sign-in, exact cooked white-rice matching, ambiguity protection for generic rice, exact table-salt matching, eight nutrient references, source provenance, unrated confidence and the no-quantity/no-meal-totals behaviour.

### Still outstanding

- Founder-facing end-to-end acceptance and browser-level review of the complete Ahuva experience.
- Production Supabase migration/auth/email configuration and security review.
- Production AI provider approval and credentials.
- Canonical domain correction, payment readiness and deployment approval.
- Optional later expansion through the USDA Foundation Foods adapter and an African food-composition supplement. Do not expand data scope before validating the current lean experience.

No food records have been imported into Production. The catalogue migration has not been applied to the Production Supabase project.
