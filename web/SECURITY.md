# Security Policy

## Supported deployment baseline

- Keep `GEMINI_API_KEY`, Supabase service-role keys and other credentials in server-side environment variables only.
- Never prefix secrets with `NEXT_PUBLIC_`, commit them to Git, paste them into issue reports, or include them in client-side JavaScript.
- Use the Supabase anon/publishable key only with Row Level Security enabled and policies reviewed.
- Do not expose the service-role key to the browser. Server routes must authenticate the user and scope every query to that user's records.
- Use HTTPS in production and keep dependencies and the deployment platform updated.
- Restrict production access to the minimum number of trusted adults/operators needed.
- Do not store passwords, OTPs, payment-card data, identity documents or unnecessary sensitive customer data in the studio CRM.
- Use official platform APIs and explicit client authorization. Never automate account access by collecting client passwords or bypassing platform controls.

## Reporting a vulnerability

Please do not publish exploit details, secrets or personal data in a public issue. Contact [SECURITY CONTACT EMAIL] with a concise description and steps to reproduce. Do not include real customer data or credentials.

## Before enabling production

- [ ] Review Supabase RLS policies for every table.
- [ ] Verify authentication and ownership checks on every API route.
- [ ] Verify rate limits and input validation on AI generation endpoints.
- [ ] Confirm logs do not contain secrets or private client content.
- [ ] Configure backups and test restoration.
- [ ] Rotate any credential that may have been exposed.
- [ ] Have an adult account owner review hosting, payments and legal obligations where applicable.
