# SK Growth Studio — permanent workspace module

Adds a persistent business workspace at /studio to the existing Next.js app.

## Included
- Supabase migration 002 for private leads, projects, payments actually received, and content jobs.
- Authenticated API with per-user ownership filters and row-level security.
- Gemini drafting endpoint for outreach, proposals, social captions and creative briefs.
- Responsive /studio interface for CRM, project delivery, content drafting and payment tracking.

## Activation
1. Apply web/supabase/migrations/002_sk_growth_studio.sql after migration 001 in Supabase SQL Editor.
2. Set Supabase Project URL and Publishable key in the deployment environment.
3. Set GEMINI_API_KEY as a server-only secret to activate AI drafting.
4. Deploy the web app and test /login, /studio and /api/health.

## Not live yet
Automated prospect discovery, outbound messaging, social OAuth/publishing, payment gateway, automatic payouts, background queue, file delivery, monitoring and backups. These require authorized provider accounts and further implementation/testing. No fake leads, orders, reviews or income are created. The app does not send messages or publish posts automatically.

For account ownership, agreements and payment setup, involve a parent/guardian. Do not store passwords, card details or provider access tokens in business records.
