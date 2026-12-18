# Markaz Automation — Web app

A responsive reseller operations dashboard for Pakistan. This app lives in `/web` so the existing Android project at the repository root remains untouched.

## Stack
- Next.js 15 + React 19 + TypeScript
- Server-side Gemini API route for product copy generation
- Provider-ready integration configuration for Markaz, Meta, WhatsApp Cloud API, TikTok Content Posting API, and Supabase

## Run locally

```bash
cd web
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000. Without credentials, the dashboard and demo catalogue still work. Add `GEMINI_API_KEY` to `.env.local` to activate AI Studio. Secrets must only be set in server-side environment variables and must never be committed.

## API
- `GET /api/health` — reports which provider credentials are configured (never returns secrets).
- `POST /api/ai/generate` — generates a product listing and social captions using Gemini.

## Integration status and constraints
- **Markaz:** Markaz documents an Export to My Store workflow for Shopify CSV, WooCommerce CSV and Excel. The web app includes a generic CSV product importer. The public materials reviewed do not document a general-purpose public reseller API; Markaz says orders from an external store are placed manually in the Markaz account. Do not scrape authenticated sessions: Markaz's terms prohibit automated data extraction without prior express permission.
- **WhatsApp:** Use the official WhatsApp Business Cloud API. Requires a Meta business portfolio, WhatsApp Business Account, business phone number, token, approved permissions and webhook setup.
- **Meta:** Page/Messenger integrations require the correct Graph API permissions and app review. Marketplace listing automation is not assumed to be available to ordinary apps/accounts.
- **TikTok:** Content Posting API requires a registered app, OAuth user authorization and approved scopes. Direct posts remain private until the app passes TikTok's audit. The app must display creator settings and collect consent before posting.
- **Supabase:** Add URL/keys and implement migrations, authentication and row-level security before multi-user production use.

## Current scope
The dashboard, demo product catalogue, CSV product import, automation preference toggles, integration status view, health endpoint, Gemini copy-generation endpoint and signed WhatsApp webhook are implemented. Imported CSV rows are drafts held in browser memory until persistent database storage is connected. Orders, inbox, persistent database, OAuth flows, webhook consumers, live provider sync and publishing are scaffolded/planned—not represented as live integrations.
