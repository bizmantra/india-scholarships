# SEO quick wins from DataForSEO (India), checked 2026-12-23

Scope: tune existing pages for `up scholarship`, `nsp scholarship`/`nsp login`, `nmms`, `pm scholarship`, `digital gujarat scholarship`, `study in germany`. No new pages.

## Shipped in code (PR from this branch)
| Page | Change |
|---|---|
| `/scholarships-in/uttar-pradesh` | Title, meta and H1 lead with "UP Scholarship"; link strip to the status guide, application guide and portal guide |
| `/guides/up-scholarship-status-check-2026` | Retitled; status section rewritten to the portal's real flow; new PFMS payment section |
| `/guides/up-scholarship-2026-27-application-guide` | Unsupported "within 10 days" claim removed |
| `/guides/up-scholarship`, `/guides/nsp`, `/guides/digital-gujarat-mysy` (portal data) | Title and meta tuned; NSP "2025-26" step fixed; MYSY amount and income limit corrected |
| `/guides/nsp-otr-one-time-registration-guide-2026` | Retitled "NSP Login & OTR Registration"; new "NSP Login" section |
| `/study-abroad/study-in/germany` | Germany-specific title, meta and H1 ("Masters" and "for Indian Students") |

Note: `/guides/nsp-national-scholarship-portal-guide` does not exist; the NSP portal guide is `/guides/nsp`.

## Official facts used (read 2026-12-23)
- UP portal (`scholarship.up.gov.in`): the Status menu lists 2024-25 and older only; the current session is read in the student's own login (student instructions PDF); inputs are Registration Number, DOB, captcha. No "10 days" rule exists; "three days" is the wait before the institute's final print. NPCI/Aadhaar seeding is mandatory (same PDF). The home page links to PFMS "Know your payments" and `resident.uidai.gov.in/bank-mapper`. The PFMS site itself could not be opened from the build machine.
- NSP (`scholarships.gov.in`): OTR is a 14-digit number from Aadhaar/EID; error 904 means update UIDAI AadhaarFaceRD; biometric lock must be "Unlocked"; helpdesk 0120-6619540 and 1800 118 111 (`/nsphelpdesk`).
- MYSY (`mysy.gujarat.gov.in`, FAQ PDF 25-26, Gujarati, read by a worker): 80 percentile, family income up to Rs 6 lakh, tuition aid 50% capped by course; Rs 2 lakh cap is Medical/Dental only. **Owner or a Gujarati reader should confirm** before this is treated as final.

## Needs the Inbox (database rows; no Turso access in this session)
1. **PMSS (two schemes, check which our row is):**
   - Kendriya Sainik Board: `https://ksb.gov.in/scholarships-available.htm`, `.../students-eligible-scholarship.htm`, `.../pmss-new-application.htm`. Rs 2,500 (boys) / Rs 3,000 (girls) a month, 60% in minimum entry qualification, apply at `online.ksb.gov.in`.
   - MHA (CAPF and Assam Rifles wards, via NSP): `https://scholarships.gov.in/public/schemeGuidelines/MoHA-(WARB)-RevisedGuidelines_PMSS(MHA).pdf`, `https://scholarships.gov.in/public/FAQ/FAQonPMSSS.pdf`. Rs 3,000 girls / Rs 2,500 boys a month; guidelines are the 2020-21 text, so confirm amounts still current.
2. **NMMS:** `https://scholarships.gov.in/public/schemeGuidelines/NMMSSGuidelines.pdf` (Rs 12,000 a year, income up to Rs 3.5 lakh, 55%/50% class 7, 40%/32% pass marks; scheme approved to 2025-26, no extension seen), and `https://scholarships.gov.in/All-Scholarships` for dates. State SCERT pages were only seen in search snippets: unverified.
3. **Deadlines (only via Inbox with source, per project rule):** NSP All-Scholarships page shows 2026-27 student application open till 31-12-2026 for NMMS and PMSS (CAPF); KSB says last date 31 Dec 2026; MYSY deadline 31/12/2026 6 PM (Gujarati notice); Digital Gujarat OBC 15/12/2026 to 31/01/2027. These are days away: file first.
4. **Germany:** DAAD sites were down (cyberattack 17 Dec 2026, applications frozen) and `make-it-in-germany.com`, `india.diplo.de` blocked automation. Re-verify in a browser, then propose guide changes for "free study in germany" (note Baden-Wuerttemberg charges non-EU students EUR 1,500 a semester per its ministry page, undated 2017 announcement) and "masters study in germany". No Germany numbers were changed.

## Follow-up status (2026-12-23, later the same day)
| Item | Result |
|---|---|
| Deadline proposals | Filed to the production Inbox (agent `claude-seo-quickwins`): NMMS 2026-12-31 and PMSS CAPF 2026-12-31 (NSP All-Scholarships page), MYSY 2026-12-31 (MYSY notice, Gujarati), Gujarat OBC post-matric 2027-01-31 (gssp.gujarat.gov.in). The OBC one replaced a pending 2026-09-30 date from a non-official site. Script: `scripts/propose-seo-quickwin-deadlines-2026-12-23.js`. Awaiting owner approval. |
| `source_pages` backfill | Written to production for 7 rows: NMMS (national, Gujarat, Maharashtra), PMSS CAPF, PMSS KSB, MYSY, Digital Gujarat portal. Batches: `plans/agy-results/seo-quickwins-source-pages-*.json`. Home-page-only URLs were rejected by the validator, so the Gujarat OBC row got none. |
| MYSY figures | Confirmed by reading the FAQ PDF directly (Q2, Q6, Q12): 80 percentile, income up to Rs 6 lakh, undergraduate only, tuition aid 50% capped by course. |
| State NMMS | Gujarat and Maharashtra read from official PDFs (income Rs 3.5 lakh, 55%/50%, Rs 12,000 a year match national rules). Karnataka 2026-27 application notice not found. |
| Germany | **Still open.** DAAD sites are offline until after New Year (cyberattack notice dated 21.12.2026); `make-it-in-germany.com` serves a bot check. Retry in January, then propose guide changes for "free study in Germany" and "masters study in Germany". |
| Not proposed | Gujarat SC post-matric (window closed 16/12/2026) and ST rows: dates not re-verified. MYSY `amount_annual` 200000 is the Medical/Dental tuition cap only; left as is. |
