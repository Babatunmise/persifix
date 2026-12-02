# Sanctos Product Directory

**Status:** Initial working register  
**Last updated:** 1 December 2026  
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

**Current phase (2 December 2026):** Ahuva entry and Kitchen Studio homepage integration, alongside consolidation of the Cooking experience into one unified route.

- Mercury continues as the public marketing and market-discovery engine.
- Argus / Executive Office maintains product requirements, decisions, dependencies, and governance.
- Founder authorisation for the Ahuva entry overview, six-destination navigation, Kitchen Studio homepage, and destination entry screens is recorded in [EXECUTION_AUTHORIZATION_2026-12-01.md](./EXECUTION_AUTHORIZATION_2026-12-01.md).
- Pantry, Grocery Intelligence, and Saved Preparation destination screens are navigational/product-orientation surfaces only until their detailed data models, functional acceptance criteria, and implementation approvals are complete.
- Vercel deployment limits and bootstrapped resource constraints require disciplined, consolidated testing and deployment.
- No production merge, deployment, database change, or external AI activation is authorised.

---


## 2A. Delivery register — 1 December 2026

This register distinguishes implementation from verification and release.

| Work item | Status | Evidence / boundary |
|---|---|---|
| Ahuva overview and six-destination navigation | Implemented in feature branch | Preview code; full end-to-end acceptance still pending |
| Kitchen Studio homepage and three primary destinations | Implemented in feature branch | Orientation surfaces only; Pantry/Grocery/Saved Preparation are not functional record-management workflows |
| Unified Cooking route | Implemented on isolated branch; CI passed | `/kitchen/cooking` renders the unified experience; legacy Short-term / Long-term URLs redirect to it |
| Preparation-level lifecycle clarification | First deterministic interaction implemented; CI passed | Explicit per-preparation intent capture (one occasion / several days / undecided); AI relevance targeting and batch/safety guidance remain outstanding |
| Sign-in / account-creation entry restoration | Implemented | Authenticated entry page restored; auth-protected routes remain protected |
| Preview Supabase environment variables | Implemented | Both public client variables configured for the feature branch Preview environment only, pointing to the isolated disposable Gate B Supabase project |
| Latest confirmed feature-branch Preview | READY for the latest UI increment; later foundation commits not redeployed | UI Preview reached READY on commit `57534d7`; Vercel rate-limited subsequent cooking-session identity integration and foundation deployments; GitHub Actions build remains green |
| Supabase sign-in and authenticated Ahuva journey | Not yet runtime-verified | Requires a real browser sign-in and authenticated journey test in the preview |
| Automated code checks | Passed on latest unified Cooking code | GitHub Actions run `46834500471` passed Ahuva tests, ESLint, TypeScript, full application build, and dependency-audit gate |
| Food-composition source selection | Blocked / awaiting founder approval | Comparative assessment recorded; no source or dataset authorised for ingestion |
| Dependency security audit | Remediated on isolated branch; audit clean | npm audit reports 0 vulnerabilities; lockfile retains Linux libc selectors; production untouched |
| Pot Math arithmetic foundation | Implemented, tested and build-verified on isolated branch | Source-gated deterministic arithmetic only; no dataset ingestion, user-facing nutrition Guidance, or clinical rules |
| Nutrient unit normalisation | Implemented, tested and build-verified on isolated branch | Explicit mass/energy dimensions only; volume conversion rejected; source units retained |
| Food identity and preparation foundation | Implemented, tested and build-verified on isolated branch | Identity model integrated into Cooking review; no persistence or catalogue ingestion |
| Food-composition adapter foundation | Implemented, tested and build-verified on isolated branch | Generic source-gated adapter only; no provider API or dataset ingestion |
| Cooking session identity validation | Integrated into Cooking; tested and build-verified | Validates dish/ingredient identity and shared assignments; selected is not used/consumed |
| Nutrition calculation and clinical Guidance | Blocked | Requires approved food data, source adapters, clinical/nutrition review, and validated guidance rules |
| Merge and production release | Not authorised | PR #12 remains draft and unmerged; production remains untouched |

The Preview environment configuration is not a production configuration. Do not copy these Preview values into Production. A successful Vercel build proves deployment configuration was included at build time; it does not by itself prove successful authentication, database permissions, or the end-to-end user experience.


## 3. Kitchen Studio — current product direction

**Status:** Core direction agreed; detailed experience and requirements still being refined.  
**Implementation status:** The unified Cooking route and first per-preparation lifecycle clarification interaction are implemented on `ahuva/unified-cooking-route`; GitHub Actions run `46834500471` passed tests, lint, TypeScript, dependency-audit gate and full build. The branch's Preview-only Supabase URL and active legacy anon key are configured for the isolated disposable Gate B project. Latest Preview deployment `dpl_B89zpFMmpFwD3Nv2RkXwPSXwAMUm` reached READY for code commit `611393e5cde33971fdfa875fac5c5a2e55ec16a2` at `https://persifix-anp2ftqh3-babatunmises-projects.vercel.app`; legacy routes resolve to `/kitchen/cooking`. Authenticated sign-in, session handling, and the interactive Cooking journey remain unverified. AI relevance targeting, batch/storage guidance, complete Cooking acceptance and clinical/nutrition validation remain incomplete. No database changes, external AI activation, merge, production changes, or production deployment are authorised.

Ahuva's food and beverage experience must cover six distinct destinations:

1. **Kitchen Studio** — review and receive guidance on meals the user prepares or cooks.
2. **Snacking** — understand snack choices, portions, and possible improvements.
3. **Eating Out** — navigate food choices in restaurants and other out-of-home settings.
4. **Food Given to Me** — understand food prepared, offered, or provided by someone else, where the user may have limited control over ingredients or preparation.
5. **Fruits** — dedicated guidance for fruit choices, portions, and consumption.
6. **Alcohol** — understand alcohol intake, quantities, cardiovascular implications, and relevant safety considerations.

These are distinct user experiences with different contexts, levels of user control, and guidance needs. They should connect to a coherent Ahuva experience without being collapsed into one generic food-review workflow. Their detailed journeys and boundaries still need product design.

### Ahuva entry experience, consumption history, and hydration

**Status:** Product direction agreed by the founder; detailed interaction and clinical requirements remain to be designed.  
**Implementation status:** The Ahuva overview and six-destination navigation are authorised for isolated-branch implementation under [EXECUTION_AUTHORIZATION_2026-12-01.md](./EXECUTION_AUTHORIZATION_2026-12-01.md). Food history and hydration functionality remain unauthorised pending detailed design.

**Entry overview**
- On entering Ahuva, users should see a short overview explaining what Ahuva is for, what support it offers, and how its six destinations help with different food and beverage situations.
- Keep this orientation concise and welcoming. It should help users understand the experience without becoming a lengthy tutorial or blocking access to the destinations.

**Meal and feeding history — book icon**
- A book icon should be available in Ahuva's upper navigation as the entry point to the user's complete food and feeding history.
- The history should provide a coherent overview of what the user has actually consumed across the relevant Ahuva destinations, rather than separate disconnected histories.
- Include a calendar so users can select a date and review their consumption records for that day.
- Users should be able to understand daily patterns and trends across time, with the ability to move between days and review their history.
- Preserve the distinction between confirmed consumption and planned, prepared, assessed, or otherwise unconsumed food. Only user-confirmed consumption records belong in the consumption history.
- Detailed calendar presentation, trend summaries, filters, and the exact upper-navigation placement remain to be designed.

**Daily hydration bar**
- A hydration bar should be visible on Ahuva's homepage, showing progress toward the user's recommended daily water intake.
- When the user drinks water, they can tap the bar/control to add an amount and update their daily progress. This is intended to create a simple, repeatable daily ritual.
- The recommendation must be evidence-based and appropriately contextualised; do not imply that one fixed water target is suitable for everyone. Relevant personal and clinical circumstances, environmental context, and other sources of fluid may affect guidance.
- The interaction should make the amount added clear and allow correction if the user taps accidentally or records the wrong amount.
- The recommendation method, default amount per tap, custom amount entry, daily reset/time-zone behaviour, and relationship to other hydration sources remain open design details.

### Shared Kitchen principles

- Guidance and dietary logging are separate activities.
- Logging is optional and must be explicitly confirmed by the user.
- Preparing, planning, reviewing, ordering, or discussing food does not prove that the user consumed it.
- Do not automatically create a dietary record from an intention, recommendation, cooking session, or food assessment.
- Users must be able to record food eaten earlier or later, and correct a record.
- Record what the individual actually consumed, not simply the recipe batch, package serving, restaurant dish, or recommended portion.
- Preserve uncertainty. Distinguish confirmed, estimated, incomplete, and unknown information.
- Kitchen Studio, Snacking, Eating Out, Food Given to Me, Fruits, and Alcohol should connect to coherent consumption history in My Sanctos, while preserving the distinct source and context of each record.
- The shared history should preserve food or beverage identity, actual consumed quantity, date/time, source destination, nutritional values and provenance where applicable, confidence, and relevant user corrections. Alcohol-related records may also require beverage strength and standard-drink context; the exact model remains to be designed.
- Do not invent nutrient values or imply precision unsupported by the available food data and confirmed portion.
- Keep interactions proportionate to the task. Snacking should generally be quicker and lighter than Cooking.

