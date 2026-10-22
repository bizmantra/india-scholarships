# Draft Batch 3 (Closing-Soon & Procedural Problem-Solver Series)

## Goal
Write 2 state procedural guides and 1 critical portal troubleshooting guide: e-Kalyan Jharkhand Post-Matric, Tamil Pudhalvan Scheme, and How to Fix a "Defective" Application on NSP. Drafts only — Claude reviews before anything is published.

## Rules (read first)
- Follow `AGENTS.md`, `GEMINI.md`, `docs/RECENT_CHANGES.md`, and `docs/INTERNAL_LINKING_STRATEGY.md`.
- **Links to guides must be `/guides/:slug`** (never `/articles/` or `/pillars/`); scholarship pages are `/scholarships/:slug`.
- **Do not compete with the scholarship page.** Focus on process, document nuances, portal authentication, and common failure points.
- **Sourcing must be strictly Tier 1 official sources** (`ekalyan.cgg.gov.in`, `umagine.tn.gov.in`, `scholarships.gov.in`). Never invent or guess cutoffs or rules.
- Format: Short paragraphs (max 3 lines), 15 words/sentence max, tables, one "Pro Tip", checklists. 900–1,300 words each.
- No first-person pronouns ("I", "me", "my", "we", "our"). Direct, objective advice for Indian students.

## Files to create
1. `content/articles/how-to-apply-jharkhand-ekalyan-scholarship.md`
   - id: `ART-118`, tag: `State Scholarships`, relatedPillarSlug: `jharkhand-scholarships-guide`
   - Title: "How to Apply for Jharkhand e-Kalyan Post-Matric Scholarship: Eligibility, Income Limits & Portal Guide"
   - targetMoneyLink: `/scholarships/jharkhand-e-kalyan-post-matric-scholarship`
   - Key focus: SC/ST/BC category eligibility; ₹2.5 Lakh income ceiling; digital income certificate validity window; bonafide with fee structure requirement; INO college verification and DA/DWWO clearance; Aadhaar-NPCI bank linking.
2. `content/articles/how-to-apply-tamil-pudhalvan-scheme.md`
   - id: `ART-119`, tag: `State Scholarships`, relatedPillarSlug: `tamil-nadu-scholarships-guide`
   - Title: "How to Apply for Tamil Pudhalvan Scheme: ₹1,000 Monthly Aid for Boys, EMIS Verification & Rules"
   - targetMoneyLink: `/scholarships/tamil-pudhalvan-scheme`
   - Key focus: Government school requirement (Class 6 to 12 in Tamil Nadu government schools); EMIS tracking and school TC verification; regular college/polytechnic enrollment; comparison to Pudhumai Penn; monthly DBT transfer to student bank account.
3. `content/articles/how-to-fix-defective-scholarship-application-nsp.md`
   - id: `ART-120`, tag: `NSP & Portals`, relatedPillarSlug: `nsp-national-scholarship-portal-guide`
   - Title: "How to Fix a Defective Scholarship Application on NSP: Institute Remarks, Document Re-Upload & Deadlines"
   - targetMoneyLink: `/scholarships/national-scholarship-portal-nsp`
   - Key focus: "Defective" vs "Rejected" status distinction; common defect remark codes from INO/DNO; step-by-step editing and re-uploading procedure; the critical correction window timeline; avoiding permanent forfeiture.

## Files to edit
- `content/pillars/jharkhand-scholarships-guide.md`: add `how-to-apply-jharkhand-ekalyan-scholarship` to `relatedArticleSlugs`.
- `content/pillars/tamil-nadu-scholarships-guide.md`: add `how-to-apply-tamil-pudhalvan-scheme` to `relatedArticleSlugs`.
- `content/pillars/nsp-national-scholarship-portal-guide.md`: add `how-to-fix-defective-scholarship-application-nsp` to `relatedArticleSlugs`.

## How to check it works
- Run `node scripts/audit-article-links.js` to ensure 0 broken links and 0 style/pronoun warnings.
- Run `npx tsc --noEmit` to ensure TypeScript compilation passes.

## Questions
(agent writes here if blocked)

## Done
- **Part 1 Created**: `content/articles/how-to-apply-jharkhand-ekalyan-scholarship.md` (`ART-118`)
  - Target: Jharkhand e-Kalyan Post-Matric Scholarship
  - Links: `/scholarships/jharkhand-e-kalyan-post-matric-scholarship`, `/guides/jharkhand-scholarships-guide`, `/scholarships-in/jharkhand`.
  - Reverse linking: Added to `relatedArticleSlugs` in `content/pillars/jharkhand-scholarships-guide.md`.
  - Checks: `node scripts/audit-article-links.js` passed (0 broken links, 0 content warnings). `npx tsc --noEmit` passed with 0 errors.
