# Ahuva final-readiness hardening

This change set preserves the approved public launch policy: free, unlimited ordinary use, no signup and no subscription.

## Security and operating controls

- Meal assessments are saved only through the authenticated Ahuva API after successful AI validation.
- The database write RPC now requires the caller's authenticated user ID and a server-held secret. The previous client-callable RPC signature is removed.
- The secret is stored in the private database schema and as the Vercel Production-only environment variable `AHUVA_ASSESSMENT_WRITE_SECRET`. Never expose it to browser code, logs or client responses.
- The two AI routes apply three invisible controls: the existing per-user limiter, a platform-IP limiter using a keyed HMAC (90 requests per IP per 60 seconds), and a global burst guard (600 AI requests per 60 seconds). These are infrastructure abuse safeguards, not a user plan or assessment quota.
- The private generation-count RPC is protected by the same server-held secret. The metrics API additionally checks a fixed founder-user-ID allowlist from `AHUVA_FOUNDER_USER_IDS`.

## Profile and privacy

- Existing users can edit their saved name and meal goals.
- The Privacy and data page describes saved profile and assessment fields, DeepSeek processing, anonymous browser-session limitations and the deletion-request process.
- Users can submit one pending data-deletion request per anonymous profile. The private founder dashboard lists pending requests and supports confirmed fulfilment, clearing the Ahuva name and meal-goal fields and deleting the user's saved Ahuva meal assessments. Other shared profile fields, the anonymous Supabase Auth record and a minimal deletion-request status record remain; information already processed by DeepSeek is not deleted. Submission is not immediate deletion.
- Deletion requests are protected by row-level security and users can only create or read their own requests.

## Private founder metric

Open `/internal/ahuva` in the browser session associated with one of the allowlisted founder profiles. The API verifies the authenticated user ID before returning the total. The count includes assessments that passed AI validation and were successfully saved.

## Production rollout order

1. Validate this branch and run the Ahuva test suite, lint, TypeScript and production build.
2. Apply migrations `20270101150000_ahuva_final_readiness_hardening`, `20270101160000_ahuva_deletion_request_fulfilment` and `20270101170000_ahuva_global_request_guard` to Production, in order.
3. Insert the production secret into `private.ahuva_assessment_write_config` using the value held in Vercel Production's `AHUVA_ASSESSMENT_WRITE_SECRET`. Do not put the secret in source control.
4. Deploy the merged release branch to Vercel Production and verify both canonical domain aliases.
5. Verify anonymous profile editing, deletion-request insertion, IP throttling and private founder metrics.
6. Complete a real meal assessment before declaring launch readiness.

## Known limitations

- Browser-based anonymous profiles cannot be recovered across devices or after browser data is cleared.
- Deletion requests require an operator fulfilment step; the request endpoint does not directly delete Supabase Auth users or third-party provider records.
- The verified Canadian Nutrient File 2026 catalogue is expanded from 27 to 80 foods and from 216 to 640 supported nutrient observations. Each record is explicitly mapped to its published food code and preparation state, and tagged with region_code=CA. It remains a Canadian reference dataset, not a globally representative food database; expand other regions only with documented licensing, provenance and validation.
- The per-user, per-IP and global burst guards reduce abuse and sudden request spikes, but are not a guaranteed monetary spend cap. A provider-side DeepSeek billing alert or budget must still be configured in the DeepSeek account; Ahuva cannot currently read or enforce the provider's billed USD balance.
- No payment integration is included in this release.