### 3.1 Cooking — Ahuva

**Current authority:** `PRODUCT_DIRECTORY/COOKING_EXPERIENCE_SPEC.md`  
**Status:** Founder-approved unified Cooking direction updated on 2 December 2026; validation and acceptance remain outstanding.  
**Implementation status:** The existing Cooking foundation is being consolidated into one user-facing route on a new isolated branch. The previous Short-term / Long-term chooser and separate route are being removed. Database changes, external AI activation, merge, production changes, and production deployment remain unauthorised.

Ahuva is a **Heart Health Guardian operating through the cooking experience**. Heart health is the purpose; cooking is the environment. She helps users understand the cardiovascular implications of meals they intend to prepare and make practical, evidence-based improvements without losing the meal, flavour, culture, or enjoyment they want.

The current Cooking specification defines:
- One continuous Cooking route; users do not choose a short-term or long-term mode.
- Multiple distinct preparations within one meal or cooking session.
- Preparation recognition with a simple opportunity to correct misunderstandings.
- Ingredient suggestions and selections kept separately associated with each preparation, including shared ingredients used in more than one preparation.
- Preparation-level intended-use classification during clarification: one eating occasion versus extended use across multiple occasions/days.
- Mixed sessions where one preparation is for immediate use and another is intended as a batch.
- Additional batch, yield, cooling, storage, handling, and food-safety clarification only where extended-use intent makes it relevant.
- No mandatory people-count, serving-count, batch-yield, or exact-quantity questionnaire.
- Concise Guidance organised around **Understand my meal** and **How can I make it better?**, with transparent nutrition estimates and timely heart-health directives where supported.
- Distinct planned, prepared, saved, and consumed states.

The detailed requirements and 28 functional acceptance criteria are in `COOKING_EXPERIENCE_SPEC.md`. It is authoritative over earlier split-route descriptions retained in historical records. The shared Pantry, Grocery Intelligence, Saved Preparations, and Food History ownership rules remain applicable.

**Validation status:** The revised architecture is specified and authorised for isolated-branch implementation. The route consolidation and per-preparation lifecycle interaction are not yet code-verified. Authenticated runtime, end-to-end usability, clinical/nutrition validation, food-safety validation, and product acceptance remain outstanding. No database change, external AI activation, merge, production change, or production deployment is authorised.

**Phase 1 implementation record — 1 December 2026**

Implemented on `ahuva/phase-1-short-term-cooking`:
- Shared ingredient entry across multiple preparations, with each preparation retaining its own independent ingredient use and amount.
- Direct editing of each ingredient amount after entry.
- Shared-ingredient targets are cleared when a preparation is removed.
- Cardiovascular clarification no longer repeats after the user supplies an answer or explicitly says they do not know.
- Unit tests added for shared-ingredient assignment and clarification completion.

Not yet implemented or accepted:
- Source-backed, preparation-specific ingredient suggestions.
- The two Guidance areas: Understand my meal and How can I make it better?
- Nutrition estimates, deterministic Pot Math and clinical validation.
- Full global-cuisine recognition and authenticated end-to-end usability testing.

**Data dependency:** The approved food-reference layer currently has no populated, reviewed catalogue or food-composition dataset. FoodOn is an identity/classification candidate, not a recipe or nutrient database. Do not invent ingredient suggestions or nutrition values, seed unreviewed food records, or activate external AI to fill this gap. Evaluate and approve suitable globally inclusive food-composition sources before enabling source-backed suggestions or nutrient calculations.

**Food-composition source landscape — preliminary research, not source approval (1 December 2026)**

- **USDA FoodData Central:** Its official API guide states that FDC data are public domain under CC0 1.0 and asks users to provide attribution. It is a viable candidate for a source-specific adapter, but its coverage must not be treated as a global food catalogue. Source: https://fdc.nal.usda.gov/api-guide/
- **FAO/INFOODS:** The directory identifies national, regional and international food-composition tables and databases; inclusion is not endorsement. Its listed resources include the global analytical AnFooD2.0 and food-biodiversity BioFoodComp4.0 datasets, as well as regional tables. Dataset-specific rights must be checked. FAO's general website terms restrict ordinary reuse to non-commercial products/services unless commercial rights are requested; third-party content may have separate rights. No commercial reuse is approved on this evidence. Sources: https://www.fao.org/infoods/infoods/tables-and-databases/faoinfoods-databases/en/ and https://www.fao.org/contact-us/terms/en/
- **EuroFIR FoodEXplorer:** EuroFIR describes access to around 40 national food-composition databases through membership. This is a discovery/access route, not blanket permission to commercially reuse every underlying database. Check each provider's rights and terms. Source: https://www.eurofir.org/food-information/how-to-access-fcdbs/
- **Open Food Facts:** Its database uses ODbL 1.0, with share-alike obligations; product images have separate CC BY-SA licensing. It may help with branded packaged-food identification, but is not automatically suitable as the core composition source. Complete a licence and derivative-database assessment before adoption. Source: https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/tutorials/license-be-on-the-legal-side/

**Recommended architecture (proposal, not approval):** Keep food identity, food-composition records, branded products, portions, preparation states and clinical rules as separate domains. Use source-specific adapters and provenance, and combine approved datasets without treating one country's table as the global default. Apply the FAO/INFOODS evaluation framework to assess documentation, food coverage and identification, nutrient/component coverage, data quality, access, and update frequency. No dataset is selected or authorised for ingestion yet.

**Expanded source assessment — 1 December 2026:** See [FOOD_COMPOSITION_DATA_SOURCE_REVIEW_2026-12-01.md](./FOOD_COMPOSITION_DATA_SOURCE_REVIEW_2026-12-01.md) for the comparative licensing, coverage and quality assessment of USDA FoodData Central, FAO/INFOODS, ANSES-CIQUAL, EuroFIR and Open Food Facts. The current recommendation is a limited USDA CC0 pilot alongside written commercial-rights checks for FAO/INFOODS and a separate CIQUAL licence review. This remains a proposal; no dataset is selected or approved for ingestion.


**Current execution boundary:** Continue isolated-branch implementation and validation against `COOKING_EXPERIENCE_SPEC.md`. Extended-use preparation handling is part of the unified Cooking scope; database changes, external AI activation, merge, production changes and deployment remain outside this authorisation.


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

**Status:** Shared Ahuva direction agreed; detailed experience remains to be designed.

Eating Out should help users navigate food choices in restaurants and other out-of-home settings, recognising that the user has less control over ingredients and preparation than when cooking.

It should:
- Help assess menu choices and available information.
- Offer practical ordering or modification suggestions without shaming.
- Be transparent when ingredients, portion sizes, or nutritional values are unknown.
- Avoid presenting estimates as verified restaurant nutrition data.
- Offer optional logging after the user has eaten, based on the actual dish and portion consumed.

A menu review or planned order must not automatically become a dietary record.



### 3.4 Food Given to Me

**Status:** Section identified by founder; detailed experience and acceptance criteria remain to be designed.

This destination addresses food the user did not prepare themselves, such as food made by another person or otherwise provided to them. The user may not know the full ingredient list, preparation method, quantities, or nutritional composition.

The experience should help the user understand what they have been given and make practical choices with the information available. It must acknowledge limited control and incomplete information rather than demand details the user cannot reasonably provide.

Open design questions:
- What situations belong here, and how should this destination differ from Eating Out?
- How should the user describe or photograph the food?
- How should Ahuva handle unknown ingredients, preparation methods, and portions?
- How can the user record the amount actually consumed without pretending the recipe is known?

### 3.5 Fruits

**Status:** Dedicated section identified by founder; detailed experience remains to be designed.

Fruits must have a recognisable destination of their own rather than being treated only as snacks or generic ingredients. The experience should help users understand fruit choices, practical portions, preparation or serving forms, and relevant nutritional context.

Open design questions:
- How should whole fruit, cut fruit, dried fruit, and fruit juice be handled distinctly?
- What guidance should be offered for portion and frequency without rigid or universal rules?
- How should fruit guidance connect with the user's broader dietary context?
- Should fruit discovery and seasonal availability be included, and how can this remain globally adaptable?

### 3.6 Alcohol

**Status:** Dedicated section identified by founder; detailed experience and clinical safety requirements remain to be designed.

Alcohol should be addressed explicitly and responsibly, not hidden inside a generic snack or meal workflow. The experience should help users understand what they drink, how much alcohol a serving contains, relevant health considerations, and potential medication or condition-related safety concerns.

