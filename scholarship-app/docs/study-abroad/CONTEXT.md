# study-abroad - draft and verify Study Abroad pages

One job: author, update, and verify Study Abroad content (`app/study-abroad/`, `sa_*` tables) and proposal JSONs.

Launching a whole country? Start at [country-launch](../../plans/country-launch/CONTEXT.md); it sends you here for drafting.

## Inputs
- Working (this run): task-specific research notes or proposal JSON (e.g. `../../plans/uk-research/...`)
- Reference (every run): `CONTENT_RULES.md`
- Reference (every run): `TERMS.md`
- Reference (every run): `SEO_AND_SCHEMA_RULES.md`
- Reference (every run): `templates/` (use the matching page template)

Do NOT load: `PORT_MAP.md` (unless tracing legacy origin), `backup-seo-fields-2026-09-28.json`, `../ARCHITECTURE_CONTEXT.md`, `../PRODUCT_VISION_STRATEGY_TACTICS.md`.

## Process
1. Pick the template from `templates/` for the target page type.
2. Draft prose following `CONTENT_RULES.md` and define official terms on first use per `TERMS.md`.
3. Enforce slug, schema, and money-page trust rules from `SEO_AND_SCHEMA_RULES.md`.
4. Check all numbers against research notes before filing: run `node scripts/study-abroad/check-draft-numbers.mjs` from `scholarship-app/`.

## Outputs
- Proposal JSONs in `../../scripts/study-abroad/proposals/` or research notes in `../../plans/`

## Check
Run `node scripts/study-abroad/check-draft-numbers.mjs` and `node scripts/study-abroad/check-links.mjs` from `scholarship-app/`; both must pass with no unverified figures or broken links.
