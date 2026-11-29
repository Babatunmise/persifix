# Ahuva Snacking — first implementation boundary

Status: approved for isolated experience implementation; not approved for production release.

## Product purpose
Help people enjoy the snacks they want while making informed choices about portions and cardiovascular health. Ahuva guides rather than polices; no guilt, universal good/bad food labels, or unsolicited replacement of the user's intention.

## First experience
- User can describe a snack in natural language.
- User can optionally photograph the front of a package and its nutrition/ingredients panel.
- Photo inputs are validated as images and bounded to 8 MB each.
- The first implementation keeps selected photos local to the browser page. It does not upload or transmit them.
- The experience clearly states that product identification, external research, AI analysis and nutritional guidance are not yet connected.

## Intended future analysis flow
1. Identify the exact product and variant from packaging/barcode/label.
2. Extract label values with confidence and preserve units and declared serving size.
3. Verify product details against a reliable source appropriate to the product's market and formulation.
4. Ask the user to clarify when identity, serving size or label text is uncertain.
5. Calculate portions and relevant nutrient amounts deterministically from verified data.
6. Explain only relevant cardiovascular considerations (for example sodium, saturated fat, fibre, carbohydrate/fibre context and overall dietary pattern).
7. Offer optional practical adjustments while preserving enjoyment.

## Safety and privacy requirements
- Never infer or invent nutrient values from a photo.
- Separate label OCR, verified product data and AI-generated explanations.
- Show the serving size and data source behind numerical guidance.
- Product formulations and serving sizes can vary by country and product variant.
- Do not infer an individual diagnosis or change clinical treatment.
- Keep image processing off until external-AI consent, contractual, regional, retention, security and privacy safeguards are approved.
- No production nutrition calculations until global food-source coverage, nutrient completeness, preparation states and commercial rights are validated.
- Delete images after processing unless the user explicitly consents to a defined retention purpose.
- Do not store photos in browser local storage.

## Explicitly out of scope
- Kitchen Studio/Cooking changes.
- Eating Out.
- Calorie logging, streaks, mandatory diaries or restrictive scoring.
- Database migrations, production schema changes, production deployment or external-AI gate changes.
