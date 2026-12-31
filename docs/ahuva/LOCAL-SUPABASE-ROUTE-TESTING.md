# Local Supabase route testing

**Purpose:** Run the Ahuva food-search and meal-intelligence APIs against a local Supabase Auth, PostgREST and PostgreSQL stack. This is a local development/test environment only; it does not connect to a hosted project.

## Requirements

- Docker
- Supabase CLI 3.8.0 or compatible
- Node.js 22 and npm dependencies installed
- PostgreSQL client `psql`

The repository's `supabase/config.jsonc` enables local anonymous sign-in and keeps automatic migration replay disabled. This is intentional: the repository does not contain the full historical Sanctos core schema. The test fixture must be applied before the recovered HEP-002 migrations.

## Start the local stack

From the repository root:

```bash
supabase start
supabase status -o env > /tmp/supabase-local.env
set -a
. /tmp/supabase-local.env
set +a
```

Apply the minimal CI/local fixture, then replay the committed migrations:

```bash
psql "$DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/fixtures/sanctos-core-schema.sql
supabase migration up
```

The fixture creates only the pre-existing Sanctos relations required by the HEP-002 migrations. It is not a production schema dump and must never be applied to a hosted Supabase project.

## Import the reviewed CNF sample

Download the official Health Canada CNF 2026 archive and verify its SHA-256 against the recorded checksum before extracting it. Then prepare an idempotent staging seed:

```bash
mkdir -p cnf-data
unzip -q cnf_fcen_all-files-data_2026.zip -d cnf-data
node scripts/ahuva/import-cnf-staging.mjs \
  cnf-data \
  data/ahuva/cnf-2026-launch-mappings.json \
  cnf-local-seed.sql \
  cnf-local-report.json \
  <verified-archive-sha256>
psql "$DB_URL" -v ON_ERROR_STOP=1 -f cnf-local-seed.sql
```

The current reviewed mapping set imports 27 foods and 216 nutrient observations. All values remain on the source's per-100 g edible basis. CNF has no confidence-class field; observations are marked `unrated`.

## Run the HTTP route test

In the same shell session, export the local API URL and anon key from the Supabase status file:

```bash
export NEXT_PUBLIC_SUPABASE_URL="$API_URL"
export NEXT_PUBLIC_SUPABASE_ANON_KEY="$ANON_KEY"
export AHUVA_APP_URL="http://127.0.0.1:3000"
npm run dev -- --hostname 127.0.0.1 --port 3000
```

In another terminal:

```bash
node scripts/ahuva/test-food-composition-routes.mjs
```

The test signs in anonymously and exercises:
- exact white-rice cooked matching;
- ambiguity protection for generic rice;
- specific table-salt matching;
- source-backed carbohydrate, protein and sodium references;
- original food-source provenance and unrated confidence;
- the no-quantity path, which must not produce meal totals.

Stop the local stack when finished:

```bash
supabase stop
```

## Safety boundary

- Never pass a hosted project reference or remote flag to these local commands.
- Do not link this test directory to Production.
- Do not apply `sanctos-core-schema.sql` to a hosted database.
- The local config's anonymous sign-in setting does not change Production Auth.
- Production migration, Auth, AI, payment, domain and deployment changes remain separately approval-gated.
