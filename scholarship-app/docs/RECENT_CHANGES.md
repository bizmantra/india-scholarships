# Recent changes (read this before starting any job)

Short log of what changed on the site and in the tooling, newest first. Written for AI agents
(Antigravity, Codex) that start each run with no memory. **Whoever merges a feature adds one line here.**

Last updated: 2026-11-03. Merges #74-#101 since Oct 13 are not itemised below yet.

## What agents must do differently now

- 2026-12-23: Launching a Study Abroad country now follows five steps with a check after each: `plans/country-launch/CONTEXT.md`. Do not file `status: published` changes for a page until its live check says `pass`. Australia's first check failed (8 of 20 pages need fixing first): `plans/australia-research/live-check-2026-12-23.md`.
- 2026-12-23: Australia official domains, source-check entries, hub facts and terms added. Live-check corrections for 12 hidden drafts filed to the production Inbox as #5046–#5087. Australia stays `launched: false`. Hold publish items #5010–#5029 until the corrected pages are approved and checked again.
- 2026-12-23: Deadline engine. Upcoming deadlines are checked first; Study Abroad errors no longer block scholarship agents; failed runs email the owner and lead the morning briefing; waiting deadline changes are judged by an automatic rule in trial mode (records only). See "Automatic deadline publishing" in `PROJECT_CONTEXT.md`.
- 2026-12-01: TCS calculator and two guides moved to the 1 April 2026 rules (2% education above ₹10 lakh, 20% other, none on qualifying education loans). `incometax.gov.in` added to `data/study-abroad/official-domains.json`. After merge, file `proposals/us-education-loans-80e-fix-2026-12-01.json` to the Inbox.
- 2026-11-05: 4 correction proposals `scripts/study-abroad/proposals/uk-course-{university-of-birmingham,coventry-university}-{cs,ds}-visa-cost-fix-2026-11-05.json` for the live Birmingham and Coventry CS/DS pages: visa living money to the HC 584 rate (£1,203 a month outside London from 30 November 2026), totals +£288. Built from the live page text and filed to the production Inbox.
- 2026-11-28: **UK Study Abroad is launched** (`launched: true` in `lib/study-abroad/countries.ts`; `uk` removed from `UNLAUNCHED_COUNTRIES`; UK scholarships now match UK universities). The UK pages, fixes and publish proposals are filed with `scripts/study-abroad/file-uk-launch.sh` (see `plans/uk-launch-runbook-2026-11-28.md`).
- **Researching scholarships:** read `docs/SCHOLARSHIP_SOURCES.md` first. Check a scholarship's `source_pages`,
  then `official_source` and `apply_url`, before searching the web. New scholarships start from
  `data/scholarship-sources.json`. Save official pages you confirmed to `source_pages`. Listing/platform sites
  (Buddy4Study, Careers360, ...) go to `secondary_sources` only; never use coaching sites; never change a number
  based on a secondary page alone.
- **Content links:** editorial pages are `/guides/:slug` (see `docs/INTERNAL_LINKING_STRATEGY.md`).
- **Localized pages are gone:** `/hi`, `/bn`, `/ta`, `/te`, `/or`, `/kn` were pulled. Do not write or link to localized content.
- **Never touch** `.env*`, `scholarship.db`, `backups/`, `.mcp.json`. Claude builds features; agents do content/research from a plan file only.

## Merged to main

**Dec 25**
- Links: when a record holds several addresses joined by commas, the site now opens the first usable one, and research grades each address separately (`splitUrls`, `bestUrl` in `scripts/lib/source-tiers.js`). Google search redirects are never shown or saved. New scholarships are published with one address per link.
- Scholarship pages: the line above the application steps no longer says "submitted online via Online" or asks everyone for eKYC. Its wording now comes from `lib/apply-intro.ts`. `application_mode` is not reliable: all 19 "Form-only" schemes use online portals.

