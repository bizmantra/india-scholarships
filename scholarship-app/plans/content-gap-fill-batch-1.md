# Content gap-fill batch 1 — 12 new pieces

## Goal
Publish 12 new articles/pillars that fill real coverage gaps on indiascholarships.in, without duplicating existing pages.

## Source
Ideas from AGY (Antigravity/Gemini) brainstorm, vetted by Claude against the existing `content/articles` and `content/pillars` list, then independently vetted by Codex CLI (which grepped the live repo and fact-checked scheme names on official sites). Run date: 2026-09-28.

## Content list (publish in this order)
| # | Title | Type | Suggested slug | Angle / correction to apply |
|---|---|---|---|---|
| 1 | Scholarships for Students with Disabilities (PwD / Divyangjan) | Pillar | `content/pillars/pwd-disability-scholarships-guide.md` | Central DEPwD schemes, corporate inclusion scholarships, assistive-device allowances. |
| 2 | Delhi Government Scholarships Guide | Pillar | `content/pillars/delhi-scholarships-guide.md` | Map each scheme to the correct GNCTD department (Higher Education vs Welfare) — do not describe "e-District" as the scheme administrator. |
| 3 | Northeast India Scholarships Guide (NEC Merit + Ishan Uday) | Pillar | `content/pillars/northeast-scholarships-guide.md` | Cover the full Northeast region (not just Assam) — NEC Merit and UGC Ishan Uday both serve all NER states. |
| 4 | How to Spot and Avoid Scholarship Scams in India | Article | `content/articles/how-to-spot-and-avoid-scholarship-scams.md` | Fake SMS/WhatsApp "registration fee" scams vs. real schemes; distinguish outright-fake portals from impersonation of real ones. |
| 5 | Education Loan vs. Scholarship: Can You Combine Both? | Article | `content/articles/education-loan-vs-scholarship-rules.md` | Keep scheme-specific — loan/scholarship compatibility rules are not uniform across schemes. |
| 6 | PM-USP CSSS (Central Sector Scheme) Complete Guide | Article | `content/articles/pm-usp-csss-scholarship-guide.md` | CSSS is a *component* of PM-USP, not a renamed scheme. Eligibility is 80th-percentile-and-above plus means/other conditions — don't say "board toppers only". Source: official PM-USP CSSS FAQ (education.gov.in). |
| 7 | PMSSS J&K and Ladakh Scholarship Scheme Guide | Article | `content/articles/pmsss-jk-ladakh-scholarship-guide.md` | AICTE-administered. Describe tuition support as payment up to an approved ceiling, not "full tuition". |
| 8 | How to Get a Caste Validity Certificate for Scholarships | Article | `content/articles/how-to-get-caste-validity-certificate-scholarship.md` | Frame as Maharashtra-led — caste validity (distinct from a caste certificate) is not a universal NSP requirement; note state-by-state variation. |
| 9 | How to Fix a "Defective" Scholarship Application on NSP | Article | `content/articles/how-to-fix-defective-scholarship-application-nsp.md` | Distinct from the existing INO-pending article (that's a different status). Do not claim a universal 7-day correction window across every state portal. |
| 10 | Student Bank Account Rules for DBT Scholarships | Article | `content/articles/student-bank-account-dbt-scholarship-rules.md` | Cover Aadhaar-NPCI seeding, dormant/joint accounts, BSBDA vs. limited-KYC "small accounts" — don't claim all basic accounts have the same credit limits. |
| 11 | Architecture (B.Arch) and Design (NID/NIFT) Scholarships | Article | `content/articles/architecture-design-nift-nid-scholarships.md` | Anchor in verified NIFT/NID institutional aid; note which general scholarships also accept B.Arch/design students. |
| 12 | How Gap Years Affect Scholarship Eligibility | Article | `content/articles/gap-year-scholarship-eligibility-rules.md` | Build as a scheme-by-scheme matrix (e.g. PM-USP CSSS excludes post-Class-12 droppers; others may allow gaps) — don't state one universal rule. |

## Do NOT create as new pages (fold into existing pages instead)
These ideas are good but the topic already has a page — expand/update the existing page, don't create a competing one:
- Uttar Pradesh / West Bengal / Tamil Nadu pillars → already exist at `content/pillars/{uttar-pradesh,west-bengal,tamil-nadu}-scholarships-guide.md`
- PhD/research fellowships → already covered by `content/articles/phd-research-fellowship-scholarships.md`
- Freeship/"Anudhan" card → already covered by `content/articles/sc-st-freeship-card-guide.md` ("Anudhan" isn't a verified scheme name — don't use it)
- Law student pillar → already covered by `content/articles/llb-law-student-scholarships.md`
- AICTE Pragati/Saksham/Swanath → already covered by `content/news/aicte-scholarships-and-fellowships-complete-guide-...md`
- National Overseas Scholarship vs. Chevening/Commonwealth → already has an NOS section in `content/articles/top-overseas-scholarships-sc-st-minority.md`
- "Approved but not credited" PFMS troubleshooting → fold into `content/articles/pfms-scholarship-payment-status-tracking-guide.md` (add the "Payment Sent / Token Generated but not credited" case)

## Cut — do not write
- First-generation learner scholarships (not a consistent national scheme category, would be a thin list of unrelated concessions)
- B.Ed/D.El.Ed scholarships (no unified scheme family to anchor it — would just recycle generic post-matric eligibility)

## Hold — needs a source check before deciding, ask Roshan first
- CA/CS/CMA student scholarships (ICAI/ICSI/ICMAI schemes need institute-by-institute verification)
- Uttarakhand state pillar ("e-Scholarship Uttarakhand" as the master portal may be outdated — verify current routing to NSP vs. the state higher-education portal first)

## How to check it works
- Each new file builds without errors (`npm run build`).
- No title/slug collides with an existing file in `content/articles/` or `content/pillars/`.
- Every factual claim about a scheme name, administering department, or eligibility rule is checked against an official (.gov.in / official portal) source — do not carry over unverified specifics from the brainstorm.

## Questions
(agent writes here if blocked)

## Done
(agent fills in when finished)
