# Portal and SBI research, 23 December 2026

## PFMS and UIDAI
- PFMS DBT FAQ: https://pfms.nic.in/SitePages/doc/PFMS_DBT_FAQ.pdf — “both accounts based and Aadhaar based” payments are routed through NPCI. It also says a successful Aadhaar payment might have reached a freshly seeded account. The guide no longer claims every scholarship uses PFMS or that all payments require Aadhaar seeding.
- UIDAI: https://uidai.gov.in/hi/direct-benefit-transfer — “This account will be seeded with NPCI-mapper by the bank”; UIDAI identifies myAadhaar and NPCI as ways to check seeding status.
- PFMS homepage was inaccessible to web fetch and the browser host was unavailable. Exact current payment-screen fields, NSP tracking and login flow remain unverified; the draft deliberately avoids prescribing fields or timing.

## MPTAAS
- https://tribal.mp.gov.in/MPTAAS shows “नया हितग्राही प्रोफाइल पंजीकरण” and says a beneficiary can see application status through their own dashboard. The registration destination could not be loaded. Requirements, Samagra/KYC fields and post-matric steps remain unverified.

## SBI
- SBI Global Ed-Vantage MITC, November 2024: https://sbi.co.in/documents/16012/49183003/MITC-Global%2BEd-Vantage-%2BNov%272024.pdf/5df57fed-7229-40ca-b367-ccfd7d267264?t=1734939448211 — “Minimum Loan Amount ₹ 7.50 lakh”; “Maximum Loan Amount: ₹ 3.00 crore”; “Margin: 10%”; “Repayment Holiday/ Moratorium: Course period plus 6 months”; “Collateral free loans upto ₹ 50 lakhs to students admitting in select top institutes.” PDF directs readers to the interest-rate page for current rates. The current rate page could not be accessed, so rates and concessions are not verified.
- SBI Student Loan MITC, November 2024: https://sbi.co.in/documents/16012/49127069/MITC-Student%2BLoan-%2BNov%272024.pdf/e9519b55-b254-5560-50c3-152353c5d8f1?t=1734784790491 — “Studies Abroad: Maximum ₹ 7.50 lakh”; higher limits considered under Global Ed-Vantage.
- Older SBI MITC documents disagree with the 2024 version, so dates and applicability must be checked before publishing.

## Existing live SBI coverage (browser-independent search, retry)
- https://www.indiascholarships.in/study-abroad/study-in/usa/us-education-loans-guide is an existing comparison, not a dedicated SBI product guide. It includes SBI limit, interest and moratorium claims that differ from or need checking against the November 2024 MITC. A current-rate check and a database-backed inventory remain necessary before filing any correction or new page.

## MPTAAS registration page direct access (23 December 2026)
- https://www.tribal.mp.gov.in/PMS/Registration/BeneficiaryProfileRegistration/index returned HTTP 200. It shows “हितग्राही का समग्र आई डी”, “ओटीपी प्राप्त करें”, and “ओटीपी सत्यापित करें”.
- The page states: “प्रोफाइल पंजीकरण के लिए समग्र पोर्टल में हितग्राही का आधार ई के वाई सी के पास अनिवार्य है”. It says caste and income information is obtained from Samagra and directs users to update Samagra where needed. This verifies the registration guide's e-KYC requirement; it does not verify logged-in application screens.

## Retry: SBI current site and staging preview
- SBI's current domain appears as https://sbi.bank.in/; search indexes its Global Ed-Vantage product page and education-rate page. Direct fetch returned 404, and indexed rate-page snapshots differ, so no current interest rate is verified. Do not copy a cached rate into the guide.
- GitHub deployment records identify a working Vercel preview. Its Study Abroad sitemap includes the SBI comparison and Section 80E loan page; it does not list a dedicated SBI guide. This only checks published sitemap entries, not unpublished database rows. Preview is an existing deployment and does not contain this worktree's changes.
- SBI 2024 Global Ed-Vantage MITC indexed text: “Repayment Period: Upto 15 years after completion of course & moratorium.” This records the historical document's term; current applicability is unconfirmed.

## SBI rate table indexed 23 December 2026 — provisional
Search-indexed SBI page https://sbi.bank.in/web/interest-rates/interest-rates/loan-schemes-interest-rates/education-loan-scheme?p_p_resource_id=feedback says “SBI EDUCATION LOAN SCHEMES - RATE OF INTEREST (w.e.f. 15.12.2026)” and “Last Updated On : Wednesday, 16-12-2026”. It displays columns Girls Student / All others. For select institutions without security above ₹7.50 lakh to ₹50.00 lakh: 9.15% / 10.15%; select institutions with security above ₹7.50 lakh to ₹3.00 crore: 9.65% / 9.65%; other Global Ed-Vantage with security above ₹7.50 lakh to ₹3.00 crore: 9.65% / 10.15%. It says rates are linked to the external benchmark and floating. The indexed snapshot is not a live source verification: direct fetch still returns 404. Older indexed versions show different rates and must not be mixed with this table.

The rate table says effective 15 December 2026 (15.12.2026).
