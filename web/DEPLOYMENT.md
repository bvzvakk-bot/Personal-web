# Deployment checklist

## Vercel
1. Import the GitHub repository into Vercel.
2. Set the project root directory to `web`.
3. Add environment variables from `.env.example` in Vercel Project Settings.
4. Deploy to a preview URL, test health and AI endpoints, then promote to production.
5. Set the WhatsApp webhook URL to `https://YOUR_DOMAIN/api/whatsapp/webhook` and use the same `WHATSAPP_VERIFY_TOKEN` in Meta's webhook configuration.

## WhatsApp inbound support
- Configure Meta WhatsApp Cloud API and subscribe the app to the `messages` webhook field.
- Set `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_VERIFY_TOKEN`, and `WHATSAPP_APP_SECRET`.
- Set `WHATSAPP_AUTO_REPLY=true` only after testing with a business test number and reviewing the reply prompt.
- The webhook validates Meta's SHA-256 signature. It replies only to inbound text messages. It does not send unsolicited outbound campaigns. Ensure replies comply with the customer-service window and approved-template rules.
- This first version does not yet persist webhook events or deduplicate Meta retries; use a durable queue/database before scaling.

## Supabase setup
1. Create a Supabase project.
2. In SQL Editor, run `supabase/migrations/001_initial_schema.sql` once.
3. In Project Settings > API Keys, copy the Project URL and Publishable key.
4. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to Vercel environment variables for Preview and Production.
5. In Authentication > URL Configuration, set the production Site URL and add `https://YOUR_DOMAIN/auth/callback` to Redirect URLs. Add `http://localhost:3000/auth/callback` for local development.
6. In Authentication > Sign In / Providers, enable Email. Create your account from `/login` and confirm the email.

## Markaz catalogue import
Markaz's official export workflow documents Shopify CSV, WooCommerce CSV and Excel downloads. The dashboard currently accepts CSV files with a recognizable product name/title column and maps common price, category and margin/commission columns. Imported rows are saved as drafts in the signed-in user's Supabase database when the project is configured; validate the file headers and review each row before use. Markaz's published workflow still requires placing orders in the Markaz app/account manually. Do not scrape Markaz pages or app sessions; its terms prohibit automated extraction without prior express permission.

## Production gates
- Confirm Supabase Auth, profile bootstrap, and product persistence work with a real account before storing customer/order data.
- Store provider tokens in encrypted secret storage; do not put them in client code, logs, or plain database columns.
- Add idempotency, webhook event persistence, rate limiting, abuse protection, monitoring and backups before enabling high-volume automation.
- Meta Page publishing and TikTok direct publishing require app setup, OAuth consent, scopes, and review/audit as applicable. Never assume credentials imply permission to publish.