Design must be evidence-based, non-judgmental, and careful not to imply that alcohol is necessary or beneficial for cardiovascular health, or that a universally safe amount exists. Where a user's circumstances raise medication or clinical safety concerns, the experience should direct them to appropriate guidance and the Medication & Substance guardian as relevant.

Open design questions:
- How should beverage type, serving volume, and alcohol strength be captured?
- How should standard-drink estimates be explained across different countries and measurement conventions?
- What is the boundary between Ahuva's Alcohol section and Medication & Substance?
- How should optional alcohol-consumption logging connect to My Sanctos while preserving privacy and context?

---

## 4. Unified dietary logging — shared requirement

**Status:** Agreed product requirement for optional, user-confirmed consumption logging across Ahuva's relevant destinations, with detailed application to each destination still to be specified.  
**Implementation status:** Outstanding; not yet implemented or verified.

The same underlying logging capability should be available optionally wherever a destination concerns something the user actually consumes. This includes meals, snacks, food given to the user, fruit, and alcohol. Each destination may need different contextual fields, but the records should contribute to a coherent My Sanctos history.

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
- Source destination: Kitchen Studio, Snacking, Eating Out, Food Given to Me, Fruits, or Alcohol.
- Nutritional values, source/provenance, and uncertainty.
- User corrections and confirmation state.

For batch cooking, preserve the distinction between batch ingredients/quantity and the individual's consumed portion.

Do not create three disconnected dietary histories. My Sanctos should receive a coherent shared record while preserving where each record originated.

---

## 5. Open product-design questions

These are not settled requirements. Discuss and decide before implementation.

### Ahuva overall
- Finalise the concise entry overview and how it introduces the six destinations.
- Design the book-icon history entry point, calendar, daily records, and longitudinal trend presentation.
- Define the hydration recommendation method, tap increment/custom amount interaction, corrections, and daily reset behaviour.
- What should the shared Ahuva home and navigation look and feel like?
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

### Food Given to Me
- Define its scope and boundary with Eating Out.
- Design for unknown ingredients, preparation methods, and portion sizes.

### Fruits
- Define how fruit types and forms are handled.
- Determine portion guidance and the role of discovery.

### Alcohol
- Define beverage and serving capture, standard-drink communication, and safety escalation.
- Establish the boundary with Medication & Substance and the shared consumption history.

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

#### Kitchen Studio — Meal Understanding workspace architecture

**Status:** Continuous-workspace architecture agreed by the founder on 30 November 2026. Detailed UI specification remains in progress.  
**Implementation status:** Not authorised.

The Meal Understanding experience should feel like a functional, technologically capable digital kitchen workspace — a practical tool, not a chatbot or a conversational interface with kitchen styling. AI should power the experience without making chat the primary interaction model.

**Agreed architecture: one continuous workspace.**

The user sees one organised, scrollable workspace with clearly separated sections, rather than a sequence of dedicated screens. They can review and edit earlier sections before proceeding. The workspace must remain structured and purposeful, not become a long undifferentiated form.

**Agreed information sequence:**
1. **Meal identification:** Ask what meal the user is preparing.
2. **Preparation overview:** Ask for a brief overview of how the user intends to make it. This is important context for identifying possible improvements to the user's own preparation approach; it is not necessarily a request for a complete recipe.
3. **Ingredient entry:** Provide a deliberately designed interface for adding ingredients individually, with appropriate controls to review, edit, and remove entries.
4. **Batch quantity and servings:** Establish how much food is being prepared and how many servings the batch will produce. These are separate pieces of information and must not be inferred from one another.
5. **Relevant clarification:** After the initial entry, Ahuva reviews the information and asks only material questions about ingredients, quantities, variants, and preparation details that remain unclear. It must not repeat known information or ask irrelevant questions.
6. **Guidance handover:** Once sufficient reliable information is available, proceed to the separately designed guidance experience. The guidance screen and its information hierarchy have not yet been specified.

**Design principles established:**
- Make the experience feel like a real kitchen tool, not a chat-first AI product.
- Use distinct, purposeful workspace sections and controls.
- Make entered information visible, editable, and recoverable.
- Preserve the user's progress and corrections throughout the session.
- Make missing, uncertain, and confirmed information distinguishable.
- Keep the interface intelligent without making it complicated.
- Avoid decorative dashboards, unnecessary statistics, excessive explanations, and controls without a clear purpose.

**Still to specify and approve:**
- Exact workspace layout, hierarchy, navigation, and responsive behaviour.
- Whether sections expand, collapse, or remain fully visible.
- Exact input controls, ingredient-row/card design, quantity units, and add/edit/remove interactions.
- Empty, populated, incomplete, editing, validation, error, and saved/progress states.
- Backward navigation, changes to earlier answers, session recovery, and continuation behaviour.
- Clarification presentation and the rules for returning to the workspace.
- Transition and handover conditions to the guidance experience.
- Accessibility, usability, and acceptance tests across realistic global cooking scenarios.

This agreement settles the overall workspace architecture and information sequence only. It does not approve a final visual design, detailed interaction specification, implementation, or deployment. Google Stitch may be evaluated later as a visual exploration/reference tool after the functional requirements are sufficiently defined; it is not a substitute for product requirements or usability validation.

#### Kitchen Studio — Meal Understanding: design-work boundary and session checkpoint

**Checkpoint date:** 30 November 2026  
**Status:** Founder-confirmed direction and working checkpoint. Detailed functional specification remains outstanding.  
**Next session:** Resume product requirements work; do not assume any visual design or implementation has begun.

**Important distinction: product design versus visual design**

The current work is product definition: establish the user's task, required information, system behaviour, controls at a functional level, states, exceptions, transitions, and acceptance criteria. The founder explicitly clarified that the team is **not creating visual designs or mock-ups at this stage**.

Do not interpret discussion of UI, layout, controls, or a digital kitchen workspace as permission to produce visual designs now. The interface is being defined functionally: what each part does, what the user can enter or change, how the system responds, and how the workflow behaves.

Only after the product requirements are sufficiently complete and accepted should visual design be considered. Google Stitch was mentioned as a possible later tool for visual exploration/reference, not as an immediate task or an approved design decision. Engineering follows only after the required product and design approval gates and explicit implementation authorisation.

**Founder-confirmed experience expectations**
- Kitchen Studio must feel like a properly functional, useful, technologically capable kitchen workspace.
- It must feel like a tool, rather than a conversation with an AI. The product should make the user conscious that they are operating a useful kitchen instrument, not merely chatting with an assistant.
- The AI should provide the intelligence behind the workspace; chat must not be the defining interaction model.
- Product definition must be meticulous. The founder is dissatisfied with the quality of the experiences previously seen and expects a substantially stronger product standard.
- The agreed continuous-workspace architecture should be organised into distinct, purposeful sections. It must not become either a chatbot transcript or an undifferentiated lengthy form.
- The user should be able to review and correct previously entered information without losing progress.

**Founder-confirmed initial information sequence and rationale**
1. Ask what meal the user is making.
2. Ask for a quick overview of how the user intends to make it. This is important in its own right: it helps the user reflect on their current method and creates an opportunity to discover whether their preparation approach could be improved. Do not reduce this to an unnecessary request for a complete recipe.
3. Provide a properly designed functional ingredient-entry section in which ingredients are entered one by one.
4. After ingredient entry, establish the amount being cooked and the number of servings. Treat batch amount/yield and servings as separate facts; do not infer one from the other.
5. After the initial entry, Ahuva reviews the information and asks relevant ingredient and preparation clarification questions only. Questions must be driven by the actual information and uncertainties in the session, not by a fixed generic interrogation.
6. After clarification, provide appropriate guidance. The guidance experience is a separate product-design task and must be refined when the workflow reaches that stage. Do not create a generic information page or decide its layout prematurely.

**Continuous-workspace decision**
The founder selected Direction A over a progressive multi-screen flow. Direction A means one continuous workspace with clearly separated sections and the ability to revisit and edit earlier entries before proceeding. This is the agreed architecture; exact layout and functional behaviour remain to be specified.

**Next work session — exact restart point**
Resume at **Meal Understanding: functional specification of the opening workspace sections**. Define, in order:
- Meal identification: purpose, information required, user input behaviour, handling of vague or unfamiliar dish names, edits, and what constitutes enough information to continue.
- Preparation overview: purpose, how the user describes their intended method, how Ahuva interprets it, how the information is retained, and how it informs later relevant clarification and guidance without prematurely advising.
Then continue to the ingredient-entry section, batch quantity and servings, clarification behaviour, and the handover contract to the separately specified guidance experience.

For each section, specify functional requirements, input/control behaviour, empty/populated/incomplete/editing/error states, validation and uncertainty rules, backtracking and change handling, session continuity, transitions, and testable acceptance criteria. Keep requirements grounded in the founder's agreed user journey and the cardiovascular scope of Ahuva.

