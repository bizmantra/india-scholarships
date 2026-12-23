# Step 4: check the pages against the official sites

A fresh pair of eyes compares each page with the live official site. This is the gate before publishing.

## Inputs
- Working (this run): the page text. Use the database row if the page has been approved, because it may be newer than the proposal file. Read only.
- Working (this run): `countries/<country>/STATUS.md`
- Reference (every run): `../uk-research/cs-ds/verification-batch1-a.md` (a good example)

## Process
1. The checker must not be the assistant or session that drafted the pages.
2. Open each official page in a browser with India or "international" selected. Do not check against the research notes; they can carry the same mistake.
3. Compare fees, dates, entry marks, English scores, scholarships, course codes and visa facts.
4. **Try to disprove every "we found none" and "the page does not say" line.** Open every tab. These lines were the biggest errors in the Australia check.
5. Compare every closing date with today's date. A date that has passed is a fail.
6. Recalculate every total and rupee figure by script.
7. Check that each internal link goes to a page that exists, or will exist at launch.

## Outputs
- `plans/<country>-research/live-check-<date>.md`: a verdict for each page, the evidence, the fixes, and what was not checked

## Check
Each page has one verdict: `pass`, `small fix` or `fix first`. The step passes when no page says `fix first`. Deadlines and exchange rates are checked again if more than 7 days pass before launch.
