# Production Readiness Addendum — 31 December 2026

**Applies to:** PR #22 — [Ahuva Kitchen Studio production release candidate](https://github.com/Babatunmise/persifix/pull/22)  
**Current PR head at documentation update:** `b0e7b4f344701cf10a42cfc9fd42cee4d8fd1df3`  
**Branch:** `release/ahuva-getsanctos-2026-12-31`  
**Status:** Branch-only food-composition foundation implemented and validated. No Production changes made.

This addendum supersedes earlier commit references and records fresh checks after the initial readiness document was written.

## 1. Candidate status and CI

- PR #22 remains **open, draft, unmerged and mergeable**.
- Current PR head after the documentation update: `b0e7b4f344701cf10a42cfc9fd42cee4d8fd1df3`.
- Latest code head validated: `49a0c21318f90021681f6d0a15ba2e45cd24d19a`. The later commit updated documentation only.
- Current PR size: 112 changed files; 12,796 additions; 1,645 deletions.
- Successful validation on the latest code head:
  - Ahuva Production Release Candidate Validation — run #57: **success**.
  - HEP-002 validation — run #264: **success**.
- The automated checks validate the code and isolated database tests; they do not constitute Production acceptance.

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

- **Completed:** release candidate code validation; food-composition catalogue schema; CNF 2026 CSV import-preparation module; isolated SQL/RLS tests; source/licence research.
- **Active:** obtaining and reviewing source datasets, preparing explicit ingredient mappings, then staging-only import and live food-search verification.
- **Not approved:** merge, Production deployment, Production migrations/configuration, domain correction, Production AI activation, or payment activation.

The Production and domain findings in sections 2–4 are from the preceding read-only audit. This continuation did not change or reconfigure those services. Preserve the draft PR and keep `getsanctos.com` as the only intended public release destination.

## 6. Food-composition foundation added on the release branch

### Catalogue schema

Migration `supabase/migrations/20261231220000_ahuva_food_composition_catalogue.sql` adds:
- `ahuva_nutrition_sources`
- `ahuva_foods`
- `ahuva_nutrients`
- `ahuva_food_nutrition`

The migration records licence, attribution, jurisdiction, version and permissions; enforces explicit preparation states and source-record consistency; and applies read-only authenticated RLS policies. Anonymous reads and direct client writes are denied.

It registers USDA FoodData Central Foundation Foods 2026-10 (CC0 1.0) and Health Canada's CNF 2026 (commercial use permitted with attribution; nutrient values must not be modified). Both source manifests remain `import_status='pending'`. Seven nutrient definitions are seeded for the current launch search contract. No food or nutrient observations are seeded.

### CNF importer

Added `src/lib/ahuva/cnf-csv-import.mjs` and focused tests. The importer:
- parses the official CNF relational CSV structure;
- joins Food Name, Nutrient Amount, Nutrient Name, Nutrient Source and Food Source by their published codes;
- preserves nutrient values and source metadata;
- requires an explicit reviewed canonical identity and preparation state;
- rejects malformed rows, missing joins, unknown source descriptions and duplicate nutrient codes;
- prepares records only; it does not write to a database.

The implementation plan is recorded in `docs/ahuva/AHUVA-FOOD-COMPOSITION-IMPLEMENTATION-PLAN-2026-12-31.md`.

### Isolated validation

On code head `49a0c21318f90021681f6d0a15ba2e45cd24d19a`:
- Ahuva unit tests: **success**.
- Focused CNF importer tests: **success**.
- ESLint: **success**.
- TypeScript: **success**.
- Next.js production build: **success**.
- High-severity dependency audit: **success**.
- Isolated PostgreSQL Ahuva trial/history tests: **success**.
- Isolated PostgreSQL food-composition migration and RLS tests: **success**.
- HEP-002 validation: **success**.

### Still outstanding

- Download/checksum the official CNF archive and inspect the actual source files.
- Prepare and review explicit mappings for the launch ingredients and preparation states.
- Run a staging-only import, review its accepted/rejected report, and test the food-search route against real imported records.
- Inspect HealthyDiets4Africa workbook provenance and country coverage before any supplement import.
- Implement and test the USDA Foundation Foods adapter.

No data has been imported into Production. The catalogue migration has not been applied to the Production Supabase project.
