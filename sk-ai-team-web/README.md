# SK AI Team — Web Dashboard Preview

A responsive, mobile-friendly starter dashboard for the SK AI Team project.

## Open the preview locally
Open `sk-ai-team-web/index.html` in a modern browser. No build step is required.

## Current working features
- Responsive blue-and-white dashboard layout
- 13-agent directory and role descriptions
- Start / Pause / Stop preview controls
- Content brief input and local preview response
- Social account connection setup dialogs
- Activity log for actions performed in this browser

## Important: preview versus production
This is a front-end preview. The account buttons are not live OAuth connections, AI generation is not yet connected, and the displayed workflow controls do not run background jobs. No fake analytics or successful account connections are shown.

A production release still needs:
1. A secure backend and database (for users, schedules, jobs, tokens, audit logs).
2. Server-side Gemini integration. API keys must never be committed to this repository or placed in browser JavaScript.
3. OAuth applications, redirect URLs, app review/permissions and webhooks for each supported social platform.
4. A worker/queue for research, media rendering, retries and scheduled publishing.
5. Explicit approval gates for publishing and messaging, with compliance to each platform's policies.

## Social platform constraints
Users authorize each account through the platform's official sign-in flow. The app must never ask for social passwords. Instagram/Facebook publishing and messaging are subject to Meta account types, permissions and review. TikTok and YouTube likewise require their own approved OAuth scopes and API capabilities. Not every post format or automation action is available to every account.

## Deployment
This folder can be hosted as a static preview on GitHub Pages. Static hosting alone does not provide OAuth token storage, AI secrets, background jobs or production integrations.
