# Kitchen Studio — Integration and Shared Data Specification

**Status:** Founder-approved direction for functional specification; detailed acceptance tests remain to be completed.
**Date:** 1 December 2026
**Scope:** Kitchen Studio homepage, Pantry, Grocery Intelligence, Cooking, Saved Preparations, and their connection to shared Ahuva food history.
**Implementation status:** Not authorised. This document defines product behaviour; it does not authorise database changes, code, visual design, production changes, or deployment.

## 1. Purpose and governing model

Kitchen Studio must operate as one connected working kitchen, not as a collection of independent features.

**Cooking is the central activity.** Pantry, Grocery Intelligence, and Saved Preparations support Cooking:

- **Grocery Intelligence — what the user may obtain.**
- **Pantry — ingredients the user confirms are currently available.**
- **Cooking — what the user intends to prepare and the guidance for preparing it.**
- **Saved Preparations — food the user confirms has actually been prepared and remains available.**
- **Food History — what the user confirms they actually consumed.**

The same information may be useful in several destinations, but its ownership and meaning must remain clear. A destination may read relevant information from another destination; it must not silently overwrite that destination's authoritative record.

## 2. Shared information and ownership

| Information | Authoritative owner | Other destinations may |
|---|---|---|
| Agreed shopping recommendations and unpurchased list items | Grocery Intelligence | Review them; do not treat them as available ingredients |
| Purchased ingredients confirmed by the user | Pantry | Use them as current inventory context |
| Manually added or corrected available ingredients | Pantry | Use them as current inventory context |
| Intended meal and selected ingredients | Cooking session | Reuse them within that session; do not treat them as purchased or prepared |
| Confirmed preparation details and batch identity | Saved Preparations | Reuse confirmed details in future Cooking sessions |
| Current availability/status of a saved batch | Saved Preparations | Read it; request a user-confirmed update when needed |
| Actual food and amount consumed | Shared Food History | Read relevant history when authorised and useful |
| Nutritional interpretation and confidence | Relevant food record, with source/provenance retained | Reuse the interpretation without presenting estimates as confirmed facts |

A shared fact should not be copied into multiple independent records that can drift apart. Where another destination needs the information, it should refer to the authoritative record or a clearly linked snapshot that preserves its source and date.

## 2A. Pantry's primary source and ingredient organisation

**Agreed product direction:** Grocery Intelligence is the primary pathway for populating Pantry. Users may also add ingredients directly.

**Grocery Intelligence as the primary pathway**
- Grocery Intelligence should be the main route through which users discover, agree on, obtain, and add useful ingredients to Pantry.
- This connection is intentional: Sanctos should help users build more supportive everyday purchasing habits, not merely catalogue whatever happens to be in their kitchen.
- An item enters Pantry through this pathway only after the user explicitly confirms that it was obtained.
- An agreed shopping list is not a purchase record. An unconfirmed or unavailable item must not appear as Pantry inventory.

**Direct addition remains available**
- Users must also be able to add ingredients they already have, receive from someone, or obtain outside Grocery Intelligence.
- Direct addition should be easy and should not require users to complete a shopping workflow.
- The user confirms that the ingredient is currently available before it enters Pantry.
- Where useful, retain how the ingredient was added (for example, confirmed grocery purchase or direct addition) without making the user manage unnecessary metadata.

**Organise by ingredient type — fixed category system**

- Pantry should group ingredients into clear, recognisable ingredient-type categories rather than display one long, scattered list or group items by the order they were added.
- The category set is fixed and controlled by the product. AI must never create, rename, merge, split, or spontaneously introduce categories.
- When an ingredient is added, AI classifies it into the most appropriate existing category.
- Every ingredient has one primary category. Do not create duplicate ingredient records merely because an ingredient has more than one use or identity.
- If classification is uncertain, AI must not guess or create a category. It should ask the user a simple clarification when necessary. Until resolved, the ingredient may remain in a predefined unclassified/review state outside the category set; this is not a new category.
- The same ingredient in the same form should be classified consistently, regardless of whether it came from Grocery Intelligence or direct addition.
- The category structure must accommodate global food cultures, unfamiliar ingredients, and product variants within the approved categories. If a genuine gap is found, record it for product review; only an explicit product decision can change the category set.
- Classification is based on ingredient type. It is separate from the ingredient's cooking role and nutrition role; both roles must remain available in the ingredient details.
- Users should not have to organise their Pantry or create categories. The system does the organising automatically. Any correction flow should be simple and should not transfer the organisational burden to the user.
- Category definitions and classification rules should be maintained as a controlled taxonomy so the AI cannot drift over time.


