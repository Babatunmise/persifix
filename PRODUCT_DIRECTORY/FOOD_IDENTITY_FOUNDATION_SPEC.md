# Ahuva — Food Identity and Preparation Foundation

**Status:** Implemented, tested and build-verified on the isolated feature branch (1 December 2026).  
**Scope:** Identity separation and ingredient-to-preparation relationships.  
**No dataset ingestion or database persistence is included.**

## 1. Purpose

Ahuva must distinguish the food itself from its variants, dishes, preparations, and ingredient uses. These are related records, not interchangeable labels.

## 2. Identity contract

A food identity is either an `ingredient` or a `dish`. It has a stable internal ID, canonical display name, and origin.

- `user_entered` identities can be created from what a person tells Ahuva; they do not require a third-party catalogue.
- `catalog` identities require a source ID, source record ID, and source version.
- Localised names can preserve different languages and regional terms without forcing one default locale.
- A variant retains its base food ID and a distinguishing descriptor. It must not be silently collapsed into the base food.

## 3. Preparation contract

A preparation is a distinct instance of a dish, linked by `dishId`. It has its own ID, name, and explicit state: raw, cooked, processed, or prepared.

The state is required; Ahuva must not silently apply raw-food composition to cooked food or infer an unspecified preparation state.

## 4. Ingredient-use contract

An ingredient use links one ingredient identity to one preparation. Its state is explicitly one of:
- `suggested` — Ahuva has proposed it; the user has not selected it.
- `selected` — the user selected it for the intended preparation.
- `used` — the user confirmed it was used in preparing that dish.

The `used` state means used in preparation; it does not mean the person consumed the food. Amount is optional. When an amount is supplied, it must have a positive finite value and an explicit unit. The validator does not infer missing amounts.

The same ingredient can be associated with multiple preparations through independent ingredient-use records. Selecting it for one preparation does not imply selection for another.

## 5. Current implementation

- `src/lib/ahuva/food-identity.mjs` validates food identities, preparations, and ingredient-use relationships.
- `src/lib/ahuva/food-identity.test.mjs` tests user-entered and catalogue-backed identities, multilingual labels, variants, preparation states, ingredient-use states, and optional quantities.
- The module is a pure validation foundation. It does not write to Supabase, retrieve catalogue data, or change the existing UI.
- GitHub Actions run `46718612986` passed the full 54-test Ahuva suite, ESLint, TypeScript and full application build.

## 6. Remaining work

- Connect validated identities to the Short-term Cooking workflow after the interaction and domain contracts are accepted.
- Define source adapters and evidence-backed identity resolution only after dataset rights and coverage decisions.
- Add reviewed global food fixtures and end-to-end tests.
- Preserve separate states for ingredient selection, actual preparation use, and actual food consumption across future records.

## 7. Short-term Cooking integration

The domain contract is now used by `src/lib/ahuva/cooking-session.mjs` and the Short-term Cooking final review action.

- Each dish/preparation label is validated as a user-entered dish identity.
- Each ingredient has a stable identity ID distinct from its ingredient-use ID.
- When the user explicitly shares an ingredient across preparations, the same ingredient identity is reused while each preparation retains a separate ingredient-use record.
- Intended ingredients are marked selected only. The session validator does not assert that ingredients were actually used or consumed.
- Free-text amount context is not converted into numeric mass.
- Explicit preparation state is not yet collected by the UI; no raw/cooked/processed/prepared state is inferred. This must be captured before food-composition records can be matched for calculation.

GitHub Actions run `46719717969` passed 62 tests, ESLint, TypeScript and full application build. Browser acceptance of this UI integration remains pending because Vercel rate-limited the latest Preview deployment.
