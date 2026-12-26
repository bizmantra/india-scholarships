# Australia: launch status

Updated: 2026-12-23
Current step: 4 (live check)
Next action: owner approves correction Inbox items #5046 to #5087, then the corrected pages are checked again. Hold publish items #5010 to #5029 until that re-check passes.

| Step | Verdict | Evidence |
|---|---|---|
| 1. Shared facts | pass | Visa and money facts re-read on 2026-12-23. Notes are on the PR 149 branch |
| 2. Research | gaps closing | UQ and Macquarie dates, and the Macquarie India scholarship, re-read on 2026-12-23. Notes: [live-check-fixes-2026-12-23.md](../../../australia-research/live-check-fixes-2026-12-23.md) |
| 3. Draft | pass | 20 pages approved as drafts, 2026-11-28 and 2026-12-23 |
| 4. Live check | **fail** until re-check | First check: [live-check-2026-12-23.md](../../../australia-research/live-check-2026-12-23.md). Corrections filed to the production Inbox the same day |
| 5. File and launch | not ready | Publish items were filed before the live check. `launched: false` |

## Pages

All 20 are `draft` in the database, so none is public.

| Page | Live check |
|---|---|
| Guide: student visa | pass |
| Guide: proof of funds | correction filed (₹61.80 lakh) |
| Guide: cost of living | correction filed (whole-dollar rents) |
| Guide: cost of studying | figures pass; calculator is merged in PR 167 and stays 404 until launch |
| Melbourne, and its IT and Data Science courses | pass, but the deadline is 2 January 2027 |
| Monash, and its IT and Data Science courses | pass |
| Queensland, and its Computer Science and Data Science courses | correction filed (international closing dates) |
| ANU, and its Computing course | correction filed (31 December 2026) |
| RMIT, and its IT and Data Science courses | correction filed (scholarship eligibility wording) |
| Macquarie, and its IT course | correction filed (India scholarship and closing dates) |

## Waiting on
- Owner: approve correction Inbox items #5046 to #5087, keep holding #5010 to #5029, then ask for the re-check.
- PR 167 is merged. The calculator stays hidden while Australia is unlaunched.
- PR 149: still a draft with conflicts. After the live-check-fixes pull request is on `main`, PR 149 can be closed. Do not re-file from it.
