# Sanctos Product Directory

**Purpose:** Official, durable source of truth for Sanctos product definition, approved requirements, architecture, decisions, execution authority, development evidence, and continuity.

## Start here

<escape>**For any new ChatGPT conversation, department, or authorised contributor, read this first:**</escape>

### [Sanctos Master Product & Engineering Handover](./SANCTOS_MASTER_PRODUCT_AND_ENGINEERING_HANDOVER.md)

This is the single canonical starting document. It consolidates:
- Sanctos mission, product definition, guardian ecosystem, and global product principles.
- Ahuva and Kitchen Studio product definition and experience requirements.
- Conceptual and technical architecture.
- Current implementation, branch, PR, CI, Preview, and provider status.
- Development progress, verified work, outstanding work, blockers, and approval boundaries.
- The exact next action and instructions for continuing work.

**Tell a new chat:** “Read `PRODUCT_DIRECTORY/SANCTOS_MASTER_PRODUCT_AND_ENGINEERING_HANDOVER.md` in the GitHub Product Directory before continuing Sanctos work.”

## Current reshape foundation — 15 December 2026

The founder has approved the high-level information architecture for the lean reshape:

- **Home:** simple, welcoming overview and useful next steps.
- **My Sanctos:** one connected experience organised into **Ahuva** (food/nutrition), **Mind** (stress, emotional wellbeing, sleep/restoration), **Body** (movement/fitness) and **Essentials** (blood pressure, cholesterol, medication/substance safety, relevant records and monitoring).
- **Learn:** accessible, evidence-based health education.
- **Caregiver:** permission-based support for someone caring for another person, with clear privacy controls.

This is a product-structure foundation, not a detailed MVP scope or engineering authorisation. See the dated entry at the top of the Master Handover and Development Timeline. Existing implementation must be audited against this structure before deciding what to reuse, simplify, defer or remove.

## Supporting authoritative records

- [Mercury Social Media Editorial Guideline](./MERCURY_SOCIAL_MEDIA_EDITORIAL_GUIDELINE.md) — action-centred content strategy, product-truth boundaries, clinical safeguards and pre-publication quality gate.

1. [Development Timeline & Continuity Log](./DEVELOPMENT_TIMELINE.md) — chronological decisions, implementation checkpoints, test results, blockers, and handovers.
2. [Cooking Experience Specification](./COOKING_EXPERIENCE_SPEC.md) — detailed, current functional specification and 33 acceptance criteria for Ahuva Cooking.
3. [Engineering Authorisation Addendum](./EXECUTION_AUTHORIZATION_2026-12-01.md) — exact scope authorised by the founder and explicit limits.
4. [Kitchen Studio Integration Specification](./KITCHEN_STUDIO_INTEGRATION_SPEC.md) — shared ownership and integration rules for Pantry, Grocery Intelligence, Cooking, Saved Preparations, and Food History.

## Governance rules

- This directory lives in `Babatunmise/persifix`, on the dedicated `product-directory` branch.
- The Product Directory is the durable product and decision source of truth. Conversation history is supporting context, not the authoritative record.
- The Master Handover is the starting point; domain-specific specifications and the latest execution authorisation govern their respective details.
- Keep proposed, discussed, agreed, authorised, implemented, tested, verified, blocked, parked, and released states distinct.
- Product agreement is not permission to change code, databases, providers, Production, or release.
- A passing CI run or READY Preview is not proof of end-to-end user acceptance.
- Add dated events to the timeline. Never silently erase decision history.
- Update the Master Handover when the product definition, architecture, active build, verification state, blockers, approvals, or next action changes.

**Current checkpoint:** See the Master Handover and the latest dated entries in the Development Timeline. Do not rely on stale status copied into an old conversation or an implementation branch.


---

## Current founder-approved Ahuva Kitchen Studio direction — 27 December 2026

**Governing decision:** Kitchen Studio is now a personalised cardiovascular nutrition intelligence workspace, not a cooking-process assistant. Ahuva explains each ingredient's nutritional composition and cardiovascular relevance, provides verified standard household reference quantities and estimated nutrient values, identifies cumulative interactions (such as sodium from salt plus seasoning), compares the meal with relevant user-stated personal goals/requirements, aggregates the complete meal and gives a balanced verdict with optional advice. The user remains in control; Ahuva informs, explains, evaluates and advises.

**Critical architecture boundary:** DeepSeek handles free-text understanding, ingredient candidate identification, material clarifications and explanation. Verified food-composition records, food-specific household conversions, nutrient calculations, personal requirement rules, ingredient aggregation and safety logic must be deterministic, traceable and evidence-based. Standard measures are references, not universal safe portions. Distinguish dry/cooked state and disclose uncertainty. Never infer weight loss from BMI alone or turn daily limits into per-meal limits.

**Status:** Product direction founder-approved. Implementation and reuse of existing nutrition data, household conversions, calculations, personalisation and DeepSeek contracts are not yet verified against this direction. Next step is an audit and reuse/gap matrix before code changes. No provider activation, migration, external data processing, spending, merge, deployment or release is authorised by this decision.

**Canonical records:** [Sanctos Master Product & Engineering Handover](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/SANCTOS_MASTER_PRODUCT_AND_ENGINEERING_HANDOVER.md); [Kitchen Studio Decision Addendum](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/AHUVA_KITCHEN_STUDIO_DECISION_ADDENDUM_2026-12-19.md); [Cooking Experience Spec](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/COOKING_EXPERIENCE_SPEC.md); [Kitchen Studio Acceptance Checklist](https://github.com/Babatunmise/persifix/blob/product-directory/PRODUCT_DIRECTORY/KITCHEN_STUDIO_ACCEPTANCE_AND_EXECUTION_CHECKLIST.md); [AI Foundation Implementation Plan](https://github.com/Babatunmise/persifix/blob/feature/ahuva-ai-foundation-v1/PRODUCT_DIRECTORY/AHUVA_AI_FOUNDATION_IMPLEMENTATION_PLAN.md); [AI Contract and Safety Spec](https://github.com/Babatunmise/persifix/blob/feature/ahuva-ai-foundation-v1/PRODUCT_DIRECTORY/AHUVA_COOKING_AI_CONTRACT_AND_SAFETY_SPEC.md).

Incoming engineering work must read these current records and treat the 27 December decision as superseding earlier cooking-workflow direction. Do not assume prior implementation or acceptance criteria still apply without mapping them to the new experience.
