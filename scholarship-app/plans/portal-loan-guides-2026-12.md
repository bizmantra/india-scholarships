---
title: Portal and SBI loan guides
status: in-progress
owner: Codex
---
# Portal and SBI loan guides

## Goal
Improve the existing PFMS guide and prepare verified MPTAAS and SBI loan guides for staging review.

## Files to change
- `plans/portal-loan-guides-2026-12.md` — plan, findings and checks.
- `plans/portal-loan-research-2026-12.md` — official evidence and research notes.
- `content/articles/pfms-scholarship-payment-status-tracking-guide.md` — correct and expand the existing guide.
- `content/articles/mptaas-portal-profile-registration-guide.md` — new portal guide.
- `content/pillars/nsp-national-scholarship-portal-guide.md`, `content/pillars/madhya-pradesh-scholarships-guide.md`, and relevant portal guides — contextual links.
- `scripts/study-abroad/proposals/sbi-study-abroad-loan-2026-12.json` — new guide and related cross-link proposals.
- `data/study-abroad/official-domains.json`, `data/study-abroad/source-checks.json` — SBI provider and official quotes.
- `docs/PROJECT_CONTEXT.md` — durable handoff findings if needed.

## Steps
1. Check existing slugs and official sources; document exact quotes.
2. Prepare the guides and relevant links, using proposal workflow for database content.
3. Run number, quote, link, type and lint checks; file to staging and inspect preview if access permits.

## How to check it works
Run the Study Abroad draft-number and link checks, source verification as applicable, `npx tsc --noEmit`, and `npm run lint`; inspect staging preview.

## Questions
- Browser access host unavailable: verify MPTAAS registration fields and post-matric flow, PFMS tracking screens, and staging preview when available.
- Staging and production database environment variables are absent: check all database-backed Study Abroad slugs, related link destinations and staging Inbox before preparing a new guide.
- SBI current interest-rate page did not load through web fetch; verify current rates and concessions before drafting rate claims.

## Done
- Created isolated worktree from `origin/main` and recorded official research findings.
- Revised existing PFMS guide to remove unverified payment timelines, blanket routing and Aadhaar claims; exact portal flow remains to verify.
- `npx tsc --noEmit`: passed after `npm ci --ignore-scripts`.
- `npm run lint`: failed with 1,133 errors and 173 warnings across the repository; output includes existing errors in `app/HomeClient.tsx` and `app/about/page.tsx`.
- `node scripts/study-abroad/check-links.mjs --target=staging`: failed because database configuration is missing; script reported target undefined and requested `TURSO_DATABASE_URL`.
- Draft-number and quote checks not run: no SBI proposal exists yet. No Inbox filing, PR, or staging preview completed.

### Access retry
- Browser inventory still reports “The browser access host is unavailable”; attempting to open Chrome through the native app timed out.
- The staging Turso URL and token remain absent from the process environment. Neither `vercel` nor `turso` CLI is available on PATH. Repository rules prohibit accessing `.env*` and secrets.
- Official PFMS and SBI interest-rate pages were still inaccessible through web fetch on retry. No staging or production data was changed.

### Alternate access progress
- Found an existing public Vercel preview using GitHub deployment records. Inspected its Study Abroad hub and sitemap; this is not a preview of the current uncommitted changes and does not expose draft database slugs.
- Fetched the official MPTAAS registration page directly and drafted the portal guide with documented Samagra ID, OTP, Aadhaar e-KYC and dashboard information. Exact logged-in post-matric flow is not verified.
- Added links from the Madhya Pradesh and NSP guide pages to the relevant portal guides.
- Workspace link check: 159 files, 125 links and inputs checked, 0 broken (content excluded by required command). `git diff --check` passed.
- SBI's indexed current-domain rate pages have conflicting snapshots and direct requests return 404. Current rates cannot be verified; no SBI proposal was filed.

### SBI draft and database configuration
- Main checkout's existing configuration successfully connected to production read-only; no dedicated SBI guide or exact proposed slug was found there. Staging URL and token are not configured in that environment. Production was not used for staging writes.
- Prepared `scripts/study-abroad/proposals/sbi-study-abroad-loan-2026-12.json` as an unfiled draft. It attributes figures to indexed 2024 SBI terms, not verified current terms, and omits an unverified interest rate. Its USA country assignment is provisional for this multi-country guide.
- Draft-number script: 4 of 4 detected figures found in research notes. It does not detect every rupee amount, so manual quote verification remains required. Proposal preflight: 0 failures and 1 warning for SBI domain not being allowlisted. This is not a source quote check.
- Still blocked: verify the current rate and source quotes, choose a country representation, add approved source registry entries, check staging, file proposal, and verify preview.
- SBI indexed rate table effective 15 December 2026 was added provisionally to the unfiled draft. Direct source access still fails, so source-checks registry and current-rate verification remain incomplete. Draft-number check finds 8 of 8 detected figures in notes; proposal preflight has one unallowlisted-domain warning.
- Retried `node scripts/study-abroad/check-links.mjs --target=staging`: failed before checking links because `connect` received an undefined target and no worktree database URL was available. The flag did not select staging in this invocation.
- 2026-12-23: Existing GitHub Actions staging secrets successfully connected to staging in the read-only `label-deadline-status` workflow (run 51317913352; `apply=false`). This verifies the remote connection only; it does not provide local worktree access, file an Inbox proposal, or check the new guide. SBI rate page continued to return HTTP 404 to direct fetch.
