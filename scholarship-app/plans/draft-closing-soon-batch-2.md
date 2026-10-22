# Draft Batch 2 (Closing-Soon Series)

## Goal
Write 3 procedural guides for top high-intent schemes closing in the autumn intake cycle: PM-USP CSSS (Central Sector), AICTE Pragati for Girls, and MYSY Gujarat. Drafts only — Claude reviews before anything is published.

## Rules (read first)
- Follow `AGENTS.md`, `GEMINI.md`, `docs/RECENT_CHANGES.md`, and `docs/INTERNAL_LINKING_STRATEGY.md`.
- **Links to guides must be `/guides/:slug`** (never `/articles/` or `/pillars/`); scholarship pages are `/scholarships/:slug`.
- **Do not compete with the scholarship page.** Detail pages cover "what is it, eligibility, amount". Guides must answer "how do I actually get it": step-by-step application walkthrough, income/percentile calculation, institutional verification (INO), common rejection reasons, and timeline.
- **Sourcing must be strictly Tier 1 official sources** (`education.gov.in`, `aicte-india.org`, `mysy.guj.nic.in`, `scholarships.gov.in`). Never invent or guess cutoffs, income thresholds, or dates.
- Match the tone and format of `content/articles/how-to-apply-reliance-foundation-undergraduate-scholarship.md` and `content/articles/pm-yashasvi-scholarship-full-guide.md`: short paragraphs (max 3 lines), 15 words/sentence max, tables, one "Pro Tip", document checklists. 900–1,300 words each.
- No first-person pronouns ("I", "me", "my", "we", "our"). Direct, objective advice for Indian students.

## Files to create
1. `content/articles/how-to-apply-pm-usp-csss-scholarship.md`
   - id: `ART-115`, tag: `Central Government`, relatedPillarSlug: `nsp-national-scholarship-portal-guide`
   - Title: "How to Apply for PM-USP CSSS (Central Sector Scholarship): 80th Percentile Cutoff, NSP OTR & Renewal Rules"
   - targetMoneyLink: `/scholarships/central-sector-scheme-of-scholarship-for-college-and-university-students`
   - Key focus: Clarify that CSSS is a component of PM-USP (not a renamed separate scheme); 80th-percentile state board quota system (not just board toppers); regular vs distance education exclusion; 50% graduation renewal rule; NSP OTR registration.
2. `content/articles/how-to-apply-aicte-pragati-scholarship.md`
   - id: `ART-116`, tag: `Girl Students`, relatedPillarSlug: `engineering-btech-scholarships-guide`
   - Title: "How to Apply for AICTE Pragati Scholarship for Girls: Eligibility, Document Checklist & NSP Application Guide"
   - targetMoneyLink: `/scholarships/aicte-pragati-scholarship-for-girl-students`
   - Key focus: First-year degree vs diploma entry; maximum 2 girls per family rule; ₹8 LPA family income limit; AICTE-approved institution requirement; ₹50,000/year lump-sum contingency usage; institutional verification by INO.
3. `content/articles/how-to-apply-mysy-scholarship-gujarat.md`
   - id: `ART-117`, tag: `State Scholarships`, relatedPillarSlug: `gujarat-scholarships-guide`
   - Title: "How to Apply for MYSY Scholarship Gujarat: 80 Percentile Rule, Tuition Reimbursement & Renewal Guide"
   - targetMoneyLink: `/scholarships/mukhyamantri-yuva-swavalamban-yojana-mysy`
   - Key focus: 80th percentile in Class 10/12; ₹6 LPA family income ceiling; 50% tuition fee reimbursement up to ₹2,00,000 for Medical/Dental and ₹50,000 for Engineering/Diploma; hostel and book allowance; Help Centre document verification; renewal attendance requirements.

## Files to edit
- `content/pillars/nsp-national-scholarship-portal-guide.md`: add `how-to-apply-pm-usp-csss-scholarship` to `relatedArticleSlugs`.
- `content/pillars/engineering-btech-scholarships-guide.md`: add `how-to-apply-aicte-pragati-scholarship` to `relatedArticleSlugs`.
- `content/pillars/gujarat-scholarships-guide.md`: add `how-to-apply-mysy-scholarship-gujarat` to `relatedArticleSlugs`.

## How to check it works
- Run `node scripts/audit-article-links.js` to ensure 0 broken links and 0 style/pronoun warnings.
- Run `npx tsc --noEmit` to ensure TypeScript compilation passes.

## Questions
(agent writes here if blocked)

## Done
- **Part 1 Created**: `content/articles/how-to-apply-pm-usp-csss-scholarship.md` (`ART-115`)
  - Target: PM-USP Central Sector Scheme of Scholarship for College and University Students
  - Links: `/scholarships/central-sector-scheme-of-scholarship-for-college-and-university-students`, `/guides/nsp-national-scholarship-portal-guide`, `/guides/how-to-resolve-pending-at-institute-nodal-officer-ino`.
  - Reverse linking: Added to `relatedArticleSlugs` in `content/pillars/nsp-national-scholarship-portal-guide.md`.
  - Checks: `node scripts/audit-article-links.js` passed (0 broken links, 0 content warnings). `npx tsc --noEmit` and `npm run lint` passed with 0 errors.
- **Part 2 Created**: `content/articles/how-to-apply-aicte-pragati-scholarship.md` (`ART-116`)
  - Target: AICTE Pragati Scholarship for Girl Students
  - Links: `/scholarships/aicte-pragati-scholarship-for-girl-students`, `/guides/engineering-btech-scholarships-guide`, `/guides/nsp-national-scholarship-portal-guide`.
  - Reverse linking: Added to `relatedArticleSlugs` in `content/pillars/engineering-btech-scholarships-guide.md`.
  - Checks: `node scripts/audit-article-links.js` passed (0 broken links, 0 content warnings). `npx tsc --noEmit` passed with 0 errors.
- **Part 3 Created**: `content/articles/how-to-apply-mysy-scholarship-gujarat.md` (`ART-117`)
  - Target: Mukhyamantri Yuva Swavalamban Yojana (MYSY) Gujarat
  - Links: `/scholarships/mukhyamantri-yuva-swavalamban-yojana-mysy`, `/guides/gujarat-scholarships-guide`, `/scholarships-in/gujarat`, `/guides/digital-gujarat-scholarship-portal-guide`.
  - Reverse linking: Added to `relatedArticleSlugs` in `content/pillars/gujarat-scholarships-guide.md`.
  - Checks: `node scripts/audit-article-links.js` passed (0 broken links, 0 content warnings). `npx tsc --noEmit` passed with 0 errors.
