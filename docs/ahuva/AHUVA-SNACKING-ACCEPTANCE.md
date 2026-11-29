# Ahuva Snacking — acceptance criteria

## Product behaviour
- [ ] A user can describe a snack without being pushed into a different food choice.
- [ ] A user can optionally enter the product/brand name.
- [ ] A user can optionally attach a front-of-pack photo and a nutrition-panel photo.
- [ ] Photos are visibly identified as local-only references; there is no implication that they have been analysed.
- [ ] JPEG, PNG and WebP previews work. Unsupported formats and files over 8 MB are rejected with a useful message.
- [ ] The declared serving size is required; it is never silently assumed.
- [ ] The user can enter servings planned and exact per-serving sodium, saturated fat and fibre values.
- [ ] Missing label values remain missing. The app never fabricates or estimates them.
- [ ] The displayed portion weight and nutrient amounts are deterministic multiplications of the user-entered values.
- [ ] Editing any input invalidates the previous result until the user reviews again.
- [ ] The result explains the limits of user-entered label data and avoids diagnosis, treatment advice, guilt or restrictive scoring.

## Privacy and safety
- [ ] No image upload, AI call, product lookup, analytics event containing food data or persistence occurs in this implementation.
- [ ] No external-AI approval flag is enabled.
- [ ] No production Supabase bucket, storage policy, migration or schema change is introduced.
- [ ] No clinical assessment is presented as product-verified or personalised medical advice.

## Engineering verification
- [ ] Vercel preview deployment reaches READY for the latest branch commit.
- [ ] GitHub required checks pass for the latest branch commit.
- [ ] Manual authenticated browser testing covers Kitchen navigation, mobile layout, keyboard interaction, photo selection/removal, invalid files, and label arithmetic.
- [ ] Accessibility review checks labels, focus visibility, keyboard access, status announcements and contrast.
- [ ] Regression review confirms Kitchen Studio PR #10 and production remain untouched.

## Future photo-intelligence release gate
- [ ] Exact consent copy/version and third-party processing terms approved.
- [ ] Private storage bucket and owner-scoped policies provisioned in an approved non-production environment first.
- [ ] Upload limits enforced by storage configuration and verified server-side against actual stored objects, not client-declared size alone.
- [ ] Retention and failed-upload cleanup verified.
- [ ] HEIC/HEIF conversion or rejection path verified.
- [ ] Provider response schema, confidence handling, prompt-injection resistance and image-content boundaries tested.
- [ ] Exact product/variant lookup has source provenance and licensing review.
- [ ] Clinical review approves the cardiovascular explanation and any decision rules.
- [ ] User confirms extracted product identity and uncertain label values before calculations.

## Arithmetic examples for manual QA

- Per serving: 30 g serving, 2 servings planned, sodium 120 mg/serving → 60 g portion and 240 mg sodium.
- Per 100 g: 45 g portion, sodium 400 mg/100 g → 180 mg sodium.
- Salt conversion: 50 g portion, salt 1.5 g/100 g, sodium left blank → 0.75 g salt, equivalent to 300 mg sodium.
- Missing data: if fibre is blank, the result must not display a fibre value.
