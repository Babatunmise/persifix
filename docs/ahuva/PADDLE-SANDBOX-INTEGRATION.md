# Ahuva Paddle Sandbox Integration

Status: implementation committed to `feature/paddle-sandbox-ahuva`; sandbox verification is not complete.

## Scope and safety

- Uses Paddle Sandbox only.
- Uses the Ahuva USD $5/month sandbox price.
- Leaves all Paystack routes and configuration untouched.
- Does not change Production Vercel variables, the live Paddle account, the Production Supabase database, or the production domain.
- The migration must only be applied to the isolated test Supabase project until separately approved.

## Vercel environment

The following variables are scoped to Preview deployments for the branch `feature/paddle-sandbox-ahuva` only:

- `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` — sandbox client-side token.
- `NEXT_PUBLIC_PADDLE_PRICE_ID` — Ahuva monthly sandbox price.
- `NEXT_PUBLIC_PADDLE_ENVIRONMENT=sandbox`.
- `AHUVA_PADDLE_CHECKOUT_SIGNING_SECRET` — server-only HMAC key binding the authenticated Sanctos user to checkout custom data.
- `AHUVA_PADDLE_WEBHOOK_RPC_SECRET` — server-only key authorising the restricted Supabase webhook RPC.

The Paddle notification destination must be created in the Sandbox dashboard. Store its generated endpoint secret as `PADDLE_WEBHOOK_SECRET`, scoped to this branch's Preview environment only. Never use a live notification secret here.

## Checkout and identity binding

1. The subscription page initializes Paddle.js in sandbox mode.
2. The authenticated, email-verified user requests checkout metadata from `/api/payments/paddle/checkout`.
3. The server signs the user ID and issue timestamp with `AHUVA_PADDLE_CHECKOUT_SIGNING_SECRET`.
4. Paddle Checkout receives the configured price ID, customer email, and signed custom data.
5. The webhook verifies the raw request body using Paddle's `Paddle-Signature` header and `PADDLE_WEBHOOK_SECRET`.
6. The webhook validates the signed user association, exact configured price ID, USD currency, and monthly billing cycle.
7. Only then does it call `apply_ahuva_paddle_subscription_event` with the private RPC secret.

The success page reads subscription access from Supabase. A browser redirect or client-side checkout completion does not grant access.

## Database migration

Apply `supabase/migrations/20270101090000_ahuva_paddle_sandbox_subscriptions.sql` only to the isolated test Supabase project. It:

- Adds Paddle to the subscription provider constraint.
- Stores the Paddle webhook RPC secret as a SHA-256 hash in the private schema.
- Adds ordered webhook event tracking.
- Applies subscription lifecycle updates through a restricted RPC.
- Prevents a Paddle event from silently replacing another provider's active subscription.

## Paddle Sandbox notification destination

After a sandbox deployment is available, create a URL notification destination pointing to:

`https://<sandbox-deployment-host>/api/payments/paddle/webhook`

Subscribe to:

- `subscription.created`
- `subscription.activated`
- `subscription.updated`
- `subscription.canceled`
- `subscription.past_due`
- `subscription.paused`

Copy that destination's endpoint secret into the branch-scoped Vercel Preview variable `PADDLE_WEBHOOK_SECRET`. Do not paste the secret into chat or commit it.

## Remaining validation

- Confirm the build and TypeScript checks pass.
- Apply the migration to the isolated test database.
- Configure the sandbox notification destination and its endpoint secret.
- Complete a sandbox checkout with Paddle's test payment method.
- Confirm the signed webhook updates the correct user subscription.
- Confirm access is granted only after webhook processing and is revoked/changed on lifecycle events.
- Review webhook retries, duplicate delivery, and stale event handling.
- Do not merge or deploy to Production until the founder approves the provider decision and production release.