## 3. Shared food and ingredient record principles

The functional model must preserve these distinctions:

- **Identity:** what ingredient, food, dish, or preparation is being discussed.
- **Source:** where the information came from — user entry, confirmed purchase, confirmed preparation, saved batch, or another identified source.
- **State:** suggested, intended, confirmed available, planned, prepared, consumed, finished, or discarded, as applicable.
- **Quantity:** the amount, unit, and context, only when known. Do not invent missing quantities.
- **Time:** when the relevant event happened, such as purchase confirmation, preparation, or consumption. Do not substitute one event's date for another.
- **Confidence:** confirmed, estimated, incomplete, or unknown.
- **Correction history:** user corrections must update the relevant record without erasing the distinction between the original event and the correction.

Do not assume that two similarly named items are identical when variants matter (for example, product type, fat level, preparation form, or other clinically relevant differences). Ask only when the distinction could change guidance.

## 4. Information flow between destinations

### 4.1 Grocery Intelligence → Pantry

1. Grocery Intelligence explores options with the user and builds an agreed shopping list.
2. Agreement means the user intends to obtain an item; it does not mean the item has been purchased.
3. After shopping, the user reviews the list and explicitly selects the items actually obtained.
4. Only selected, confirmed purchases are added to Pantry.
5. Unselected items remain unpurchased and must never appear as available Pantry ingredients.
6. The user can correct an accidental confirmation or clarify a partial purchase.
7. A purchase confirmation should retain its source and confirmation date where available.

### 4.2 Pantry → Cooking

1. Cooking can use current, confirmed Pantry contents to understand what may already be available.
2. Pantry context should reduce repeated entry and prevent Ahuva from suggesting that the user buy or add an ingredient they already have.
3. Pantry presence is not proof that the user intends to use that ingredient in the current meal. Cooking must let the user select, reject, or add ingredients.
4. A Pantry item that is exhausted, removed, or no longer available must not continue to be presented as currently available.
5. Do not assume a quantity, freshness, or suitability that Pantry does not record.
6. A planned Cooking session must not deduct inventory or mark ingredients as used. Any future inventory-use update requires a clear user-confirmed action and must not be inferred from selection alone.

### 4.3 Cooking → Saved Preparations

1. A meal plan or cooking session is not a saved preparation.
2. The user must confirm that the food was actually prepared before it becomes a Saved Preparation.
3. Save only details that are confirmed or clearly labelled as estimates/incomplete: food identity, ingredients and seasonings, relevant quantities or proportions, batch amount/yield where known, preparation date, and storage/use information where provided.
4. Preserve the relationship between the preparation and its ingredient details. Do not silently convert suggested ingredients into ingredients actually used.
5. Distinguish a one-meal preparation from a batch intended for use across multiple occasions, using the agreed simple interaction.
6. A preparation may be saved even when some details are unknown; missing information must remain unknown rather than be fabricated.

### 4.4 Saved Preparations → Cooking

1. Cooking may offer preparations the user has confirmed are currently Available.
2. When a user selects a saved preparation, Ahuva should reuse its confirmed food identity, ingredients, and relevant preparation details.
3. Do not ask the user to re-enter information that remains valid and relevant.
4. Ask only for new components, the amount being used where it matters, or missing information that could change cardiovascular guidance or safety.
5. Keep the original batch distinct from the new meal combination and from any portion the user later consumes.
6. Selecting or combining a saved preparation does not prove it was eaten, nor does it automatically mean the batch is finished.
7. If the user confirms that some of the batch was used or eaten, update availability only to the level the user can reliably confirm. Do not require exact remaining-weight tracking.

### 4.5 Saved Preparations ↔ Food History

