# Ahuva free public launch

## Approved product direction

- Public access; no signup or account creation.
- Free and unlimited for ordinary users.
- No payment or subscription requirement.
- Short onboarding collects a preferred name and meal goals.
- The profile is stored in the existing `public.profiles` table and associated with Supabase anonymous authentication.
- Meal assessments use the saved name and goals to personalise the guidance.
- Founder traction metric: total successful meal assessments, counted from `public.ahuva_assessments`. The count is private and should not be exposed in the public user interface.

## Data and continuity

The browser establishes an anonymous Supabase identity. The profile and meal assessments are stored server-side against that identity. This supports continuity across ordinary visits in the same browser. Clearing browser data or losing the anonymous auth session can make the profile inaccessible; there is no cross-device recovery without a separate identity mechanism.

The onboarding disclosure must explain that the preferred name and selected meal goals, along with the meal, ingredients and clarifications, are sent to DeepSeek for the requested personalised assessment.

## Infrastructure safeguards

"Unlimited" is the user-facing policy. Retain invisible abuse protection and infrastructure cost controls; do not introduce arbitrary ordinary-user quotas.

## Release gates

- The migration `20270101120000_ahuva_free_public_launch.sql` removes the three-assessment and subscription checks from the database RPCs.
- The migration `20270101130000_ahuva_private_generation_count.sql` ensures the all-user generation total is never returned by public assessment APIs.
- Apply and test the migration in the isolated test project before Production.
- The existing Production DeepSeek approval gates remain unchanged. Production AI must not be enabled until the founder explicitly approves that release gate.
- Paddle work remains paused and must not be merged or deployed as part of this launch.
- No Production database or Production Vercel settings are changed by this branch.

## Founder metric

The authoritative total is `select count(*) from public.ahuva_assessments;`. Each row represents one successfully generated and saved meal assessment. Do not count failed or abandoned attempts.
