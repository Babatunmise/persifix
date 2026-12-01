# Ahuva — Explicit Ingredient-to-Food-Record Matching

**Status:** Implemented as a source-agnostic validation contract on the isolated feature branch (1 December 2026).  
**Scope:** Validate a proposed ingredient identity link to a source-backed food-composition record.  
**No catalogue search, dataset ingestion, persistence, or UI matching is included.**

## Purpose

Ahuva must never treat a similar food name as proof that two records are equivalent. Ingredient identity and source food-record identity are separate. A proposed link must preserve the selected record, its preparation state, and complete source provenance.

## Matching contract

`validateFoodRecordMatch` accepts:
- A validated ingredient identity (not a dish identity).
- One candidate food-composition record with food ID/name and explicit preparation state.
- A preparation state explicitly supplied for this ingredient use.
- Explicit user confirmation of the proposed match.
- Source ID, version, licence, attribution, and commercial-use approval.

The match is blocked when:
- The user has not confirmed the proposed record.
- The preparation state is missing, unsupported, or differs from the candidate record.
- Source provenance is incomplete or commercial use is not explicitly approved.
- A catalogue identity's source ID, record ID, or version does not exactly match.

The validator does not perform fuzzy matching, rank alternatives, substitute records, infer preparation state, or approve a dataset. It preserves the exact identity, record, state, and source details in the accepted match.

## Important boundary

Preparation state for nutrient matching belongs to the ingredient use, not merely to the dish as a whole. A single dish can contain ingredients in different states. Therefore a dish-level state must not be copied to every ingredient. The current Short-term Cooking UI does not yet collect ingredient-level preparation state or offer source-backed record matching; those remain explicit follow-up work once an approved catalogue exists.

## Validation

Automated tests cover explicit confirmation, exact preparation-state matching, commercial-use approval, catalogue source/record/version identity, and rejection of dish identities. This is a domain contract only; it does not enable user-facing nutrition calculations or Guidance.


## Ingredient-level preparation state capture — 1 December 2026

- Each ingredient use may now carry its own explicit preparation state: `raw`, `cooked`, `processed`, or `prepared`.
- The Short-term Cooking UI offers a neutral “Preparation state (not specified)” default. Ahuva does not select a state on the user's behalf.
- State is stored on the ingredient use, not on the shared ingredient identity. The same ingredient can be raw in one dish and cooked in another.
- Leaving the state unspecified does not block ordinary meal-detail review. It does block source-backed food-record matching and nutrient calculation.
- Unsupported states are rejected. Changing a state invalidates the current review.
- No state is inferred from the dish name, recipe description, or another ingredient.