**Do not jump ahead:** The detailed guidance page, visual styling, mock-ups, Google Stitch exploration, technical architecture, and engineering implementation are not the next task. Do not proceed to the Safety development gate until Meal Understanding is fully specified, tested against representative scenarios, and accepted by the founder.

**Unapproved suggestions must remain proposals:** A progress indicator, a specific header design, progress-step count, section expansion/collapse behaviour, and any particular visual treatment have been suggested during discussion but have not been approved by the founder. Do not present them as settled requirements.



---

> **Current Cooking authority:** [COOKING_EXPERIENCE_SPEC.md](./COOKING_EXPERIENCE_SPEC.md) is the authoritative functional specification for one unified Cooking journey with preparation-level lifecycle classification. It supersedes earlier split-route descriptions and conflicting workflow details in the historical notes below. Historical notes remain for traceability and must not reintroduce the superseded route split.

## 7. Kitchen Studio — founder-approved revised experience and clarification directive (1 December 2026)

**Status:** Page-by-page meal-entry direction agreed. Cardiovascular-led clarification principles agreed. Clarification presentation remains open.  
**Implementation status:** Not authorised by this record.

This section records the founder's latest decisions and supersedes conflicting earlier Kitchen Studio architecture and sequence notes in this register. In particular, the earlier decision for one continuous Meal Understanding workspace is no longer the current direction. Kitchen Studio should now be defined as a sequence of purposeful pages.

### 7.1 Overall experience and order

The user is treated as someone who **has not prepared the meal yet**. Kitchen Studio helps shape the intended meal before cooking begins. It must not speak as though ingredients have already been used or ask retrospective questions such as "How much oil did you use?"

The agreed journey is:

1. **Meal entry**
2. **Ingredients and seasonings**
3. **Servings and proportions**
4. **Cardiovascular-relevant clarification**
5. **Guidance**

Each stage has a distinct purpose. The user proceeds page by page through the initial meal-entry stages. The detailed guidance experience remains a separate product-definition task and must not be designed prematurely.

### 7.2 Page 1 — Meal entry

- Invite the user to type what they have in mind to make or eat.
- The user may describe a complete meal, combination, or dish — not just one individual dish. For example, "Jollof rice with grilled chicken and fried plantain."
- The user submits the description (for example, by pressing Enter).
- Before the next page is presented, Ahuva uses the description to form a basic understanding of the meal and its likely components.
- The system must handle vague, unfamiliar, regional, culturally specific, or ambiguous meal descriptions without pretending to recognise something it does not understand.
- The meal description is the starting context for the next page, not permission to assume which ingredients the user has or intends to use.

### 7.3 Page 2 — Ingredients and seasonings

Ahuva uses its initial understanding of the meal to present relevant ingredient and seasoning suggestions.

- Show likely ingredients associated with the described meal so the user can select the ingredients they intend to use.
- The user must also be able to type an ingredient that is not shown. Suggestions must never restrict the user's meal or cuisine.
- Include seasonings on this same page, with relevant suggestions and the ability to add unlisted seasonings.
- Clearly distinguish ingredients the user has selected or entered from suggestions Ahuva has offered. A suggestion is not a confirmed ingredient.
- Do not assume that an ingredient is available, selected, or intended merely because it is common in that dish.
- Preserve the user's intended meal, flavour, and cuisine. Do not turn this into a generic recipe generator or unsolicited meal replacement flow.
- The ingredient and seasoning suggestions should be relevant to the user's described meal, not an exhaustive generic catalogue.

### 7.4 Page 3 — Servings and proportions

After the user has entered the ingredients and seasonings, establish the amount of food they intend to prepare and the number of servings.

- Ask for the intended quantity of relevant ingredients and the overall batch amount/yield where needed.
- Ask how many servings the user intends the batch to provide.
- Keep batch quantity and number of servings separate. Never infer one from the other.
- Use understandable everyday units and examples. Do not force users to calculate in unfamiliar scientific or technical units.
- Allow the user to say they do not know where appropriate. Do not invent a quantity to fill a gap.
- The information must be sufficient to make later recommendations proportionate to the intended batch and servings.

### 7.5 Clarification — purpose and strict cardiovascular scope

Clarification exists to obtain only the missing information that can affect the meal's cardiovascular-health assessment or the practical cardiovascular guidance Ahuva may give.

Ahuva is a cardiovascular companion. It is not conducting a recipe interview, checking culinary technique for its own sake, or collecting every possible detail about how a dish is traditionally made.

**Every clarification must have a clear cardiovascular-health reason.** It should address a component or preparation detail that could meaningfully change the cardiovascular assessment, the recommended ingredient choice, the suggested amount, or another relevant practical adjustment.

Potential areas include sodium sources, cooking fats, fat quality, processed meat, other ingredients with relevant cardiovascular implications, preparation methods that materially change nutritional characteristics, and portion size. This is not a mandatory checklist. Ahuva must ask only what is relevant to the actual meal and the information already supplied.

Before asking, Ahuva must determine:
- What cardiovascular-health factor is this question intended to understand?
- Could the answer change the assessment or guidance?
- Has the user already supplied the information?
- Is asking necessary, given the meal and its intended quantity?

If a question has no clear cardiovascular-health purpose, or the answer would not change the assessment or guidance, do not ask it. Do not ask basic recipe questions out of curiosity.

### 7.6 Two different ingredient behaviours

Ahuva must distinguish between ingredients that contribute materially to the meal's bulk/yield and ingredients whose primary relevance is their cardiovascular impact rather than the amount of food they produce. These are functional behaviours, not rigid ingredient categories: an ingredient such as meat can contribute to the meal's bulk and also have cardiovascular relevance.

**A. Bulk- and yield-contributing ingredients**

Examples may include rice, pasta, potatoes, beans, and meat.

For these ingredients, Ahuva may need to clarify the type and intended quantity because those details help establish what the meal contains, its composition, and how much food will be prepared.

For example, when the user enters rice, Ahuva may ask:
- "What type of rice are you planning to use?"
- "How much rice do you intend to cook?"

The questions must be relevant to understanding the meal and supporting proportionate cardiovascular guidance. Use familiar options, plain language, and an "I don't know" answer where appropriate.

**B. Cardiovascular-impact ingredients that do not materially add to meal bulk**

Examples may include cooking oil, salt, and certain seasonings or sauces.

For these, Ahuva should generally identify the intended type and then provide an appropriate recommendation, rather than unnecessarily interrogating the user for a quantity before offering help.

For example:
- Ask which oil or fat the user intends to use, using familiar names and examples.
- Assess the choice internally.
- Recommend an appropriate amount for the meal's confirmed batch quantity and servings.
- Explain the recommendation simply and practically.

The same approach applies to relevant salt, seasoning, and sauce choices: understand the intended product or type where necessary, then guide the user on an appropriate choice or amount. Do not ask "How much did you use?" because the meal has not yet been prepared. Do not make the user do the nutritional calculations Ahuva is meant to handle.

**Overlap must be handled intelligently.** Some ingredients serve both roles. For example, meat contributes to meal bulk, while its type may also affect cardiovascular guidance. Ahuva should ask the necessary questions for both purposes without duplicating questions or burdening the user.

### 7.7 Language and answer design

Ahuva's scientific and nutritional reasoning happens behind the scenes. The user-facing questions must use familiar, everyday language.

- Never ask users to classify ingredients using scientific terms such as "saturated" or "unsaturated".
- Ask about recognisable foods, products, types, and choices. For example: "Which oil or fat are you planning to use?" followed by familiar options where useful.
- Questions must be direct, specific, and understandable to someone with little or no nutrition knowledge.
- Ask about one clearly identifiable component or detail at a time when clarification is required.
- Provide clear answer choices where they make the response easier, while allowing a direct answer or an "I don't know" option.
- "I don't know" must be a legitimate answer, not a failure state. Ahuva must not pressure or shame the user.
- Avoid vague prompts such as "Tell me more about your cooking" when a precise question about the relevant component can obtain the information.
- Use plain language without sacrificing clinical accuracy. Do not imply that the user needs scientific knowledge to use Ahuva.

### 7.8 Clarification presentation — deliberately unresolved

The founder has agreed that clarification logic should be driven by individual meal components and their cardiovascular relevance. An example is a rice-specific clarification about rice type and intended quantity.

However, the founder has explicitly **not yet decided** whether the clarification experience itself should present all relevant questions together or take the user through them one page at a time.

Do not treat either presentation as approved. Keep this as an open product-design decision until the founder returns to it. The underlying logic in sections 7.5–7.7 is agreed independently of that presentation choice.

### 7.9 Required safeguards

