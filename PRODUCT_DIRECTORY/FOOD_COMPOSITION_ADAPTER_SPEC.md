# Ahuva — Food Composition Adapter Contract

**Status:** Source-agnostic adapter implemented, tested and build-verified on the isolated feature branch (1 December 2026).  
**Scope:** Convert an explicitly mapped, licensed source record into the canonical food-composition contract.  
**Not included:** Provider-specific API clients, bulk ingestion, database persistence, source approval, or clinical interpretation.

## 1. Purpose

Ahuva must support multiple food-composition sources without making one country's dataset the product's global default. Each source receives its own adapter. Adapters map source-specific food and nutrient identifiers into Sanctos' internal identifiers while preserving the original source record and metadata.

## 2. Source manifest

A source manifest must identify:
- Source ID, name, version, licence, and attribution.
- Explicit commercial-use approval status.
- Optional geographic coverage metadata.

A source can be documented before approval, but the adapter must block record adaptation unless commercial-use approval is explicitly true. The code flag is a representation of a separately documented legal/product decision; it does not grant rights.

## 3. Record adaptation

The adapter accepts only an explicitly mapped ingredient identity, source record ID, original source food name, source language, preparation state, and nutrient records.

For catalogue-backed identities, the source ID, source record ID, and source version must match the identity's source reference. This prevents a record from one source/version being silently substituted for another.

The resulting canonical record preserves:
- Internal food identity and canonical name.
- Original source food ID and name.
- Source language and region where supplied.
- Source ID, name, version, licence, attribution, and commercial-use approval.
- Explicit preparation state.
- Canonical nutrient IDs, values, units, dimensions, reporting basis, and value type.

Nutrient-ID mapping is explicit and remains a reviewed adapter responsibility. The adapter does not infer equivalence between different source nutrient identifiers.

## 4. Integration with Pot Math

Pot Math carries source food ID/name, language, region, source version, licence, original nutrient value/unit, normalised value/unit, edible mass, and contribution for each ingredient use.

The adapter does not calculate nutrients. Pot Math does not fetch or import records. These layers remain independently testable.

## 5. Safeguards and non-goals

- No adaptation from a source without explicit commercial-use approval.
- No silent source ID, record ID, or version substitution.
- No dish-to-ingredient identity coercion.
- No inferred language, region, preparation state, nutrient identity, or quantity.
- No data ingestion, API calls, database writes, or source selection.
- No clinical assessment or user-facing nutrition Guidance.

## 6. Validation

Tests cover source manifest validation, commercial-use blocking, catalogue source/record/version matching, user-entered ingredient mapping, dish rejection, source metadata preservation, and a verified adapter-to-Pot-Math calculation path.

## 7. Dependencies

1. Founder approval of a limited initial dataset pilot.
2. Legal confirmation of commercial-use rights and attribution requirements.
3. Source-specific adapter and nutrient-ID mapping review.
4. Coverage review to avoid treating a national dataset as globally representative.
5. Clinical/nutrition review before user-facing interpretation.
