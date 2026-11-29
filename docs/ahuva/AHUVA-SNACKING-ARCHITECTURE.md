# Ahuva Snacking — first implementation boundary

Status: approved for isolated experience implementation; not approved for production release.

## Product purpose
Help people enjoy the snacks they want while making informed choices about portions and cardiovascular health. Ahuva guides rather than polices; no guilt, universal good/bad food labels, or unsolicited replacement of the user's intention.

## First experience
- User can describe a snack in natural language.
- User can optionally photograph the front of a package and its nutrition/ingredients panel.
- Photo inputs are validated as images and bounded to 8 MB each.
- Selected photos stay local to the browser page. They are not uploaded or transmitted.
- Users select the label basis (per serving or per 100 g). Per-serving review requires the declared serving weight and planned serving count; per-100-g review requires the planned portion weight.
- Users can enter sodium (mg), salt (g), saturated fat (g) and fibre (g) on the selected basis. When sodium is absent, salt is converted to sodium equivalent using 1 g salt ≈ 400 mg sodium; directly entered sodium takes precedence if both are present.
- A deterministic client-side calculation scales only those user-entered label values to the stated portion. It does not infer missing values or claim to have verified the product.
- The experience clearly states that photo identification, external product research and AI analysis are not yet connected.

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

## Image-processing integration contract (implementation in progress)

### Transfer architecture
- Do not send image bytes through a Vercel Function request body. The standard request/response payload limit is 4.5 MB; larger request-body support is a separate opt-in beta with additional platform requirements.
- Use an authenticated, private Supabase Storage bucket and an owner-scoped object path.
- The server issues an upload token only after authentication, rate limiting, an exact consent-version match and both external-AI approval flags.
- The browser uploads directly to private storage. Never expose a public object URL.
- The processing service retrieves the object using the authenticated user's access and sends it to the approved vision provider only after the same approval checks.
- Delete the object immediately after processing. A server-side retention/cleanup mechanism is required for interrupted requests and failed deletions before the provider gate can be enabled.
- Do not store images in user profiles, general-purpose records, analytics or logs.

### Provider contract
- The current candidate is DeepSeek's `deepseek-flash` vision-capable model. It supports JPEG, PNG and WebP image inputs. HEIC/HEIF must be converted safely before upload or rejected with a clear user message.
- Vision output is an extraction candidate, not verified product truth. It may identify a brand, product name, variant, barcode and visible label text, but must return uncertainty rather than guess.
- Numeric label values must retain their units and the exact declared serving basis. An unreadable field is `null`, not an estimated value.
- Product research is a separate step. A product database match must be checked against exact barcode/variant and shown with source provenance and a confidence caveat. Community-contributed data must never silently override the photographed label.
- No cardiovascular advice or portion calculation is generated from the vision response alone.

### Required configuration and gates
- `SANCTOS_EXTERNAL_AI_APPROVED=true`
- `SANCTOS_SNACK_IMAGE_AI_APPROVED=true`
- `SANCTOS_SNACK_IMAGE_CONSENT_VERSION` must equal the consent version supplied by the user.
- `SANCTOS_SNACK_IMAGE_BUCKET` must name an existing private bucket with owner-scoped upload, read and delete policies.
- A retention cleanup process and approved provider/data-processing terms are mandatory before enabling either gate.

### Current implementation boundary
- The authenticated upload-token endpoint has been added, but all approval checks remain closed by default.
- No bucket has been created or configured in the live Sanctos Supabase project. No storage policies or migrations have been applied.
- No image is uploaded by the current UI; no provider is called; no AI analysis or product research is active.
- The upload endpoint is not yet connected to the UI or a processing endpoint.


## Current usable manual-review path

The Snacking screen now supports a real, limited label-based review without external services:
- Users describe the snack and may enter its brand/product name.
- Users can keep a front-of-pack photo and a nutrition-panel photo locally for their own reference. Supported preview formats are JPEG, PNG and WebP; HEIC/HEIF is rejected with a clear message until safe conversion is implemented.
- Users select whether the packet values are listed per serving or per 100 g. For per-serving labels they enter the declared serving size and number of servings; for per-100-g labels they enter the planned portion weight.
- Users can enter sodium (mg), salt (g), saturated fat (g) and fibre (g) on the selected basis. If sodium is absent but salt is supplied, the app converts salt to sodium equivalent using the 2.5:1 salt-to-sodium relationship. If both are supplied, the directly printed sodium value takes precedence.
- The app scales the entered values to the selected portion deterministically. It does not estimate or fill missing values.
- The screen explains the relevance of the entered nutrients in general terms and clearly labels the calculation as based on user-entered values, not verified product data or personalised medical advice.
- No values are persisted, no photos leave the page, and no external provider or product database is called.

This is a functional manual-review foundation, not completion of the originally intended photo-recognition and product-research journey. That journey remains blocked on the approvals and infrastructure listed above.