- The experience is prospective: ask what the user intends to use and prepare, not what they already used.
- Do not assume that suggestions are confirmed ingredients.
- Do not ask questions unrelated to cardiovascular health or the practical guidance being developed.
- Do not ask users to provide scientific classifications or perform nutritional calculations.
- Do not invent ingredient quantities, batch yield, nutrient values, sodium values, or precision unsupported by the information available.
- Recommendations must account for the actual meal, relevant ingredient choices, intended batch quantity, and servings. If essential information is missing, ask or communicate uncertainty rather than fabricate a precise amount.
- Keep guidance non-judgmental. Do not imply that one ingredient or one meal alone determines a person's cardiovascular health.
- Preserve the user's intended dish and cuisine. Offer practical improvements without guilt, fear, or unnecessary replacement suggestions.

### 7.10 Acceptance standard for the clarification logic

The functional specification should not be considered complete until representative scenarios demonstrate that:

1. Ahuva understands a complete meal description and prepares relevant ingredient and seasoning suggestions without assuming what the user has.
2. Users can select suggested ingredients and add missing ones themselves.
3. Bulk-contributing ingredients receive relevant type and quantity questions where those details are needed.
4. Cardiovascular-impact ingredients such as oil are handled through familiar type identification and practical recommendations, rather than unnecessary retrospective or quantity-interrogation questions.
5. Ingredients with both functions are handled for both purposes without duplicate or irrelevant questions.
6. Every clarification can be traced to a cardiovascular-health reason and could affect the assessment or guidance.
7. Questions are direct, component-specific, and understandable without nutrition knowledge, with an "I don't know" path.
8. The system does not ask recipe-basics questions, repeat known information, assume the meal has already been cooked, or invent missing facts.
9. Recommendations use the intended batch quantity and servings where those are relevant, and uncertainty is made clear.
10. The user's intended meal, flavour, and cuisine are preserved.

### 7.11 Meal understanding and structure

**Status:** Founder-approved product direction; detailed knowledge sources, confidence thresholds, and test coverage remain to be specified.

Ahuva must understand the meal before suggesting ingredients. Its job is not simply to match a meal name to a fixed recipe. It must interpret what the user intends to prepare while staying within defined responsibilities.

**Understand, break down, and confirm**
- Interpret the user's description and identify the meal and its likely components.
- A meal may be one dish or a combination of several dishes.
- Recognise whether components are prepared separately, prepared together as one combined dish, or prepared in a mixture of both ways.
- Group likely ingredients under the preparation they belong to. Do not split ingredients that are part of one combined preparation, and do not merge separately prepared dishes into one ingredient group.
- For example, rice cooked with beans should be understood as one combined preparation; rice served with separately grilled fish should be understood as two preparations within one meal.
- Where the meal structure is genuinely unclear and affects ingredient suggestions, ask the user for a brief explanation rather than guessing.

**Ingredient suggestions**
- After understanding the meal and its structure, show relevant ingredient suggestions for the user to review.
- Present suggestions in two groups:
  1. **Common ingredients** — ingredients frequently used in that dish or preparation.
  2. **Other options** — recognised alternatives used in some versions.
- Where a meal has separate or combined components, organise the suggestions to match that structure.
- Suggestions are not facts about the user's intended recipe. The user chooses which ingredients they plan to use, rejects unwanted suggestions, and can add ingredients that are missing.
- Ahuva may suggest ingredients commonly used in a dish even when the user has not mentioned them, but every suggestion must be relevant and must remain clearly unconfirmed until the user selects it.
- Do not present one household, regional, or cultural version as the only correct version. Preserve the user's intended meal and allow different cuisines and preparation styles.
- If Ahuva cannot identify an unfamiliar or ambiguous dish with enough confidence to make useful suggestions, it must say so plainly and ask the user to describe it. It must not invent a dish identity or ingredient list to appear capable.

**Boundaries**
- Ahuva may interpret the user's description and suggest likely ingredients. It must not silently add ingredients to the user's confirmed selection.
- It must not use this stage to generate a different meal, offer unrelated recipes, provide unsolicited cooking instructions, or make unsupported nutritional claims.
- Its understanding must be based on the user's description and reliable food knowledge. The system must distinguish what the user stated, what Ahuva inferred as a likely possibility, and what the user later confirmed.
- Ahuva must prefer an honest clarification or statement of uncertainty over a confident but unsupported answer.

### 7.12 Intelligent ingredient assessment and low-friction clarification

**Status:** Founder-approved product principles; ingredient-by-ingredient rules and measurable test thresholds remain to be specified.

Ahuva must understand the role of each selected ingredient internally so it can decide what information matters. It should not expose technical ingredient classifications to the user or make the user do nutritional reasoning.

**Assess before asking**
- For each selected or user-entered ingredient, identify its role in the meal and whether its type, amount, or preparation could affect cardiovascular assessment or practical guidance.
- Recognise ingredients that contribute to the meal's bulk or yield, ingredients whose main relevance is cardiovascular, and ingredients that serve both roles. These are internal functional distinctions, not fixed labels that must be shown to users.
- Check what the user has already told Ahuva and what can be reliably understood from the available information.
- Identify only information that is genuinely missing and could change the assessment, ingredient recommendation, suggested amount, or practical guidance.
- If Ahuva already has enough information to proceed accurately, it must proceed without asking another question.

**Ask only when necessary**
- Every question must have a clear purpose connected to cardiovascular assessment or practical cardiovascular guidance.
- Ask only when the answer could meaningfully change that assessment or guidance.
- Do not ask merely because an ingredient was selected, because a field is available, or because Ahuva is following a fixed questionnaire.
- Do not repeat information the user has already supplied or ask the same thing in different words.
- Do not ask questions out of curiosity, to complete a generic recipe interview, or to make the interaction appear more thorough.
- Use familiar, direct language. The user should not need to know nutrition science or calculate quantities.
- If an answer is unknown, allow the user to say so. Do not pressure them or invent the missing information.

**Product standard: minimise effort without losing accuracy**
- Ahuva should do the reasoning in the background and ask the user only for information that is necessary.
- Unnecessary questions are a product failure, not a harmless extra step.
- Do not turn ingredient selection and clarification into a long nutrition or medical questionnaire.
- The existing five-question maximum in the Cooking direction is a ceiling, not a target or a reason to ask five questions. Ahuva should ask fewer questions whenever fewer are sufficient.
- The same principle applies throughout Kitchen Studio: understand first, use what is already known, ask only when necessary, and proceed when enough information is available.

**Acceptance checks**
Representative tests must show that Ahuva:
1. Correctly separates a meal into components while recognising combined, separate, and mixed preparation structures.
2. Groups ingredient suggestions under the correct component or combined preparation.
3. Presents common ingredients separately from other recognised options.
4. Keeps all suggestions unconfirmed until the user selects or enters them.
5. Handles unfamiliar or ambiguous dishes by asking for an explanation instead of inventing an answer.
6. Internally recognises ingredient roles, including ingredients that serve more than one role, without asking users to classify them.
7. Uses information already supplied and does not repeat questions.
8. Asks only questions whose answers could change cardiovascular assessment or practical guidance.
9. Proceeds without further questions when the available information is sufficient.
10. Keeps the interaction short and useful, without becoming a frustrating interview.

**Next product-definition work:** Continue Kitchen Studio step by step, with the founder deciding the next function. The clarification presentation remains open and must not be decided by assumption. No visual design, mock-up, Google Stitch work, engineering, or deployment is authorised by this directive.

### 7.13 Kitchen Studio as a working kitchen — entry dashboard and saved preparations

**Status:** Founder-approved product direction; detailed interaction, storage rules, and safety requirements remain to be specified.
**Implementation status:** Not authorised by this record.

Kitchen Studio must feel and function like a real, useful cooking workspace, not merely a chat prompt that asks what the user wants to cook. Its entry page should provide useful information and clear access to ongoing and previous preparations.

**Kitchen Studio entry page**
- Replace a bare "What do you want to cook?" prompt with a purposeful Studio entry/dashboard.
- Include a clear primary action such as **"I want to prepare something"**. Selecting it begins the agreed page-by-page meal-entry experience in sections 7.1–7.4.
- Provide a visible entry point (bar, icon, or equivalent) to preparations that are still available for use.
- Provide access to cooking history or previous preparations where useful.
- The exact layout, labels, visual treatment, and supporting information remain to be designed. This directive does not authorise visual design or implementation.

**One-meal and multi-meal preparation**
- At the appropriate point in the preparation journey, establish whether the user is preparing food for one eating occasion or preparing a batch intended to be used across multiple occasions or days.
- Keep this choice simple and avoid adding unnecessary steps.
- For a multi-meal preparation, retain the user-confirmed preparation details, including the food identity, confirmed ingredients and seasonings, relevant quantities/proportions, batch amount or yield where known, preparation date, and intended storage/use period where provided.
- Preserve the distinction between an intention to prepare food and food that the user confirms has actually been prepared. Do not treat planned ingredients as ingredients actually used until confirmed.
- Do not infer that food is still available or safe merely because the user originally planned to keep it for several days.

