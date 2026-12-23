# Australia live check, 20 pages, 2026-12-23

**Verdict: fail.** 7 pages pass, 5 need a small fix, and 8 must be fixed before publishing.

Method: the text in the production database (read only) was compared with official pages opened in a browser on 23 December 2026. The India or international view was used where a site has one. The checker did not draft the pages. Totals and rupee figures were recalculated by script.

## Verdict by page

| Page | Inbox item | Verdict | Fix |
|---|---|---|---|
| Guide: student visa | #5010 | pass | |
| Guide: proof of funds | #5011 | **fix first** | 1 |
| Guide: cost of living | #5012 | small fix | 6 |
| Guide: cost of studying | #5013 | small fix | 7 |
| University of Melbourne | #5014 | pass | 8 |
| Monash University | #5015 | pass | |
| University of Queensland (UQ) | #5016 | **fix first** | 2 |
| Australian National University (ANU) | #5017 | **fix first** | 3 |
| RMIT University | #5018 | small fix | 5 |
| Macquarie University | #5019 | **fix first** | 4 |
| Melbourne IT, Data Science | #5020, #5021 | pass | 8 |
| Monash IT, Data Science | #5022, #5023 | pass | |
| UQ Computer Science, Data Science | #5024, #5025 | **fix first** | 2 |
| ANU Computing | #5026 | **fix first** | 3 |
| RMIT IT, Data Science | #5027, #5028 | small fix | 5 |
| Macquarie IT | #5029 | **fix first** | 4 |

## Fixes

### 1. Proof of funds: wrong rupee figure
- Page says: AUD 102,500 is "about ₹60.29 lakh". That is the exchange rate, not the amount.
- Correct: **₹61.80 lakh** (102,500 × 60.29 = 61,79,725).

### 2. UQ (3 pages): says there is no closing date, but there is
- Pages say: UQ "gives no closing date, and we found none". The FAQ, the "Think carefully" list and the `application_deadlines` field repeat it.
- UQ says, in the section marked for international students: "To commence study in semester 2 - May 31 of the year of commencement. To commence study in semester 1 - November 30 of the previous year."
- Correct: Semester 1, 2027 **closed on 30 November 2026**. The next intake is Semester 2, 2027, closing **31 May 2027**.
- UQ also lists 31 January and 30 June. Those are the domestic dates; do not use them.
- Sources: [Computer Science](https://study.uq.edu.au/study-options/programs/master-computer-science-5522?studentType=international), [Data Science](https://study.uq.edu.au/study-options/programs/master-data-science-5660?studentType=international)

### 3. ANU (2 pages): closing date has changed
- Pages say: Semester 1, 2027 closes on 15 December 2026. This is also in both meta descriptions.
- ANU now says, under Semester 1, 2027: "Applications are now open and will close on the 31 December 2026."
- Correct: **31 December 2026**. Take the date out of the meta descriptions, because it passes in 8 days. Semester 2 is still 15 May 2027.
- Source: [ANU international applications](https://study.anu.edu.au/apply/international-applications)

### 4. Macquarie (2 pages): misses an India scholarship and the closing dates
- Pages say: no scholarship for Indian students could be confirmed, and the international closing dates could not be read.
- With India selected, the course page lists the **India $10,000 Early Acceptance Scholarship**. Its own page says "AUD $10,000 per year" for the "Standard course duration", for citizens of India starting in 2027 or later. Applicants are "assessed automatically". They must accept the offer and pay the commencement fee by the acceptance deadline. Numbers depend on funding.
- For courses taught in sessions, the first AUD 10,000 is credited in the **second session** of year one. So do not subtract it from the first payment.
- Closing dates: **8 February 2027** (Session 1) and **12 July 2027** (Session 2). Macquarie adds that the date "may vary depending on your location".
- Also add: the page has a tool that converts Indian marks to Macquarie's average mark.
- Sources: [scholarship](https://www.mq.edu.au/study/admissions-and-entry/scholarships/international/india-10-000-early-acceptance-scholarship/), [course](https://www.mq.edu.au/study/find-a-course/courses/master-of-information-technology/)

### 5. RMIT (3 pages): points to a list that is not there
- Pages say: "RMIT's page has a list of eligible programs."
- The scholarship page names only "Bachelor degree" and "Masters by Coursework", and says to check that your program is eligible. No list was found.
- Correct: tell readers to ask RMIT, or to check the offer letter.
- Source: [Future Leaders Scholarship](https://www.rmit.edu.au/scholarships/international-scholarships/future-leaders-scholarship)

### 6. Cost of living: hard-to-read table
- Every rent figure matches the source. The share-house table shows cents (388.46) and ranges with no range ("₹1.01 to ₹1.01 lakh") for Sydney, Perth, Adelaide and Darwin. Round to whole dollars and show one figure.

### 7. Cost of studying: link not live yet
- The figures match. The link to `/study-abroad/tools/australia-funds-calculator` returns 404 until PR 167 is merged and Australia is launched.

### 8. Melbourne (3 pages): correct today, out of date soon
- The international deadline is 2 January 2027 for both courses. If Australia launches after that, lead with July 2027 (31 May) for IT, and say the 2027 Data Science intake has closed.

### For all 16 university and course pages
- The sources still say "Checked on 28 November 2026", although the exchange rate is from 23 December. Update the date on each page when it is corrected or re-checked.

## What matched

| Area | Facts that matched | Official source |
|---|---|---|
| Visa | Fee AUD 2,500; living money 29,710, 10,394 and 4,449; travel 2,000; income 87,856 and 102,500; 48 hours a fortnight; English scores; 150-word answers; stay periods; rules from 2 October and 28 November 2026 | Home Affairs student visa pages |
| Money rules | Same living and income amounts in law, plus school costs of 13,502 | LIN 19/198 instrument |
| After study | Subclass 485: AUD 5,750, age 35, 2 to 3 years | Home Affairs |
| Rent | All 8 cities: share house, one-bedroom, managed and homestay | Study Australia calculator, "Last updated: November 2026" |
| Exchange rate | ₹60.29 on 23 December 2026 | Reserve Bank of Australia |
| Tuition | All 10 courses, and whole-course totals for Melbourne and RMIT | University course pages |
| English | IELTS 6.5 with no part below 6.0, all 10 courses | University pages; ANU policy |
| Scholarships | Melbourne 20% (two), UQ 20% and 25%, RMIT 20%, Monash amounts | University pages |
| Totals | Visa money, first-year total and rupees on all 16 university and course pages | Recalculated |

## Not checked
- The RMIT fee PDF. The same fees were confirmed on the course pages.
- The Study Australia living-costs page, the government OSHC page and the Australia Awards status.
- Smaller process details, such as how ANU averages grades and Melbourne's 6 to 8 week target for Data Science.
- `sa_facts`: older Australia rows from 28 September duplicate newer ones. The old `australia.insurance.annual_aud` value of 700 conflicts with the guides, which say no official price was found.
