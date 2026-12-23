---
title: Striking-distance scholarship guide refresh
status: in-progress
owner: Codex
---

# Striking-distance scholarship guide refresh

## Goal

Refresh existing guide entry points for seven state scholarship portals and improve SBI Asha and Chhattisgarh coverage. The Bihar redirect was verified live (308 to 200).

## Files to change

- `lib/portalsData.ts` and `lib/editorial.ts` for portal titles, cycle evidence and links.
- `content/articles/{telangana-epass-postmatric-guide,karnataka-ssp-postmatric-guide-2026,west-bengal-svmcm-scholarship-guide,ap-epass-jagananna-vidya-deevena}.md` for existing guide updates.
- `content/pillars/chhattisgarh-scholarships-guide.md` for CG portal coverage.
- `app/scholarships/[slug]/page.tsx` for SBI title.
- `data/scholarship-sources.json` for verified provider and portal entries.
- This plan for evidence, scholarship Inbox proposals and check results.

## Steps

1. Check existing coverage and open registered sources before researching missing facts.
2. Update existing URLs, linking to official evidence and matching guides or scholarship records. Use cycle-specific dates only with official evidence.
3. Prepare changes for staging and record separate scholarship data proposals for review.

## How to check it works

Run TypeScript, lint and the internal-linking checklist. Check staged rendering and report the outcome.

## Questions

## Done

- Bihar returned HTTP 308 at the retired www URL and HTTP 200 at the retained URL. No redirect change.
- The existing canonical guide URLs were retained. SBI Asha already has a scholarship detail page and Chhattisgarh already has a guide and separate SC, ST, and OBC detail pages.
- Jharkhand e-Kalyan displayed 2026–27 post-matric registration as open. No verified closing date. [Official portal](https://ekalyan.cgg.gov.in/)
- Telangana ePASS published a 31 March 2027 deadline for fresh and renewal registration. [Post Matric Scholarship Services](https://telanganaepass.cgg.gov.in/epassonlinelinks.do)
- Karnataka SSP redirected to its consolidated portal. The available Karnataka, SVMCM, Aikyashree, Andhra Pradesh and Odisha sources did not establish a 2026–27 student deadline for the pages updated. [Karnataka SSP](https://ssp.karnataka.gov.in/) · [SVMCM](https://svmcm.wbhed.gov.in/) · [WBMDFC guidelines](https://dev.wbmdfcscholarship.in/main/pdf_view/691727770536.pdf) · [Jnanabhumi](https://jnanabhumi.ap.gov.in/) · [Odisha portal](https://www.scholarship.odisha.gov.in/home)
- TypeScript passed. Full repository lint exited 1 with existing lint findings (1,137 errors and 173 warnings). The workspace link check reported 0 broken links. The editorial links use canonical guide URLs or scholarship detail/state hub URLs.

## Inbox proposal drafts

Compare against the current record before filing. File each field through the Inbox and retain existing source history when adding a source page.

| Existing scholarship | Proposed changes | Official evidence |
| --- | --- | --- |
| `sbi-platinum-jubilee-asha-scholarship` | Set `deadline` to `2026-09-04` and `deadline_status` to `confirmed`. Set `official_source` to the Foundation programme page. Keep the application portal as the apply URL. Add the programme page to `source_pages` for deadline and application status. | The Important Dates section shows “4 September” and “2026” under Application Deadline. The page displays “Application Closed.” [SBI Foundation](https://sbifoundation.in/ashascholarship1) |
| `chhattisgarh-post-matric-scholarship-sc`, `chhattisgarh-post-matric-scholarship-st`, `chhattisgarh-post-matric-scholarship-obc` | Set `deadline` to `2026-12-30` and `deadline_status` to `confirmed` for each record. Add the official notice page to `source_pages` for the deadline. | The notices show “20‑06‑2026 से 30‑12‑2026 तक” for renewal and “01‑08‑2026 से 30‑12‑2026 तक” for fresh applications. [Chhattisgarh e-Medha](https://www.postmatric-scholarship.cg.nic.in/HomePage.aspx) |
