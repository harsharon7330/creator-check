# Creator Check

Sourced facts about Indian finance creators: SEBI registration, paid posts, how they earn and past calls. Never ratings, never buy or sell calls.

One Cloudflare Worker serves the front end (`public/`), the JSON API (`/api/*`), the admin panel (`/admin/`) and two Cron jobs.

| Piece | Cloudflare product | Binding |
| --- | --- | --- |
| Front end and admin panel | Workers static assets | `ASSETS` |
| Creators, facts, sources, SEBI registry, suggestions, corrections, glossary, admins, audit log | D1 | `DB` |
| Cached public lookups, admin sessions, import progress | KV | `CACHE` |
| Correction screenshots, weekly backups | R2 | `UPLOADS` |
| Optional jargon explanations in Check a post | Workers AI | `AI` |
| Bot checks on forms | Turnstile | `TURNSTILE_SECRET` secret |
| Rate limits | Rate Limiting bindings | `RL_READ`, `RL_WRITE`, `RL_AI`, `RL_LOGIN` |
| SEBI import (nightly) and backup (weekly) | Cron Triggers | `triggers.crons` |

## Rules the code enforces

- The schema has no score, rating or verdict field. Facts are limited to four kinds.
- A fact cannot be saved without a source and a checked date; a creator cannot be published without at least one fact.
- AI output passes `src/lib/safety.ts`, which drops any answer mentioning buy/sell/hold, prices, targets or judgements of a creator. AI is off unless `AI_ENABLED = "true"`.
- Every admin change is written to `audit_log` with before and after values.

## Run it locally

```bash
npm install
cp .dev.vars.example .dev.vars
npm run db:migrate:local
npm run db:seed:local
ADMIN_PASSWORD='choose-a-long-password' npm run admin:create -- you@example.com "Your Name"
grep -v '"ai": {' wrangler.jsonc > wrangler.local.jsonc   # Workers AI needs a Cloudflare login, so skip it locally
npx wrangler dev -c wrangler.local.jsonc
```

Open http://localhost:8787 for the site and http://localhost:8787/admin/ for the admin panel.

Tests: `npm test` (unit tests for the SEBI parser, AI filter, link parsing and glossary matching) and `npm run typecheck`.

## Deploy to Cloudflare

```bash
npx wrangler login
npx wrangler d1 create creator-check            # copy database_id into wrangler.jsonc
npx wrangler kv namespace create CACHE          # copy id into wrangler.jsonc
npx wrangler r2 bucket create creator-check-uploads
npm run db:migrate:remote
npm run db:seed:remote                          # optional: sample creators and the glossary
npx wrangler secret put TURNSTILE_SECRET        # from Cloudflare dashboard > Turnstile
npx wrangler secret put IP_HASH_SALT            # any long random string
# set TURNSTILE_SITE_KEY and CONTACT_EMAIL in wrangler.jsonc vars
npx wrangler deploy
npm run admin:create -- you@example.com "Your Name" --remote
```

Optional:

- Turn on Workers AI explanations: set `AI_ENABLED` to `"true"`.
- Cookie-free analytics: enable Web Analytics in the Cloudflare dashboard and paste the beacon snippet at the bottom of `public/index.html`.
- Custom domain: add it under the Worker's Settings > Domains & Routes.
- Extra lock on the admin panel: put Cloudflare Access in front of `/admin/*` and `/api/admin/*`.
- Remove sample creators before launch: `npx wrangler d1 execute creator-check --remote --command "DELETE FROM creators WHERE is_sample = 1"` (facts and handles go with them).

## SEBI import

`src/lib/sebi.ts` reads SEBI's public intermediary lists (Investment Advisers, intmId 13; Research Analysts, intmId 14) through the same endpoint the SEBI website's pager uses, 25 records per page. Each Cron run between 00:00 and 03:59 UTC fetches `SEBI_PAGES_PER_RUN` pages and saves its place in KV, so a full refresh (about 145 pages) finishes over a few runs. When both lists are done, records that no longer appear are marked inactive. Progress and errors show under SEBI lists in the admin panel.

## Backups

D1 Time Travel gives 30 days of point-in-time restore (`wrangler d1 time-travel restore`). Every Sunday a Cron job also writes the core tables (without password hashes) to `backups/YYYY-MM-DD.json` in R2, keeps the last 12, and deletes correction screenshots 90 days after a report closes.

## Legal pages

Not investment advice, Privacy (DPDP Act), Terms, and Corrections and takedown policy are in `public/app.js` (`viewLegal`). They are drafts: have them reviewed and fill in `CONTACT_EMAIL` before launch.
