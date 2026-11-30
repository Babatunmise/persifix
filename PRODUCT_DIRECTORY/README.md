# Sanctos Product Directory

**Status:** Initial working register  
**Last updated:** 30 November 2026  
**Repository:** `Babatunmise/persifix`  
**Purpose:** The durable reference for Sanctos product strategy, requirements, decisions, open questions, and verification status.

> This directory is the product source of truth. Conversation history can provide context, but a decision is authoritative only when its status is recorded here.

## How to use this directory

- Record significant product decisions here before relying on them in later work.
- Preserve the rationale and implications of decisions, not just the final wording.
- Keep proposals, agreed product direction, implementation authorisation, and verified delivery distinct.
- Before product design or engineering work, review the relevant records and check for conflicts.
- Update this register when a decision changes. Do not silently overwrite the history of why it changed.
- Never report work as complete merely because it was discussed, specified, or committed.

### Decision and delivery statuses

| Status | Meaning |
|---|---|
| Proposed | An option being considered; not agreed. |
| Discussed | Explored in conversation; not yet settled. |
| Agreed | Product direction accepted by the founder. |
| Authorised | Explicit permission to implement the defined work. |
| Implemented | Change exists in the product or code. |
| Tested | A defined test has been run; results must be recorded. |
| Verified | Acceptance criteria have been met in the intended environment. |
| Blocked | Progress is prevented by a documented dependency or constraint. |
| Parked | Deliberately deferred; not active work. |

An agreed product direction is not automatically authorisation to change code, production systems, databases, or deploy.

---

## 1. Product constitution

### Sanctos identity

Sanctos is a global, compassionate **Heart Health Companion**. It is not merely a blood-pressure tracker or a medical information platform.

Its purpose is to help people understand, manage, and improve cardiovascular health through practical everyday support. Its scope includes blood pressure and hypertension, cholesterol and metabolic health, nutrition, movement, sleep, stress, restoration, medication and substance safety, prevention, monitoring, and clinical navigation.

### Product principles

1. Design around people's complete lived experiences, not isolated readings or conditions.
2. Customer experience first; technology second. Design the ideal experience, then work backwards to implementation.
3. Empower users with practical, understandable guidance. Do not police, shame, or unnecessarily direct them.
4. Protect clinical accuracy, safety, privacy, consent, and appropriate professional escalation.
5. Build for a global audience. Do not default to one country, cuisine, culture, or healthcare system.
6. Evaluate product decisions against user value, usability, safety, feasibility, and commercial potential.
7. Keep the product coherent and lean. Do not create complexity or new features without a demonstrated user need.
8. Marketing and audience feedback are discovery signals, not automatic approval to build a feature.

### Guardian ecosystem

- **My Sanctos:** The connected companion and health-intelligence layer.
- **Ahuva / Kitchen:** Food, nutrition, cooking guidance, and related metabolic support.
- **Circulation:** Movement, physical conditioning, and vascular health.
- **Restoration:** Sleep, stress regulation, mindfulness, and restorative routines.
- **Medication & Substance:** Medication understanding, adherence, interactions, and relevant substance exposures.

Do not create a separate guardian for every biological mechanism.

---

## 2. Current operating focus

**Current phase (30 November 2026):** Marketing and product design decisions.

- Mercury continues as the public marketing and market-discovery engine.
- Argus / Executive Office maintains product requirements, decisions, dependencies, and governance.
- Substantial engineering work is paused while product experiences are clarified.
- Vercel deployment limits and bootstrapped resource constraints require disciplined, consolidated testing and deployment.
- No production merge, deployment, or database change is authorised by this product-design register.

---

## 3. Kitchen Studio — current product direction

**Status:** Core direction agreed; detailed experience and requirements still being refined.  
**Implementation status:** Not authorised by this record.

Kitchen Studio has three destinations:

1. **Cooking — Ahuva**
2. **Snacking**
3. **Eating Out**

They should feel like connected parts of one food experience, not three unrelated applications.

