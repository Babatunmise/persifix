# Production Readiness Addendum — 31 December 2026

**Applies to:** PR #22 — [Ahuva Kitchen Studio production release candidate](https://github.com/Babatunmise/persifix/pull/22)  
**Current PR head at audit:** `d9fdbb9094f086695ac3d4d56861f14ea7d5dd39`  
**Branch:** `release/ahuva-getsanctos-2026-12-31`  
**Status:** Read-only re-verification. No Production changes made.

This addendum supersedes earlier commit references and records fresh checks after the initial readiness document was written.

## 1. Candidate status and CI

- PR #22 remains **open, draft, unmerged and mergeable**.
- Current PR head: `d9fdbb9094f086695ac3d4d56861f14ea7d5dd39`.
- Current PR size: 106 changed files; 11,765 additions; 1,645 deletions.
- Latest checks on this exact head:
  - Ahuva Production Release Candidate Validation — run #30: **success**.
  - HEP-002 validation — run #249: **success**.
- No unresolved inline review threads were returned.
- The latest automated checks support candidate code readiness only; they do not constitute Production acceptance.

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

- **Completed:** fresh read-only re-verification; exact-head CI success confirmed.
- **Active:** Production readiness.
- **Not approved:** merge, Production deployment, Production migrations/configuration, domain correction, Production AI activation, or payment activation.

Next engineering focus: prepare the source-backed food catalogue and the Production Supabase/auth configuration as reviewable, non-applied release materials. Preserve the current draft PR and keep `getsanctos.com` as the only intended public release destination.