1. A saved preparation is not a consumption record.
2. If the user chooses to log consumption, record the actual portion they confirm eating, with the consumption date and time.
3. Link the consumption record to the originating saved preparation when possible, while preserving the actual portion as a separate fact.
4. Eating some of a batch does not mark the batch Finished.
5. The batch becomes Finished only when the user confirms that none remains.
6. If the user discards remaining food, record the status as Discarded; do not record it as consumed.
7. A consumption entry may be retrospective. Its consumption date/time must not be replaced by the date it was entered.

## 5. State and transition rules

The system must not use one generic status field to represent unrelated events.

### Grocery item

- **Suggested:** Ahuva has proposed it.
- **Agreed for shopping:** The user has agreed to include it in the intended list.
- **Obtained:** The user explicitly confirms they purchased or otherwise obtained it.
- **Not obtained / still pending:** The user has not confirmed obtaining it.

Only **Obtained** may create or update a Pantry availability record.

### Pantry ingredient

- **Available:** The user has confirmed it is currently available.
- **Updated:** The user corrects its identity, variant, or other recorded details.
- **Removed / exhausted:** The user confirms it is no longer available.

Do not infer exhaustion from a Cooking selection or from elapsed time.

### Cooking session

- **Planned / in progress:** The user is considering or preparing the meal.
- **Prepared:** The user confirms the meal has actually been made.
- **Saved:** The user confirms the preparation should be retained for future use, where appropriate.
- **Consumed:** A separate user-confirmed event; it is not a synonym for Prepared or Saved.

### Saved Preparation

- **Available:** Some remains, according to the user's confirmation.
- **Needs attention:** Relevant storage duration or conditions require a food-safety check before use.
- **Finished:** The user confirms none remains.
- **Discarded:** The user confirms the remaining food was thrown away.

Finished and Discarded are terminal availability outcomes for that batch, but its history must remain available. A new batch of the same dish is a new preparation, not a reopening of the old batch.

### Food History

- **Confirmed consumption:** The user confirms they ate the food and chooses to record it.
- **Estimated / incomplete:** Some details are uncertain; preserve that uncertainty.
- **Corrected:** The user changes a previously recorded detail.
- **Deleted by user:** If deletion is supported, remove the relevant history entry according to the product's privacy and data-retention rules; do not silently reinterpret it as another state.

## 6. Shared event rules

When a user confirms an event, the relevant destination updates its authoritative record and makes the change available to other destinations that depend on it.

| User-confirmed event | Required effect |
|---|---|
| Item marked obtained in Grocery Intelligence | Add/update that item in Pantry |
| Pantry ingredient corrected or removed | Cooking uses the corrected current Pantry context |
| Meal confirmed prepared | Create or update the relevant Saved Preparation only when the user chooses to save it |
| Saved Preparation marked Finished | Remove it from current Available Food and Cooking suggestions; retain its historical record |
| Saved Preparation marked Discarded | Remove it from current Available Food and Cooking suggestions; retain its historical record |
| Saved Preparation marked Needs attention | Surface the safety check before encouraging reuse |
| User confirms actual consumption | Create the optional shared Food History record |
| User corrects a record | Update the owning record and ensure dependent destinations use the corrected information |

Updates should be consistent and should not create duplicate items or duplicate consumption records when the same confirmation is submitted again. If an update cannot be completed, do not show the user that it succeeded; preserve the prior confirmed state and explain that the change needs attention.

## 7. Ahuva's shared understanding

Ahuva should use one coherent, current understanding of the user's kitchen across the destinations.

- Reuse information already known and still current.
- Respect the source, date, confirmation state, and confidence of each fact.
- Do not treat a suggestion, intention, or inference as a user-confirmed fact.
- Do not ask the user to repeat details already recorded and relevant.
- Do not silently infer that an ingredient is available, was used, or was consumed.
- If records conflict, prefer neither silently. Identify the conflict and ask the smallest necessary question to resolve it.
- If information is stale or its current status matters, ask for confirmation rather than presenting it as current.
- Keep Kitchen Status interpretive. It uses confirmed Pantry ingredients and confirmed Available Saved Preparations; it does not become a shopping recommendation or a claim about what the user eats.
- Grocery Intelligence may use Pantry and Available Saved Preparations to avoid unnecessary duplication.
- Cooking may use Pantry and Available Saved Preparations to reduce friction while preserving user choice.