**Saved preparations and availability**
- Make confirmed multi-meal preparations retrievable from the Studio entry page.
- Prioritise preparations the user indicates are still available, rather than presenting the area as an undifferentiated archive.
- Each preparation should support clear user-controlled status updates, including:
  - **Available** — some of the preparation remains.
  - **Finished** — the user confirms none remains.
  - **Discarded** — the user confirms the remaining food was discarded.
  - **Needs attention** — storage duration or conditions indicate that the user should check food safety before eating.
- Support partial use over several occasions. Do not assume the whole batch is consumed when the user selects it for a meal.
- Let the user confirm when a preparation is finished or discarded. Do not automatically mark it finished based only on elapsed time or an estimated number of servings.
- Food safety guidance must be evidence-based and appropriately cautious. Ahuva must not guarantee safety from a date alone; storage conditions, food type, and handling may matter. Where safety cannot be established, advise caution rather than encouraging consumption.

**Reusing a saved preparation in a new meal**
- When the user selects an available saved preparation as part of a new meal, Ahuva should reuse its confirmed preparation context.
- Do not ask the user to re-enter ingredients or preparation details already stored and still relevant.
- Focus clarification on the new components, the amount of the saved preparation being used or eaten when needed, and any genuinely missing information that could change cardiovascular guidance.
- Distinguish the original batch from the new meal combination and from the portion the user actually consumes.
- Update availability only through user confirmation or a clear, user-approved interaction. Selecting or combining a saved preparation is not proof that it was eaten.

**Keep preparation, consumption, and completion distinct**
- **Prepared:** The user confirms the food has been made.
- **Consumed:** The user confirms they ate some of it; optional consumption logging records the actual portion and date/time.
- **Finished:** The user confirms no food remains.
- **Discarded:** The user confirms remaining food was thrown away.
- These states must not be treated as interchangeable. Preparing food does not prove consumption; selecting a saved preparation does not prove consumption; and consuming part of a batch does not mean the batch is finished.
- Preserve the shared dietary-history rules in sections 3 and 4. Only user-confirmed consumption belongs in consumption history.

**Product standard**
Saved Preparations should reduce repeated effort and give Ahuva useful continuity across cooking occasions. The Studio should remember what the user has prepared, reuse that context intelligently, and guide the user on the new meal without making them repeat the original work. It must remain simple, reliable, user-controlled, globally adaptable, and clinically and food-safety responsible.

**Open design work**
- Define the entry dashboard's essential information and navigation.
- Define the simplest point at which the user chooses one-meal versus multi-meal preparation.
- Define how preparation details are confirmed and saved.
- Define how remaining quantity or availability is updated without forcing precise tracking.
- Define storage-period and food-safety prompts by food type and relevant conditions.
- Define how saved preparations appear when the user starts a new meal.
- Define how actual consumption logging connects to batch availability without conflating the two.

### 7.14 Kitchen Studio homepage, kitchen status, and Grocery Intelligence

**Status:** Founder-approved product direction; detailed interaction rules and acceptance tests remain to be specified.
**Implementation status:** Not authorised by this record.

This section extends and clarifies section 7.13. Where earlier Kitchen Studio homepage descriptions conflict with this section, this section records the later founder-approved direction.

#### Kitchen Studio homepage structure

The homepage should feel like the entrance to a useful, intelligent working kitchen. It should immediately help the user understand their current kitchen and provide clear access to the main activities.

The agreed homepage structure is:

1. **Kitchen Status overview** — a short AI-generated interpretation of what the user's kitchen currently contains.
2. **Three primary destinations displayed in a grid**, in this order:
   - **Cooking** — the primary cooking experience with Ahuva.
   - **Pantry** — manage available ingredients and understand their functions.
   - **Grocery Intelligence** — work with Ahuva to identify and agree on useful groceries.
3. **Available Food / Saved Preparations** — a simple, scannable section showing preparations the user has confirmed are still available.

The first three destinations must be presented as a grid. Cooking has the first position and highest navigation priority, followed by Pantry and Grocery Intelligence. The exact grid dimensions, visual treatment, and responsive behaviour remain design details.

#### Kitchen Status overview — interpret, do not prescribe

**Purpose:** Give the user a concise, genuinely useful interpretation of the contents of their current kitchen.

- Use confirmed Pantry ingredients and confirmed Available Saved Preparations as the basis for the overview.
- Explain, in plain language, what the kitchen currently contains and what the combination of available foods contributes nutritionally.
- Where supported by the recorded information, it may describe the variety of food groups or nutritional contributions represented in the kitchen and practical possibilities arising from the current combination.
- This overview is interpretive only. It must not recommend ingredients to buy, identify shopping needs, or turn the summary into a grocery prompt. Grocery suggestions belong in Grocery Intelligence.
- Do not infer a nutritional deficiency, poor diet, or inadequate intake merely because an ingredient is absent from an incomplete Pantry record. Inventory is not proof of what the user eats.
- Make uncertainty and incomplete inventory clear. Do not claim to know quantities, freshness, or availability unless those facts are recorded and current.
- Keep the overview short, relevant, non-judgmental, and useful. Avoid repeating generic observations or manufacturing advice when there is nothing meaningful to add.
- Refresh or reconsider the interpretation when the confirmed kitchen contents materially change.

#### Available Food / Saved Preparations display

- Display preparations the user has confirmed are currently **Available**.
- Show each preparation in a simple, long, clickable bar or row.
- Each item must show its name and **how many days ago it was prepared** (or an equivalent clear date such as “Prepared today” or “Prepared yesterday”).
- This is preparation age, not a countdown of days remaining and not a claim about remaining shelf life.
- Selecting an item opens its details, where the user can review and edit relevant information and update its status, including marking it Finished or Discarded.
- Preserve the status and food-safety requirements in section 7.13. Do not infer that food is safe or unsafe from preparation age alone; storage conditions, food type, and handling may matter.
- Do not require the user to track exact remaining quantities if they cannot or do not wish to. Preserve simple, user-controlled availability updates.

#### Grocery Intelligence — collaborative, regionally grounded shopping support

**Purpose:** Help the user and Ahuva reach common ground on practical groceries that support the user's cardiovascular and wider health needs, preferences, and real circumstances. It must feel like Ahuva understands the person, not like a generic recommendation engine issuing a shopping list.

**Understand the user and shopping context**
- Establish where the user intends to shop or obtain groceries. This may be a named supermarket, grocery store, local market, shop, supplier, or online grocery service.
- Understand what products or ingredients are actually available from that source. Do not pretend to know a store's stock. Use reliable, current source information where available; otherwise ask the user, invite them to share available products, or clearly state uncertainty.
- Build regional understanding around the user's actual location and shopping context, without assuming that everyone in a country or region has the same food culture, access, or preferences.
- Consider practical affordability, preferred foods, familiar cuisines, accessibility, and seasonal availability where relevant. Ask when important information is missing instead of making assumptions.
- The user should not be burdened with repeated questions if relevant information is already known and current.

**Cross-reference relevant health needs**
- Assess potential grocery choices against the user's relevant, available health information and requirements, including cardiovascular conditions and risk factors, blood pressure and cholesterol considerations, relevant dietary restrictions, and clinically meaningful medication–food or condition–food safety considerations.
- Use only health information that is available, relevant, and appropriately consented for this purpose. Do not assume a diagnosis, medication, restriction, or health goal.
- Apply reliable clinical and nutrition evidence. Distinguish general nutritional value from a claim that a food is specifically suitable for an individual's clinical circumstances.
- Where a material safety concern or uncertainty cannot be resolved, explain the limitation and direct the user to appropriate professional advice rather than making an unsafe recommendation.

**Explore, recommend, explain, and reach agreement**
- Do not simply issue a list of foods the user should buy.
- Explore practical opportunities with the user, taking account of their existing Pantry and Available Saved Preparations so that recommendations are relevant and unnecessary duplication is avoided.
- Recommend ingredients or products that are realistically obtainable from the user's intended shopping source and appropriate to the user's circumstances.
- Explain in plain language why each item may be useful, what nutritional contribution it offers, and why it is relevant to the user's stated health needs. Explain important limitations or precautions as well.
- Consider practical alternatives when a suggested item is unavailable, unaffordable, unfamiliar, or unsuitable.
- Discuss the suggestions with the user and adapt them in response to their preferences and constraints. The goal is a mutually acceptable, practical shopping plan—not forced compliance.
- Recommendations must remain recommendations until the user agrees to include them in the intended shopping list. Do not silently add items or imply that the user has accepted them.

