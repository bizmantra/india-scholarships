---
title: Private/corporate, remaining state portals and UK visa cost SEO (DataForSEO Dec 2026)
status: done # code and proposal ready; DB items and staging test pending the owner
owner: Claude
---

# Private/corporate scholarships, remaining state portals, UK visa cost

## Goal
Tune what can be verified for `google scholarship`, `azim premji scholarship`, `reliance foundation scholarship`, `sitaram jindal foundation scholarship`, `oasis scholarship`, `west bengal minority scholarship`, `nabanna scholarship`, `saral haryana portal` and `uk student visa cost`, without inventing any number or date.

## Files to change
- `lib/portalsData.ts`, `app/sitemap.ts`: new `saral-haryana` portal guide (+4 sub-pages in the sitemap); West Bengal minority title/description; OASIS description
- `app/study-abroad/tools/uk-funds-calculator/page.tsx`, `app/study-abroad/_components/tools.ts`: "UK Student Visa Cost" in title/meta
- `scripts/study-abroad/proposals/uk-visa-cost-tuning-2026-12-23.json` + `plans/uk-research/uk-visa-cost-tuning-2026-12-23.md`: live UK visa guide retitled, cost-first H2 and table, FAQ rebuilt

## Official sources read 2026-12-23
| Item | Result |
|---|---|
| `oasis.gov.in` | 301 to `oasis.wb.gov.in` (Backward Classes Welfare Dept). Header "Academic Session : 2026 - 27"; "Online Application for Scholarship for 2026-27 Session is open for Post matric SC, ST, OBC & Pre Matric Sc, Pre Matric Comp-II, ST, OBC". Labels "Track an application", "Student's registration", "Registered Student's Login". ST need NSP OTR. Helpline +91-84 20 02 3311, bcwoasis@gmail.com. Our OASIS guide already matched; added the redirect and 2026-27 status. No closing date shown. |
| `harchhatravratti.highereduhry.ac.in` | "DHE - Centralized Online Scholarship", 14 schemes of 3 departments. Menu: User Login, Student Registration, Track Application, Eligibility, How To Apply, Register/Track Grievance. Notice dated 08/10/2026: post-matric SC and OBC/EBC/DNT 2026-27 apply **on NSP**. Email helpdeskscholarship@highereduhry.ac.in; Directorate phone +91 0172-2565530 (`/ContactUs`). |
| `saralharyana.gov.in` | "Antyodaya SARAL Portal": a services portal (certificates, licences, SARAL Kendra). Menu: Scheme / Services List, Track Application, Book Appointment. No scholarship on the home page. Helpline 0172-3968400, 7 AM to 8 PM Mon-Sat. The brief's query is therefore answered by a guide that separates SARAL from Har-Chhatravratti. |
| `cmrf.wb.gov.in` | The brief's `wbcmrf.gov.in` does **not resolve** (ENOTFOUND); the live site is `cmrf.wb.gov.in`. Home page scheme is "Financial Assistance for Education"; the word "Nabanna" does not appear. Eligibility: WB resident; 50% to under 60% Madhyamik / HS, 50% to under 53% graduation (for PG); family income not above Rs 1,20,000; no other scholarship for the same stage; one registration a year; upload within 90 days. **No amount and no dates on the page.** Contact wbcmrfedu2020@gmail.com, 033 2253 5335. Education login page returned "URL has been Tampered". |
| gov.uk (UK) | Student visa fee GBP 558; money GBP 1,203 (outside London) and GBP 1,570 (London) a month for up to 9 months; 28 days; IHS GBP 776 a year. All match the live guide. |
| `buildyourfuture.withgoogle.com`, `scholarships.reliancefoundation.org`, `azimpremjifoundation.org`, `wbmdfc.org`, `wbmdfcscholarship.in` | **Not readable here**: empty JS shell, redirect to Google Careers, 403, 403, timeout. Embedded browser also failed for Google. Nothing was changed from these. |
| `sitaramjindalfoundation.org` | Readable but states **no amounts, eligibility, dates or year**: only "Launching Our New Scholarship Portal", Apply Now to `app.sitaramjindalfoundation.org/Login/SJFWebPage`. Contact page: Bangalore scholarship@sitaramjindalfoundation.org, +91-80-2371-7770; Delhi scholarship.del@sitaramjindalfoundation.org. |

Live-site check (from the DB backup being stale): `/scholarships/aikyashree-scholarship-west-bengal-minority`, `/scholarships/oasis-scholarship-west-bengal` and `/scholarships/nabanna-scholarship-west-bengal` return 200 today, so the West Bengal portal guide's links are not broken. The backup DB is older than production; do not trust it for slugs.

## Shipped in code
- **SARAL Haryana guide** `/guides/saral-haryana` (+ status-check, student-login, documents-list, scholarships-list; aliases `saral-haryana-portal`, `saralharyana`, `haryana-scholarship-portal`, `har-chhatravratti`). Says plainly what SARAL is and is not, points to Har-Chhatravratti and NSP. No amounts and no dates (deadlines go through the Inbox). The documents section says it was not checked rather than repeating an unverified list. Its portal host also auto-links the one scheme whose apply link is `saralharyana.gov.in`.
- **West Bengal minority:** guide title/meta now "West Bengal Minority Scholarship (Aikyashree)"; OASIS is described as SC/ST/OBC (was SC/ST).
- **UK:** see proposal below. Calculator title/meta carry "UK Student Visa Cost".