## 8. Safety, nutrition, and privacy boundaries

- Inventory is not proof of dietary intake or nutritional adequacy.
- A planned meal, ingredient list, or saved batch must not be reported as consumed.
- Do not calculate precise nutrition from unknown ingredients, variants, quantities, or portions. Show estimates and their limitations clearly.
- Retain relevant nutritional data provenance and confidence so a downstream destination does not make an estimate look verified.
- Food age alone does not establish safety. Food type, handling, storage conditions, and relevant guidance matter. When safety cannot be established, advise caution.
- Use personal health context only when relevant, available, and appropriately consented. Do not assume diagnoses, medications, dietary restrictions, or health goals.
- Share only the information needed by the destination performing the task. Do not expose unrelated sensitive health or food-history information.
- Preserve user control over logging, corrections, and status changes.

## 9. Integration acceptance criteria

The integrated experience is not ready for implementation approval until tests demonstrate all of the following:

1. An agreed shopping item does not enter Pantry until the user confirms it was obtained.
2. Only selected obtained items enter Pantry after a shopping trip.
3. A Cooking session can use Pantry context without treating every Pantry item as intended for the meal.
4. Selecting an ingredient in Cooking does not deduct or exhaust Pantry inventory.
5. A planned meal cannot appear as a confirmed Saved Preparation.
6. Suggested ingredients are not saved as ingredients actually used unless the user confirms them.
7. A saved preparation can be reused without re-entering its confirmed details.
8. Reusing part of a saved preparation does not mark the whole batch Finished.
9. Finished and Discarded preparations disappear from current availability and Cooking suggestions but remain in history.
10. Needs attention preparations trigger an appropriate safety check before reuse is encouraged.
11. Confirmed consumption creates a separate Food History record linked to its source where possible.
12. Preparation, consumption, finishing, and discarding remain distinct events.
13. Retrospective consumption records preserve the actual date/time eaten.
14. Corrections propagate to dependent destinations without creating duplicate or contradictory records.
15. Repeated submission of the same confirmation does not create duplicate purchase, preparation, or consumption events.
16. Missing or uncertain details remain visibly uncertain; the system does not invent quantities, ingredients, freshness, or nutrition values.
17. Ahuva does not repeat questions when the required information is already available and current.
18. Kitchen Status never treats inventory as proof of consumption, deficiency, or poor diet.
19. Each destination receives only the information it needs and respects consent and privacy boundaries.
20. If an update fails, the interface does not falsely report success or silently lose the user's confirmed information.

## 10. Decisions still open

This specification deliberately does not decide the following details:

- The technical data model, database tables, identifiers, event infrastructure, and synchronisation mechanism.
- Whether Pantry quantities are tracked, and how to support users who do not know exact amounts.
- The simplest user interaction for confirming ingredient use without forced inventory accounting.
- How to resolve duplicate or near-duplicate ingredient entries.
- How stale Pantry records are identified and confirmed.
- How saved-preparation quantity or partial availability is represented without burdensome tracking.
- Exact food-safety rules and prompts by food type and storage context.
- How nutritional data sources, variants, estimates, and recalculation are maintained.
- Detailed screens, labels, interaction design, and acceptance-test thresholds beyond the functional rules above.

These decisions require further product definition and, where appropriate, clinical, food-safety, privacy, and engineering review. This document does not authorise implementation.

## 11. Next product-definition sequence

1. Complete Pantry's functional behaviour and acceptance tests.
2. Complete Grocery Intelligence's functional behaviour and acceptance tests.
3. Complete Cooking's guidance/results experience and its links to Pantry and Saved Preparations.
4. Complete Saved Preparations' availability, reuse, and consumption interactions.
5. Review the full connected journey end to end and resolve gaps before visual design or engineering authorisation.

**Product standard:** One connected kitchen, one consistent understanding, clear ownership of information, no duplicated effort, and no unconfirmed facts presented as truth.
