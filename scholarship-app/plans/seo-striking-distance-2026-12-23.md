---
title: Striking-distance scholarship guide refresh
status: done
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

## Staging and Inbox review

- Vercel reported a successful deployment for the content commit. All nine updated routes returned HTTP 200 and rendered their expected title or cycle text on the preview.
- Production Inbox **#4972** proposes linking to the [SBI Foundation programme page](https://sbifoundation.in/ashascholarship1) as the official source. The existing **19 September 2026** deadline matches the [official application portal](https://www.sbiashascholarship.co.in/), which reports that the round closed on that date. The Foundation programme page carries the earlier 4 September date. No deadline change was filed.
- Production Inbox **#4973–#4975** propose confirming the existing **30 December 2026** deadline for Chhattisgarh Post-Matric SC, ST and OBC scholarships. The [official e-Medha notice](https://www.postmatric-scholarship.cg.nic.in/HomePage.aspx) gives that date for both fresh and renewal applications. Approval keeps the date and sets its status to confirmed.
- Each proposal carries the official evidence. The Inbox field whitelist does not support source history edits.
