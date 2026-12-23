# Step 3: draft the pages

Turn one batch of notes into proposal files. The drafting rules have one home; follow them there.

## Inputs
- Working (this run): `plans/<country>-research/<country>-batch<N>-notes.md`
- Working (this run): `plans/<country>-research/<country>-visa-facts.md`
- Reference (every run): `../../docs/study-abroad/CONTEXT.md`

## Process
1. Follow the process in `docs/study-abroad/CONTEXT.md`, using the template for the page type.
2. Use only facts in the notes. If one is missing, go back to step 2.
3. Work out every total and rupee figure by script, not by hand.
4. Do not put a closing date in a title, summary or meta description. It goes stale there first.

## Outputs
- `scripts/study-abroad/proposals/<country>-<type>-<slug>-<date>.json`

## Check
From `scholarship-app/`, all three pass:
- `node scripts/study-abroad/check-draft-numbers.mjs`. It reads only £, $ and €. For other currencies, run it on a copy with the symbols swapped.
- `node scripts/study-abroad/check-links.mjs`
- `node scripts/study-abroad/check-proposals.mjs <file>`