## Proposal ready to file (needs owner)
`scripts/study-abroad/proposals/uk-visa-cost-tuning-2026-12-23.json` on `sa_guides` `uk-student-visa-guide`: seo_title "UK Student Visa Cost from India: £558 Fee + £1,164 IHS", cost-first H2 "How much does a UK student visa cost?" with a table, H2s rephrased as questions, calculator link, FAQ rebuilt. It also removes a stray CEFR B2 sentence that had been merged into the live fee FAQ answer. `check-draft-numbers.mjs` finds all figures once the notes list the two carried-over ones, which were re-read on gov.uk on 2026-12-23: "3 months" to apply from inside the UK and "8 weeks" for a decision from inside the UK both match the live page. Not filed: no Turso access in this session.

## Needs a person with a browser or Turso (not done)
**Rows deliberately left out of this PR:** Google, Azim Premji, Reliance, Sitaram Jindal and Nabanna. Their official pages were unreadable (or state no amount), so no number, date or helpline for them was added or changed anywhere in code or proposals. Items 1 to 5 flag what is wrong in each row for a person to verify in a browser first.
1. **Google:** two rows exist, `generation-google-scholarship-apac` (deadline 2026-08-31, which has passed) and `generation-google-scholarship` ("Check Portal"). Read the cycle on `buildyourfuture.withgoogle.com` in a normal browser, then update the APAC row and make the duplicate point to it. Official quotes needed for the amount, income limit (600000) and marks (75) before any change.
2. **Azim Premji** (`azim-premji-scholarship`): deadline 2026-08-31 has passed. `amount_description` contains "likely via Direct Benefit Transfer ... as standard for ..." which is a guess, not a source. Needs a browser read of `azimpremjifoundation.org/scholarship`.
3. **Reliance:** PG row deadline is 2025-10-07 (a year old); UG 2026-10-15 has passed. Needs a browser read of `scholarships.reliancefoundation.org`.
4. **Sitaram Jindal:** the DB helpline lists +91-80-2371-7777 to 7780; the official contact page gives +91-80-2371-7770. Amounts (Rs 2,000 to 3,200 a month) and income limits are not on any page I could read: read `app.sitaramjindalfoundation.org` before keeping them. Add `app.sitaramjindalfoundation.org` and the contact page to `source_pages`.
5. **Nabanna:** the DB row says Rs 10,000 a year and "Rolling". The official page states neither an amount nor dates; the row's income (120000) and marks (50) are supported, and Rs 10,000 is not. The scheme is "Financial Assistance for Education", not "Nabanna": keep "Nabanna" in the title for search, but add the official name and remove or source the amount. Fix the brief's domain to `cmrf.wb.gov.in`.
6. **Haryana deadlines (only through the Inbox, with source):** the portal home page shows 31/12/2026 for Consolidated Stipend, State Merit, Lower Income Group and others, 12/01/2027 for POSE, and "closed 10/08/2026" for Kalpana Chawla (our row says 2026-11-30). BC/OBC and SC post-matric 2026-27 run on NSP per the 08/10/2026 notice, but our BC/OBC and State Merit rows use the Har-Chhatravratti link. Deadlines are 8 days away: file first.
7. **Aikyashree:** official `wbmdfc.org` and `wbmdfcscholarship.in` could not be read. The live Aikyashree page's 2026-27 dates come from an aggregator and must not be treated as verified.

## How to check it works
- `npx tsc --noEmit` (clean). `npm run lint`: the repo already has 1,137 errors; the changed files add none beyond the old `any` errors in `app/sitemap.ts`.
- Local `next dev` on the old backup DB: `/guides/saral-haryana`, `/guides/saral-haryana/status-check`, `/guides/aikyashree-west-bengal`, `/guides/oasis-west-bengal` return 200 with the new titles. The UK calculator page gives 500 locally because the backup has no `sa_*` tables (known trap in `PROJECT_CONTEXT.md`); it needs the staging preview.
- `check-links.mjs` could not run (needs Turso).
- Staging: merge into `staging`, open `/guides/saral-haryana`, `/study-abroad/tools/uk-funds-calculator`; then file the UK proposal to the staging Inbox and open `/study-abroad/visas/uk-student-visa-guide`.

## Filing command (staging Turso credentials not on this machine)
From a checkout whose `scholarship-app/.env.local` has `TURSO_STAGING_DATABASE_URL` and `TURSO_STAGING_AUTH_TOKEN`:
```bash
cd scholarship-app
node scripts/study-abroad/propose-changes.mjs scripts/study-abroad/proposals/uk-visa-cost-tuning-2026-12-23.json --target=staging --dry-run
node scripts/study-abroad/propose-changes.mjs scripts/study-abroad/proposals/uk-visa-cost-tuning-2026-12-23.json --target=staging
```
Then approve in staging `/admin/agents` and open `/study-abroad/visas/uk-student-visa-guide`. If the dry run says the page does not exist, run `node scripts/refresh-staging.js` first.

## Done
Code and proposal as above. Staging test, Inbox filing and the DB items are open.