**Shopping list and purchase confirmation**
- Once the user and Ahuva have reached agreement, present the agreed recommendations as a clear, itemised shopping list.
- After shopping, show the agreed list so the user can select or tick the items they actually obtained.
- The user's selection of obtained items is the confirmation that those items were purchased. Add only the items the user selects as obtained to Pantry.
- Items not selected as obtained must not be added to Pantry. Keep unpurchased items separate from confirmed Pantry inventory; they may remain on the shopping list if the user wishes.
- Allow the user to correct the selection if they accidentally mark an item or later clarify what was purchased.
- Preserve the distinction between an agreed shopping plan, an item intended for purchase, and an item the user confirms they actually obtained.

**Product standard**
Grocery Intelligence must find the best achievable common ground between cardiovascular and relevant wider health needs, the user's preferences, regional availability, affordability, and practical access. It must understand before recommending, explain recommendations, adapt through discussion, and obtain clear user agreement. It must never recommend inaccessible products as though they were practical options or add unpurchased items to Pantry.

**Open design work**
- Define how the user identifies a shopping destination and how its available products are verified.
- Define how regional context is established and updated without stereotyping or unnecessary data collection.
- Define the concise health-context review and consent boundaries for grocery recommendations.
- Define the conversation pattern for exploring options and reaching agreement without excessive back-and-forth.
- Define how agreed recommendations are presented as a shopping list and how the user confirms items actually obtained.
- Define how substitutions, unavailable products, prices, and partial purchases are handled.
- Define acceptance tests for clinical relevance, regional realism, truthful stock information, user agency, and accurate Pantry updates.

No visual design, mock-up, engineering, production change, or deployment is authorised by this product directive.


## Ahuva delivery roadmap

The phased delivery sequence, shared foundations, batch exit criteria, current completion estimates, and release gates are maintained in [`AHUVA_DELIVERY_ROADMAP.md`](./AHUVA_DELIVERY_ROADMAP.md). Batch 1 — Unified Cooking remains the active implementation batch. The roadmap does not expand implementation authority beyond the existing isolated-branch approval.


## Latest implementation audit — 1 December 2026

- **Implemented on the isolated feature branch:** Preparation splitting now opens an editable two-part review. Ahuva does not split a preparation merely because its name contains “and”; the user must review both names and confirm the split.
- **Build evidence:** Vercel Preview deployment for commit `57534d7bcbb510693ebee09fa6c98809bb3d06ad` reached `READY`. Its build log confirms successful Next.js compilation, TypeScript completion, and static-page generation.
- **Not yet verified:** The new interaction has not yet received a separate automated interaction test or authenticated browser acceptance. The latest deployment's successful build is not product acceptance.
- **Still outstanding:** Authenticated preview sign-in and Ahuva journey testing; review of preparation recognition across combined and separate global dishes; confirmation of the clarification presentation; source approval and deterministic clinical/nutrition Guidance.
- **Governance:** PR #12 remains draft and unmerged. No database schema, migrations, production data, production configuration, external AI, or production release was changed.


## Shared foundation progress — Pot Math — 1 December 2026

- **Implemented in the isolated feature branch:** `src/lib/ahuva/food-composition.mjs` defines validation for source-attributed food-composition records; `src/lib/ahuva/pot-math.mjs` provides deterministic arithmetic for explicitly known edible gram weights.
- **Safeguards implemented:** source commercial-use approval gate; explicit preparation-state matching; per-100 g edible basis; no volume-to-mass inference; missing nutrients remain unknown; mixed units cannot be added; partial subtotals are never labelled meal totals; contribution-level provenance is retained.
- **Automated evidence:** 30 Ahuva tests passed, ESLint passed for the Ahuva experience and new modules, TypeScript passed, and the full application build passed on commit `bd9af5650b7616796e7a49483998823a4f100324`. The corresponding Vercel Preview deployment reached READY.
- **Specification:** see [POT_MATH_FOUNDATION_SPEC.md](./POT_MATH_FOUNDATION_SPEC.md).
- **Not implemented/authorised:** no food dataset imported, no provider selected, no Supabase schema or data changes, no clinical rules, no user-facing nutrition Guidance, and no Production changes.
- **Next:** complete the build check; then continue source-agnostic ingredient identity/provenance foundations while the founder's food-data pilot decision remains outstanding.

- **Final validation confirmation:** GitHub Actions run `46714681433` completed successfully: all 30 tests, ESLint, TypeScript and production build passed. Vercel Preview for the same code commit reached READY at `https://persifix-fbh4tu790-babatunmises-projects.vercel.app`. The modules remain foundational only and are not connected to user-facing Guidance.


## Food identity foundation progress — 1 December 2026

- **Implemented on isolated branch:** `src/lib/ahuva/food-identity.mjs` validates distinct ingredient and dish identities, user-entered versus catalogue-backed origin, multilingual/regional names, explicit variants, dish preparations and preparation states, and ingredient-use links.
- **State safeguards:** suggested, selected, and used-in-preparation are distinct. “Used” does not mean consumed. Amounts remain optional; when supplied they require a positive value and explicit unit.
- **Tests:** new tests cover user-entered identities, catalogue provenance, multilingual labels, variants, preparation states, ingredient-use states and optional quantities. GitHub Actions run `46715225919` passed all Ahuva tests, ESLint, TypeScript and the full application build. The latest Vercel Preview attempts were canceled as newer commits superseded them; no new Preview deployment is required for this non-UI foundation.
- **Specification:** [FOOD_IDENTITY_FOUNDATION_SPEC.md](./FOOD_IDENTITY_FOUNDATION_SPEC.md).
- **No persistence or dataset ingestion:** this is a pure validation contract; no Supabase schema, production data or third-party dataset was changed.

- **Final validation confirmation:** GitHub Actions run `46715225919` completed successfully for the food identity module: all Ahuva tests, ESLint, TypeScript and full application build passed. Vercel canceled the Preview attempts for these commits when newer branch commits superseded them; this is not a code-build failure. The previously READY Preview from the Pot Math code commit remains the latest confirmed deployment, and the food identity module has no user-facing integration yet.


## Nutrient unit normalisation progress — 1 December 2026

- **Implemented:** `src/lib/ahuva/nutrient-units.mjs` normalises explicit mass units (g, mg, µg/mcg) to mg and energy units (kJ/kcal) to kcal. Pot Math now uses the canonical values for aggregation while preserving original source values and units.
- **Safeguards:** dimensions must be explicit; volume units and unknown dimensions are rejected; no volume-to-mass conversion is attempted.
- **Validation:** GitHub Actions run `46716113287` passed 46 Ahuva tests, ESLint, TypeScript and the full application build. The subsequent workflow run `46716473154` also passed with the dependency-audit reporting step included.
- **No dataset or clinical activation:** nutrient identity mapping remains a reviewed source-adapter responsibility. No food dataset was imported and no user-facing Guidance is enabled.

## Dependency security remediation — 1 December 2026

**Status: Resolved on isolated branch**

- The original audit found 8 transitive development-dependency vulnerabilities: 7 moderate and 1 critical.
- Applied compatible lockfile updates: `cross-spawn` is now 7.1.2 and the affected `minimatch` dependency is now 11.0.10; related TypeScript-ESLint dependencies were updated.
- Regenerated the lockfile using npm 11.11.0 so Linux platform-specific `libc` selectors are retained for glibc/musl optional dependencies.
- Latest audit result: **0 vulnerabilities**.
- Latest validation run `46717968418`: 46 tests passed; ESLint, TypeScript and full application build passed.
- The current Vercel Preview check is blocked by Vercel's build-rate limit, not an application build failure. The new shared foundation has no user-facing integration; no additional Preview deployment is required at this stage.
- No Production dependency update or deployment has occurred.


## Latest consolidated validation — 1 December 2026

- GitHub Actions run `46719717969` passed all 62 Ahuva tests, ESLint, TypeScript and full application build.
- npm audit reported 0 vulnerabilities after compatible dependency updates.
- `package-lock.json` was regenerated using npm 11.11.0 and verified to retain Linux `libc` metadata, including glibc/musl selectors.
- The Vercel Preview check for the latest branch commit was rate-limited by Vercel. This did not affect the GitHub build or tests; the new foundation modules are not yet wired into user-facing journeys.


## Founder delivery pacing decision — 1 December 2026

- **Direction:** Continue building the agreed foundational product capabilities step by step. Do not spend current execution time on nonessential visual or interaction refinement where the experience is acceptable for now.
- **Review timing:** Defer the broad refinement pass until the important product foundations are in place; then review the experience end to end and make the necessary adjustments together.
- **Execution implication:** Prioritise working domain models, reliable data/provenance, deterministic calculations, clinical safeguards, and core user outcomes. Keep refinement observations recorded without repeatedly reopening stable surfaces.
- **Approval boundaries remain:** This direction does not approve a food dataset, data ingestion, database changes, external AI activation, merge, or Production release.


## Food-composition adapter foundation — 1 December 2026

