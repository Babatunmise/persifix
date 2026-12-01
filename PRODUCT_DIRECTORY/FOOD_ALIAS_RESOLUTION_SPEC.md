# Ahuva — Global Food Alias Resolution Foundation

**Status:** Implemented as a source-agnostic, non-persistent validation module on an isolated draft branch.  
**Scope:** Deterministic matching of explicitly reviewed names to internal food identities.  
**Not included:** Catalogue ingestion, ontology import, fuzzy matching, transliteration, AI resolution, automatic selection, persistence or nutrient calculations.

## Rules

- A label is eligible only when its alias record has an explicit language, target identity, semantic relation and verification status.
- Only aliases marked both `exact` and `verified` can produce a proposal.
- Broad, narrow, related, unknown, unreviewed and rejected aliases never produce a match.
- Language and region filters are exact when supplied; no locale is silently substituted.
- Normalisation is limited to Unicode NFKC, surrounding/duplicate whitespace and case. Accents, punctuation, word order and transliteration are preserved.
- Conflicting exact aliases targeting different food identities are blocked as ambiguous.
- A proposal is not a match. The user must explicitly confirm the proposed internal food identity.
- The resolver never generates aliases, spelling corrections, translations, transliterations, variants or preparation states.
- Ingredient variants remain distinct identities and must carry an explicit base identity and descriptor under the existing food-identity contract.
- Ingredient-level preparation state remains separate from lexical identity and is still required by source-backed food-record matching.

## Implementation

- `src/lib/ahuva/food-alias-resolution.mjs` provides alias validation, exact proposal and explicit confirmation.
- `src/lib/ahuva/food-alias-resolution.test.mjs` covers locale scope, Unicode handling, non-exact synonym semantics, ambiguity, unreviewed aliases and confirmation.
- The module is not connected to the UI, a food dataset or a database.

## Governance

This foundation does not approve FoodOn or any composition dataset for ingestion or commercial use. Existing source licensing, global coverage, clinical review, external-AI, privacy, database, merge and production gates remain unchanged.

## Validation

The Ahuva validation workflow includes `food-alias-resolution.mjs` in the ESLint target list. The test suite discovers this module's tests through the existing `src/lib/ahuva/*.test.mjs` pattern. The initial validation run passed all 79 Ahuva tests, TypeScript, application build and dependency audit (zero vulnerabilities); lint coverage for this new module is being run on the updated workflow revision.


## Validation update — 1 December 2026

The updated Ahuva validation workflow passed GitHub Actions run [46733344804](https://github.com/Babatunmise/persifix/actions/runs/46733344804): 79 Ahuva tests, ESLint (including this resolver), TypeScript, full application build, and npm audit with zero vulnerabilities. This confirms code-level validation only; the resolver is not connected to the user-facing Cooking journey, a catalogue, or persistence.