**Dec 23**
- Merging duplicate scholarships: add the old slug to `mappings` in `next.config.ts`, then set the old row's `status` to `Inactive` (do not delete it). List pages, search and the sitemap now show only `Active` rows. First use: the two Amazon Future Engineer pages.
- Trust fixes: scholarship pages give Google their real published and updated dates (was the page-load time); the closed message no longer names a fixed cycle or says the next one "opens soon"; fixed "Verified for 2026-27" labels removed; About page no longer claims 1,000+ schemes or 100% human verified; new `/contact` page. Do not hard-code a cycle year or a "verified" label again.
- SEO quick wins (#160, #161): UP hub title/H1 and status/PFMS section, NSP login section, Gujarat/MYSY corrections, Germany hub meta. Plan and open Inbox items: `plans/seo-quick-wins-2026-12-23.md`. Merged as #160. Four deadline proposals and 7 `source_pages` backfills filed to production the same day.
- Portal and UK visa-cost SEO (PR pending): new `/guides/saral-haryana` portal guide (SARAL vs Har-Chhatravratti), WB minority and OASIS wording, UK calculator title; UK visa-cost proposal ready, not filed. Findings and open DB items: `plans/private-state-uk-cost-seo-2026-12-23.md`.
- SEO quick wins (PR pending): UP hub title/H1 and status/PFMS section, NSP login section, Gujarat/MYSY corrections, Germany hub meta. Plan and open Inbox items: `plans/seo-quick-wins-2026-12-23.md`.

**Nov 28**
- UK pre-launch fixes (PR `fix/uk-prelaunch-blockers`): the UK funds proposal now uses supported actions and has 5 source-registry entries (3 gov.uk money-page facts, 2 HC 584 monthly rates); the calculator reads the GBP→INR rate live from the RBI page instead of a stored fact; calculator IHS now follows visa length (ST 25.3); hidden countries are filtered out of the sitemap, static params, hub and calculator page; the hub and planning helpers handle UK. UK stays hidden. Filing order and commands: `plans/uk-launch-runbook-2026-11-28.md` (`scripts/study-abroad/file-uk-launch.sh`). Launch itself is a separate PR.

**Nov 5**
- UK MSc Computer Science and Data Science course pages, 24 drafts for 12 universities (#135 batch 1: Birmingham, Coventry, Edinburgh, Glasgow; #139 batch 2: Leeds, Manchester, Newcastle, Nottingham; #140 batch 3: Sheffield, Southampton, UCL, Warwick). Research notes in `plans/uk-research/cs-ds/`, drafts `scripts/study-abroad/proposals/uk-course-*-{cs,ds}-2026-11-04.json`. Visa living money uses the HC 584 rates for applications from 30 November 2026 (£1,203 a month outside London, £10,827 for 9 months); #138 applied this to batch 1 and added fixes for the 4 live Birmingham and Coventry pages. Manchester DS has no tuition (2027 fee not published). #137 (an earlier batch 2) was replaced by #139 and #140.

**Nov 4**
- UK health surcharge corrected on 25 draft pages (11 MBA, 12 university, visa guide, cost guide): it is charged on visa length. A 12-month course gets a visa of about 17 months (Immigration Rules, Appendix Student, ST 25.3), so the surcharge is £1,164 (£1,552 for the 15 to 18 month Manchester MBA), not "£776 or more". Totals rose by £388. File: `scripts/study-abroad/proposals/uk-surcharge-correction-2026-11-04.json`. New UK pages must use £1,164.
- UK MBA course pages: 11 pages (Newcastle, Glasgow, Manchester, Warwick, Coventry, Birmingham, Edinburgh, Leeds, Nottingham, Sheffield, Southampton) were reviewed on the project board and filed to the production Inbox as hidden drafts. Filing files are in `scripts/study-abroad/proposals/uk-course-*-mba-*.json`; research notes and live-page verification reports are in `plans/uk-research/mba/`. No UCL MBA page (owner decision). The UK stays hidden until the hub page ships.
- UK health surcharge is charged per year of visa length, not course length: £776 is the minimum for a one-year master's (`plans/uk-research/uk-surcharge-note.md`).

**Nov 3**
- `scripts/study-abroad/check-draft-numbers.mjs`: before filing a drafted page, run it against the research notes. It lists every figure on the page (money, percent, IELTS, durations, dates) that is not in the notes. Caught an invented price range in the Newcastle pilot.
- #128 Study Abroad country pages can list one picked entry per scholarship (even when the round has closed) and leave out duplicates, plus a one-line callout. Only the UK has picks (`lib/study-abroad/scholarship-picks.ts`); the UK is still hidden. Main-site scholarship pages are unchanged.
- UK visa guide and UK cost guide filed as draft pages (approved); UK round 4 research notes saved in `plans/uk-research/`.

**Nov 2**
- #124 Command Center Inbox table: opening a new scholarship's row shows its amount, who can apply, deadline, benefits, how to apply and what is missing.
- UK research (visa, 12 universities, scholarships) saved in `plans/uk-research/`. UK visa facts (13 changes) and two new scholarships (GREAT India, Edinburgh India Merit) were proposed to the production Inbox. The UK stays hidden (`launched: false`) until its pages pass the launch checklist.
- #125 `feat(study-abroad)`: Batch migrate 92 `sa_guides` holding legacy `## Executive Summary: [Topic]` headings to clean passage-indexed H2s. Added validator resilience in `scripts/lib/sa-inbox.js` allowing legacy markdown without external source links to carry forward, matching `BANNED` precedent. Pre-flight verification suite in `scripts/study-abroad/preflight-heading-proposals.mjs`.
- #123 `feat(study-abroad)`: C2 second pass proposals for 14 guides and 11 facts freshness (from 118-guide audit scope) with verified 1-to-1 statutory authorities.
- #122 `content(study-abroad)`: Form I-20 deficit calculation & Section 80E tax deduction guides (ART-126, ART-127).
- #121 `feat(audit)`: Targeted file prose audit and canonical link redirects.
- #120 `fix(trust)`: Accurate state counting, confirmed-only closing soon, and remove unverified social proof.

**Oct 31**
- `docs/PROJECT_CONTEXT.md`: shared context for all assistants (roles, how work ships, standing decisions, traps). `AGENTS.md` now says to read it first and keep it updated.

**Oct 30**
- Docs cleanup: browser profiles, `scratch/`, one-off exports and old backups removed from git; stale docs moved to `docs/archive/`, `data/archive/`, `plans/archive/`; `GEMINI.md` now points to `AGENTS.md`.

**Oct 13**
- #61, #62 Long-tail pages: OASIS and Odisha portal guides, guide links on scholarship pages, school/college section on state pages. Duplicate Bihar post-matric articles merged; Karnataka income-limit takeaway corrected.
- #60 Study Abroad course pages can hold an article, FAQs and full facts.

**Oct 11-12**
- #59 Sitemap now lists main tools, UP and MahaDBT guides, international hub; test routes dropped.
- #58 Study Abroad university and course pages follow their templates (`docs/study-abroad/`).
- #56, #57 Study Abroad pages appear in the Command Center inbox; approvals refresh the affected pages.
- #53-#55 Study Abroad docs: audit actions, course/university templates, templates for every remaining page type, byline "IndiaScholarships Editorial Team".

**Oct 4-5**
- #51 Command Center **teams** view: one page per team, team filter on the Inbox.
- #42, #44 Scholarship **sources**: `source_pages`, `secondary_sources`, source tiers, `data/scholarship-sources.json`.
- #46 **Evidence score** (0-100) on every inbox proposal.
- #47, #48, #50 **Source backfill**: finds a source page for scholarships that have none; reports no self-citations or redirect links; re-runs stale "ended"/"not-found" outcomes.
- #34-#41 SEO recovery fixes (see `plans/gsc-traffic-recovery.md`): old slugs and subdomains redirect, soft-404 fixes on state/level/Study Abroad hubs, sitemap cleanup, audit no longer flags reader questions.
- #45, #49 Study Abroad country expansion step 0 and hub bug fixes.
- #52 `.mcp.json` and `.claude/settings.local.json` git-ignored (tokens).

**Sep 26-28 (PRs #1-#22: Command Center and Agent Center first build; details in `docs/AGENT_CENTER.md`)**
- #1-#5 Command Center data layer and UI (the `/admin` area).
- #9, #15 Inbox tab for agent proposals; duplicate-proposal fix. #11 morning briefing. #12 run queues.
- #13 quality fixer. #14 "closed" wording on ended scholarships. #21 evidence fact-check.
- #16-#18 traffic and indexing switches. #20 Study Abroad merged into this app.
- #6, #8, #10, #19, #22 preview login relay, logout fix, theme, admin cleanup, tsconfig fix.

**Sep 28-29**
- #29/#32 Kit email popup merged then reverted (held for spam fix).
- #30 AI handoff workflow (`plans/`, `GEMINI.md`). #31 CI quality audit is report-only.
- #23-#28 Study Abroad pages, layouts, redirects.
- Localized pages pulled (Sep 29).

## In progress (not merged yet)

- Branch `feat/command-center-tasks`: Tasks board in Command Center (`app/admin/tasks/`, `/api/admin/command/tasks/`). Move to the list above when merged.
