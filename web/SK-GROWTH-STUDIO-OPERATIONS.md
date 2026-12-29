# SK Growth Studio — Operations Pack

> Internal operating guide. This is a starter template, not legal advice or a signed contract. A parent/guardian must review and handle any business account, client agreement, payment account, or legally binding commitment while the owner is under 18.

## 1. Service catalogue

| Service | Starter scope | Indicative starting price |
|---|---|---:|
| Social Starter | 5 static social posts, 1 revision round | PKR 5,000 |
| Content Growth | 10 posts, caption drafts, simple 2-week calendar, 1 revision round | PKR 12,000 |
| Content Pro | 20 posts, monthly content plan, 2 revision rounds | PKR 25,000 |
| Promo video | One short edit up to 15 seconds from client-supplied assets | PKR 3,000 |
| FAQ chatbot | FAQ flow and handover; integrations quoted separately | PKR 10,000 |
| Workflow automation | One agreed workflow after a written feasibility check | PKR 15,000 |

Prices are estimates for testing demand, not guaranteed market rates. Confirm currency, taxes, deliverables, timeline, usage rights, and revision limits in writing before accepting work.

## 2. Standard delivery workflow

1. Receive an enquiry. Record only business contact details voluntarily supplied for the enquiry.
2. Qualify the request: business type, goal, audience, platforms, assets, deadline, budget, and decision-maker.
3. Send a written proposal with exact deliverables, exclusions, schedule, price, revision count, and cancellation terms.
4. Obtain guardian review and written client approval before any commitment.
5. Agree on a safe payment method managed by the parent/guardian. Never ask for passwords, OTPs, card numbers, or account recovery codes.
6. Collect client-provided brand assets through a secure, agreed channel.
7. Create a watermarked/low-resolution preview where appropriate.
8. Receive client feedback and complete only the agreed revision rounds.
9. Obtain approval, deliver final files, and record the actual payment received separately from quoted or pending amounts.
10. Ask permission before using work as a portfolio example or testimonial.

## 3. Proposal template

**Client:** [Business name]  
**Project:** [Project name]  
**Goal:** [What the client wants to achieve]  
**Deliverables:** [Exact count, format, dimensions, platforms]  
**Not included:** [Ad spend, account access, posting, photography, extra revisions, etc.]  
**Timeline:** [Start date] to [delivery date], subject to timely feedback/assets  
**Revisions:** [Number] rounds; new concepts or scope changes are quoted separately  
**Price:** [Amount and currency]  
**Payment schedule:** [Guardian-approved arrangement]  
**Client responsibilities:** Provide accurate business information, rights-cleared assets, and consolidated feedback.  
**Approval:** Work begins only after written approval and guardian review.

## 4. Privacy and security rules

- Collect the minimum information needed to respond to a business enquiry and deliver a project.
- Do not collect sensitive personal data, identity documents, payment card data, passwords, OTPs, or private customer lists.
- Do not upload client data to an AI service unless the client has approved that use and the service's data terms have been checked.
- Use provider-authorized integrations and least-privilege access. Never request a client's personal login credentials.
- Keep client files only as long as needed for delivery and agreed support; delete them when no longer needed.
- Do not publish client work, logos, testimonials, or results without written permission.
- Use HTTPS hosting, environment secrets, row-level security, backups, and access controls before storing real client records.
- The local HTML dashboard stores data in the browser on that device. It is not a cloud database and should not hold sensitive information.

## 5. Honest marketing rules

- Label sample projects as **concept work** or **spec work**.
- Never invent client names, reviews, case studies, sales figures, or performance results.
- Do not promise guaranteed reach, sales, rankings, or income.
- Do not send bulk unsolicited messages. Use relevant, respectful, limited outreach and honor opt-out requests.
- Only claim integrations, automations, or publishing features after they are connected and tested.

## 6. Project acceptance checklist

- [ ] Client and decision-maker identified
- [ ] Goal and target audience documented
- [ ] Deliverables and exclusions written down
- [ ] Client assets and usage rights confirmed
- [ ] Timeline and feedback deadline agreed
- [ ] Price, currency, and payment arrangement approved by guardian
- [ ] Revisions and cancellation terms agreed
- [ ] Privacy and AI-use expectations agreed
- [ ] Written approval received

## 7. Launch readiness — do not mark live until verified

- [ ] Supabase project authorized and created
- [ ] Migrations 001 and 002 applied successfully
- [ ] Auth, RLS, ownership isolation, and API validation tested
- [ ] Gemini key stored as a server-only deployment secret
- [ ] Production domain, HTTPS, and environment variables configured
- [ ] Login, dashboard, CRUD, AI drafting, and error states tested
- [ ] Backup and recovery procedure tested
- [ ] Privacy notice and client terms reviewed by a qualified adult/adviser
- [ ] Guardian-approved payment route tested with a legitimate transaction
- [ ] No secrets or personal client data committed to Git

## 8. Current implementation boundary

The repository contains the Studio UI, authenticated API routes, Gemini drafting endpoint, and Supabase migration. These are code assets, not proof of a live service. Until the checklist above is completed, describe the product as **in setup / not yet accepting paid orders**. Lead research is research only; it does not contact prospects or generate revenue automatically.