### Shared Kitchen principles

- Guidance and dietary logging are separate activities.
- Logging is optional and must be explicitly confirmed by the user.
- Preparing, planning, reviewing, ordering, or discussing food does not prove that the user consumed it.
- Do not automatically create a dietary record from an intention, recommendation, cooking session, or food assessment.
- Users must be able to record food eaten earlier or later, and correct a record.
- Record what the individual actually consumed, not simply the recipe batch, package serving, restaurant dish, or recommended portion.
- Preserve uncertainty. Distinguish confirmed, estimated, incomplete, and unknown information.
- Cooking, Snacking, and Eating Out should contribute to one coherent dietary history in My Sanctos.
- The shared history should preserve food identity, actual consumed quantity, date/time, source destination, nutritional values and provenance, confidence, and relevant user corrections.
- Do not invent nutrient values or imply precision unsupported by the available food data and confirmed portion.
- Keep interactions proportionate to the task. Snacking should generally be quicker and lighter than Cooking.

### 3.1 Cooking — Ahuva

**Agreed product identity:** Ahuva is a cooking guide, not a recipe generator.

Ahuva should help users make informed decisions about the meal they already intend to prepare.

Required behaviour:
- Understand the intended meal, confirmed ingredients, preparation stage, batch yield, servings, and material missing context.
- Ask relevant clarifying questions before recommending ingredients, quantities, or cooking-stage adjustments when those facts materially affect the guidance.
- Consolidate essential questions into one batch, with a maximum of five; allow “I don't know”.
- Do not repeat information already supplied or ask irrelevant questions.
- Preserve the user's intended meal, flavour, and cuisine.
- Recommend relevant ingredients or adjustments and practical quantities based on confirmed batch yield and servings.
- Distinguish quantities already used from quantities being suggested.
- Explain briefly why an ingredient or quantity is recommended so the user learns.
- Do not infer batch quantity from the number of people or servings.
- Do not invent quantities, nutrient totals, sodium values, or food-safety temperatures/times.
- Give full cooking instructions only when explicitly requested.
- Apply practical, DASH-guided nutrition support without rigid rules, guilt, or unsolicited meal replacement.
- Do not turn Cooking into a recipe feed, calorie tracker, or restrictive diet tool.

**Current refinement order:**
1. Fix and verify context understanding.
2. Refine the results page.
3. Add optional contextual meal logging.
4. Validate the complete Cooking experience before moving on.

**Context understanding is the current technical/product blocker.** A previous automated run had one failing clarification test (67 passed, 1 failed); the latest changes have not been successfully verified in a live Preview session. Do not describe the fix as complete.

**Results page:** Needs a deliberate product-design pass. It should explain the user's meal, ingredient guidance and quantities, why the guidance matters, practical adjustments, and reliable nutritional insight where supported. It must not become a medical nutrition report.

**Optional meal logging:** The user may prepare food for others, prepare it for later, review a planned meal, or not eat it at all. Therefore, the Cooking result must not imply consumption. The user can optionally log the meal when eaten, including at a later time, and confirm the actual portion consumed.

### 3.2 Snacking

**Opening experience:** Dashboard.  
**Primary value:** All three — help users understand a snack and its heart-health implications, understand portion size, and improve the choice where useful.  
**Status:** Product direction agreed; detailed design remains open.

The dashboard should be welcoming, lightweight, and useful without feeling like a calorie-monitoring dashboard.

Initial dashboard concepts discussed:
- Check / identify a snack.
- Optional photo or package-label capture.
- Search or describe food.
- Log a snack.
- View snack history.
- A subtle view of today's logged snacks or developing dietary patterns.

These are design concepts, not final approved screen specifications.

**Core snack journey under consideration:**
1. Identify the food or product and variant; confirm uncertain details.
2. Establish the amount the user intends to eat.
3. Explain relevant nutritional characteristics using reliable data.
4. Explain the cardiovascular relevance in plain language without exaggerating the effect of one snack.
5. Offer optional, realistic improvements.
6. Offer optional logging of what was actually consumed.

