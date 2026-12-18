# Markaz Automation — Web app

A responsive reseller operations dashboard for Pakistan. This app lives in `/web` so the existing Android project at the repository root remains untouched.

## Stack
- Next.js 15 + React 19 + TypeScript
- Server-side Gemini API route for product copy generation
- Supabase Auth (email/password), cookie-based sessions, and user-scoped product persistence with Row Level Security
- Provider-ready integration configuration for Markaz, Meta, WhatsApp Cloud API, TikTok Content Posting API, and Supabase

## Run locally

```bash
cd web
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000. Without credentials, the dashboard and demo catalogue still work. Add `GEMINI_API_KEY` to `.env.local` to activate AI Studio. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to enable login and persistent products. The publishable key is designed for client use; database access is restricted by RLS. Never expose a Supabase secret/service-role key in browser code or commit it.

## Validation

Run `npm run lint` and `npm run build` from the `web` directory before deploying. GitHub Actions runs both checks for changes to this directory.

## API
- `GET /api/health` — reports which provider credentials are configured (never returns secrets).
- `POST /api/ai/generate` — generates a product listing and social captions using Gemini.
- `GET/POST /api/products` — authenticated, user-scoped product persistence via Supabase RLS.

## Integration status and constraints
- **Markaz:** Markaz documents an Export to My Store workflow for Shopify CSV, WooCommerce CSV and Excel. The web app includes a generic CSV product importer. The public materials reviewed do not document a general-purpose public reseller API; Markaz says orders from an external store are placed manually in the Markaz account. Do not scrape authenticated sessions: Markaz's terms prohibit automated data extraction without prior express permission.
- **WhatsApp:** Use the official WhatsApp Business Cloud API. Requires a Meta business portfolio, WhatsApp Business Account, business phone number, token, approved permissions and webhook setup.
- **Meta:** Page/Messenger integrations require the correct Graph API permissions and app review. Marketplace listing automation is not assumed to be available to ordinary apps/accounts.
- **TikTok:** Content Posting API requires a registered app, OAuth user authorization and approved scopes. Direct posts remain private until the app passes TikTok's audit. The app must display creator settings and collect consent before posting.
- **Supabase:** Run `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor, configure the Project URL and publishable key, and enable email authentication. Login, sign-up and product persistence are wired to Supabase; orders, inbox and automation execution still need their service workflows.

## Current scope
The dashboard, demo catalogue, CSV product import, Supabase email authentication, user-scoped product API, integration status view, health endpoint, Gemini copy-generation endpoint and signed WhatsApp webhook are implemented. CSV imports and manual product drafts are saved to Supabase when configured. Orders, inbox persistence, OAuth flows, webhook event queue, live provider sync and publishing still require implementation and provider credentials.
