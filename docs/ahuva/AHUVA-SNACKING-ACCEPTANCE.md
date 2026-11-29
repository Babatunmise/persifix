# Ahuva Snacking — acceptance criteria

## Product behaviour
- [x] A user can describe a snack without being pushed into a different food choice.
- [x] A user can optionally enter the product/brand name.
- [x] A user can optionally attach a front-of-pack photo and a nutrition-panel photo.
- [x] Photos are visibly identified as local-only references; there is no implication that they have been analysed.
- [x] JPEG, PNG and WebP previews work. Unsupported formats and files over 8 MB are rejected with a useful message.
- [x] The user can select per-serving or per-100-g label basis.
- [x] Per-serving calculations require a declared serving size and planned serving count; per-100-g calculations require a planned portion weight.
- [x] The user can enter sodium (mg), salt (g), saturated fat (g) and fibre (g) on the selected label basis.
- [x] If sodium is absent but salt is supplied, the helper converts salt to sodium equivalent; directly entered sodium takes precedence when both are supplied.
- [x] Missing label values remain missing. The app never fabricates or estimates them.
- [x] The displayed portion weight and nutrient amounts are deterministic calculations from user-entered values.
- [x] Editing inputs invalidates the previous result until the user reviews again.
- [x] If a user provides snack details without enough portion information, the page explains what is needed rather than silently failing.
- [x] The result explains the limits of user-entered label data and avoids diagnosis, treatment advice, guilt or restrictive scoring.

## Privacy and safety
- [x] No image upload, AI call, product lookup, analytics event containing food data or persistence occurs in this implementation.
- [x] No external-AI approval flag is enabled by this branch.
- [x] No production Supabase bucket, storage policy, migration or schema change is introduced.
- [x] No clinical assessment is presented as product-verified or personalised medical advice.

## Engineering verification
- [x] Vercel preview deployment reaches READY for commit `baf07725`.
- [x] GitHub checks pass for commit `baf07725`.
- [x] CI runs changed-file lint, six arithmetic tests, TypeScript, Next.js production build, dependency audit and isolated PostgreSQL/security tests.
- [ ] Authenticated browser testing covers Kitchen navigation, mobile layout, keyboard interaction, photo selection/removal, invalid files and label arithmetic.
- [ ] Accessibility review checks labels, focus visibility, keyboard access, status announcements and contrast.
- [ ] Regression review confirms Kitchen Studio PR #10 and production remain untouched after final review.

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