Portion guidance must distinguish package serving size from the amount the person intends to or actually does eat. Values per 100 g are not the same as values for the user's portion.

**Optional snack logging:** A snack assessment does not mean the user ate it. The user can log actual consumption, including the actual amount and time, separately from the assessment.

### 3.3 Eating Out

**Status:** Shared Kitchen direction agreed; detailed experience remains to be designed.

Eating Out should help users navigate food choices in restaurants and other out-of-home settings, recognising that the user has less control over ingredients and preparation than when cooking.

It should:
- Help assess menu choices and available information.
- Offer practical ordering or modification suggestions without shaming.
- Be transparent when ingredients, portion sizes, or nutritional values are unknown.
- Avoid presenting estimates as verified restaurant nutrition data.
- Offer optional logging after the user has eaten, based on the actual dish and portion consumed.

A menu review or planned order must not automatically become a dietary record.

---

## 4. Unified dietary logging — shared requirement

**Status:** Agreed product requirement across Cooking, Snacking, and Eating Out.  
**Implementation status:** Outstanding; not yet implemented or verified.

The same underlying logging capability should be available optionally from all three destinations.

### Required distinctions

| Situation | Dietary record? |
|---|---|
| User asks for meal guidance | No |
| User plans a meal | No |
| User prepares food | No, not automatically |
| User reviews a snack | No |
| User considers a restaurant order | No |
| User confirms they ate the food | Yes, if they choose to log |
| User logs food eaten earlier or later | Yes, with the appropriate consumption date/time |
| User ate only part of a dish | Record the actual consumed portion |

### Minimum record information

- Food or dish identity.
- Actual quantity/portion consumed, as confirmed or estimated by the user.
- Date and time of consumption (including retrospective entry).
- Source: Cooking, Snacking, or Eating Out.
- Nutritional values, source/provenance, and uncertainty.
- User corrections and confirmation state.

For batch cooking, preserve the distinction between batch ingredients/quantity and the individual's consumed portion.

Do not create three disconnected dietary histories. My Sanctos should receive a coherent shared record while preserving where each record originated.

---

## 5. Open product-design questions

These are not settled requirements. Discuss and decide before implementation.

### Kitchen Studio overall
- What should the shared Kitchen Studio home and navigation look and feel like?
- How should users move between Cooking, Snacking, and Eating Out?
- What shared elements should be consistent, and what should remain destination-specific?
- How should the shared dietary history be surfaced without overwhelming the experience?

### Cooking
- Final results-page information hierarchy and interaction design.
- Exact point and wording of the optional logging action.
- How to support meals prepared for others and meals eaten later without confusing preparation and consumption records.

### Snacking
- Whether to include snack discovery when the user has no particular snack in mind.
- Whether the dashboard should display today's logged snacks and how prominently.
- Personalisation boundaries, data sources, and user controls.
- Final photo, package-label, barcode, search, and manual-entry scope.

### Eating Out
- Entry points and food/menu identification.
- How to communicate uncertainty in restaurant nutrition information.
- How to capture actual consumption and modifications without excessive effort.

---

## 6. Change-control rules

Before changing an agreed product requirement:
1. Identify the existing decision.
2. Explain the reason a change is being proposed.
3. Describe user, clinical, technical, and commercial implications.
4. Obtain the founder's decision.
5. Record the revised decision and preserve the previous rationale.

Before implementation:
1. Confirm the relevant product requirements and acceptance criteria.
2. Confirm explicit implementation authorisation.
3. Inspect the existing code and architecture.
4. Make the smallest necessary change.
5. Run available local tests before using deployment resources.
6. Consolidate Preview deployments and protect production.
7. Report implementation, test, deployment, and user-verification status separately.

**Founder retains final decision-making authority.** Product proposals, research reports, recommendations, and this register do not themselves authorise implementation or production changes.