- **Implemented on isolated branch:** `src/lib/ahuva/food-composition-adapter.mjs` validates source manifests and adapts explicitly mapped source records into the canonical food-composition contract.
- **Safeguards:** requires explicit commercial-use approval; matches catalogue source ID, record ID and version; rejects dish identities; preserves original source name, language, region, licence and attribution; does not infer nutrient identity.
- **Integration:** Pot Math now retains source food identity and provenance on each contribution.
- **Tests:** adapter tests cover source approval, version/record matching, user-entered identity mapping and an adapter-to-Pot-Math calculation. GitHub Actions run `46718612986` passed all 54 Ahuva tests, ESLint, TypeScript and full application build.
- **Specification:** [FOOD_COMPOSITION_ADAPTER_SPEC.md](./FOOD_COMPOSITION_ADAPTER_SPEC.md).
- **Boundary:** no provider selected, no dataset imported, no API client, no Supabase persistence, and no clinical Guidance.

- **Adapter validation confirmation:** GitHub Actions run `46718612986` passed all 54 Ahuva tests, ESLint, TypeScript and full application build. The adapter is now **implemented, tested and build-verified** on the isolated branch.


## Cooking session identity integration — 1 December 2026

- **Integrated into Cooking:** the final “Review meal details” action now validates the current session against the food identity and ingredient-use contracts.
- **Shared ingredients:** one stable ingredient identity is reused across the preparations the user explicitly selects; each preparation still has its own ingredient-use record and amount context.
- **State integrity:** ingredient assignments are recorded as `selected` for the intended meal. They are not treated as confirmed use or consumption. Free-text amounts are not parsed into weights or used for Pot Math.
- **Preparation state:** the current screen does not yet capture raw/cooked/processed/prepared state. The validator does not invent it; explicit preparation-state capture remains required before composition-backed calculations can be connected.
- **Validation:** GitHub Actions run `46719717969` passed 62 tests, ESLint, TypeScript and full application build; npm audit reported zero vulnerabilities.
- **Preview:** Vercel continues to rate-limit new Preview deployments. This UI logic is build-verified but still needs browser acceptance when Preview capacity is available.


## Explicit ingredient-to-food-record matching — 1 December 2026

- **Implemented:** `src/lib/ahuva/food-record-matching.mjs` validates a proposed ingredient identity against one exact source-backed food record.
- **Safeguards:** explicit user confirmation, exact ingredient identity, explicit ingredient-level preparation state, exact source/record/version for catalogue identities, complete source provenance, and explicit commercial-use approval are required.
- **No fuzzy matching:** the contract cannot rank, silently substitute, infer preparation state, or approve a dataset.
- **Important modelling decision:** preparation state for nutrition matching belongs to each ingredient use; a dish-level state must not be copied across ingredients because one dish can contain ingredients in different states.
- **Not yet connected:** the Cooking UI does not yet offer approved catalogue matching. These remain gated until an approved source is available.
- **Specification:** [FOOD_RECORD_MATCHING_SPEC.md](./FOOD_RECORD_MATCHING_SPEC.md).


### Ingredient-to-food-record matching validation
- GitHub Actions run [46727117945](https://github.com/Babatunmise/persifix/actions/runs/46727117945) passed: 68 tests, ESLint, TypeScript, full application build, and npm audit (0 vulnerabilities).
- The new ingredient matching contract is implemented and build-verified; UI capture and catalogue matching remain intentionally unconnected pending source approval and later product acceptance.


### Ingredient-level preparation state capture
- Cooking now supports an explicit optional state per ingredient use: raw, cooked, processed, or prepared.
- The default remains “not specified”; no state is inferred, and users can still complete ordinary meal-detail review without providing one.
- State is attached to the ingredient use, not the shared ingredient identity, allowing the same shared ingredient to have different states across dishes.
- Unsupported values are rejected and changes invalidate review. Food-record matching and nutrient calculations remain blocked without an explicit valid state and approved source record.
- See [FOOD_RECORD_MATCHING_SPEC.md](./FOOD_RECORD_MATCHING_SPEC.md).


- **Verification:** GitHub Actions run [46728107084](https://github.com/Babatunmise/persifix/actions/runs/46728107084) passed with 72 tests, ESLint, TypeScript, full application build, and 0 npm audit vulnerabilities. This run covers the ingredient-level preparation-state code.


## Latest Ahuva foundation and Preview correction — 1 December 2026

- **Global food alias resolution:** implemented as a source-agnostic, deterministic validation module on the stacked draft branch. Only reviewed, verified exact aliases can propose an identity; ambiguous matches are blocked and explicit user confirmation is required. No fuzzy matching, generated translations, ontology ingestion, UI integration, persistence, or nutrient calculation.
- **Alias specification:** [FOOD_ALIAS_RESOLUTION_SPEC.md](./FOOD_ALIAS_RESOLUTION_SPEC.md).
- **Validation:** GitHub Actions run [46733344804](https://github.com/Babatunmise/persifix/actions/runs/46733344804) passed 79 Ahuva tests, ESLint, TypeScript, full application build, and npm audit (0 vulnerabilities).
- **PR structure:** PR #12 remains draft/unmerged against `product-directory`; PR #13 remains draft/unmerged and stacked on PR #12. The alias foundation is therefore not yet part of the Product Directory base branch.
- **Preview configuration correction:** the Supabase public URL and anon key were initially scoped only to `ahuva/phase-1-short-term-cooking`. The same isolated, disposable Gate B Preview configuration has now also been added specifically for `ahuva/global-food-alias-foundation`. Production remains untouched.
- **Latest Preview build:** Vercel deployment `dpl_EhJ7mJ9C1rYo5i25FRwczq9Pb4qn` reached READY for commit `1687961fb3aacea21f4861c347747b8cb378d7a2`. This confirms build/deployment readiness only. The founder reported the earlier Preview showed “Supabase is not configured”; the branch-scoped variables have since been corrected and a fresh deployment built, but sign-in and authenticated journey still require browser verification.
- **Product status:** this remains a foundational build, not a finished Ahuva experience. Unified Cooking, source-backed nutrition, Clinical Guard, useful Guidance, and end-to-end product acceptance remain incomplete.
- **Governance unchanged:** no dataset approval or ingestion, database schema changes/migrations, production writes, external AI activation, merge, or Production deployment.


## Founder direction update — unified Cooking — 2 December 2026

Cooking now has one route. Short-term and Long-term Cooking are no longer separate user-facing journeys or delivery batches. Ahuva classifies the intended use of each relevant preparation during clarification, allowing one meal to contain both immediate-use and extended-use preparations. The detailed requirements and isolated-branch authorisation are recorded in `COOKING_EXPERIENCE_SPEC.md` and `EXECUTION_AUTHORIZATION_2026-12-01.md`. The implementation is in progress; no AI activation, database changes, merge, or production release is authorised.


## Unified Cooking implementation update — 2 December 2026

- **Branch / PR:** `ahuva/unified-cooking-route`, draft PR [#14](https://github.com/Babatunmise/persifix/pull/14), stacked on PR #13 and PR #12.
- **Implemented:** `/kitchen/cooking` now renders the single Cooking experience. Legacy short-term and long-term URLs redirect to the canonical route. The separate journey chooser and LongTermCooking orientation component were removed.
- **Lifecycle foundation:** each preparation has an explicit intended-use value captured during clarification: one occasion, across several days, or undecided. Missing/unsupported values remain unknown; extended-use handling requires explicit selection.
- **Validation:** GitHub Actions run [46834500471](https://github.com/Babatunmise/persifix/actions/runs/46834500471) passed the Ahuva test suite, ESLint, TypeScript, dependency-audit gate, and full application build.
- **Preview environment:** branch-scoped Preview-only Supabase URL and anon key have been added for the isolated disposable Gate B project. The current READY deployment predates this environment-variable addition; a fresh Preview build is needed before sign-in testing.
- **Not yet implemented:** AI selection of which preparations need the lifecycle question, extended-use batch/yield details, evidence-based storage guidance, DeepSeek integration, and authenticated browser acceptance.
- **Governance:** PR #14 remains draft/unmerged. No database changes, dataset ingestion, external AI activation, merge, production changes, or Production deployment.


## Founder requirement — AI-led meal decomposition — 2 December 2026

Ahuva must interpret a user's natural-language meal entry as one meal containing distinct preparations. For example, “rice with vegetable soup” must be decomposed into separate rice and vegetable-soup preparations, linked to the same meal while retaining independent ingredient, quantity, method, lifecycle and assessment records. Ahuva must determine independently which preparations need intended-use clarification: rice may be for one occasion while vegetable soup is intended across several days. It must ask only relevant follow-ups, never copy one preparation's lifecycle answer to another, and allow natural correction. AI interpretation is not user confirmation; external AI integration and activation remain separately gated. See the authoritative requirements and acceptance criteria in `COOKING_EXPERIENCE_SPEC.md`.
