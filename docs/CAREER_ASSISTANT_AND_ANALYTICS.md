# Barb AI and visitor analytics

## Local startup
1. Use Node 24 (the repo's existing runtime) and run `npm ci`.
2. Run `npm run dev` and open http://localhost:3000.
3. The assistant works immediately without an AI account or tokens. Open it from the lower-right corner; desktop visitors receive the panel once per tab, while mobile visitors get the launcher.
4. Edit the public, curated answer rules in `src/features/career-assistant/knowledge.ts`. Education, experience, and projects also draw from the existing portfolio data. Do not add confidential client or personal information.

## Enable real visitor counts on Vercel
1. Open the existing Vercel project, **my-profile-resume**, and add an Upstash Redis integration/database from Marketplace or an existing HTTPS Redis REST database from Upstash.
2. Add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` to the project's production environment variables. The integration's `KV_REST_API_URL` and `KV_REST_API_TOKEN` names also work. Check the provider's current pricing/usage limits. Use separate databases for preview/development so tests do not inflate production counts.
3. Set `ANALYTICS_ADMIN_PASSWORD` to a unique random password of at least 20 characters. Keep it secret; use the server-side Vercel environment variables, never NEXT_PUBLIC variables. To generate: `openssl rand -base64 32`.
4. Redeploy the Vercel project. Visit the homepage, verify the counter, refresh (the same tab should not count twice), and open a new tab to test another visit. Private analytics: https://my-profile-resume.vercel.app/analytics — enter username **admin** and your chosen password in the browser's sign-in prompt. Close the browser session to clear cached Basic authentication; rotate the secret if needed. The dashboard is disabled (404) when no strong password is set.
5. Verify daily counts, assistant interactions and tracked links. Use Export CSV to download the last 30 days.

## Counting and privacy
A visit is an anonymous tab session, deduplicated across refreshes for up to 48 hours; another tab or new session can count again. Unique browsers are an approximate HyperLogLog estimate, not identified people. Clearing storage, private browsing, bots and browser storage restrictions can affect the counts. This is not fraud-resistant analytics. Storage failures show “Visits unavailable,” never a fabricated number. Historic visits before deployment cannot be reconstructed. Dates are UTC. The dashboard displays totals and tracked assistant/footer link interactions, not all clicks on every project card. No chat text or personal contact info is stored or transmitted by the assistant. Rate of counted interactions is capped at 100 per recorded tab visit. The privacy page describes browser identifiers, retention and external service practices. The owner should review it before publication.

## Deployment
The app retains Next.js Pages Router and Mantine. No added npm dependencies. Replace the existing placeholder WhatsApp button with the career assistant. Deploy through your existing Vercel-connected GitHub repository. Keep the original portfolio sections and assets.

## Checks
`npm run typecheck`, `npm run lint`, `npm run build`, and `npm run test:features`.
The feature tests cover answer routing and analytics input checks, API failure states and simulated idempotency; production Redis connection must be verified after configuration.
