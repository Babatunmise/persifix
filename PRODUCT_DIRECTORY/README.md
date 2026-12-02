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

## Supporting authoritative records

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
