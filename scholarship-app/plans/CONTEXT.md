# plans - execute scoped dev and content handoffs

One job: execute a single plan file in `scholarship-app/plans/` and record the verified outcome.

## Inputs
- Working (this run): `<plan-file>.md` (created from `_TEMPLATE.md`)
- Reference (every run): `../AGENTS.md`
- Reference (every run): `../docs/PROJECT_CONTEXT.md`

Do NOT load: `archive/`, `uk-research/` (unless the plan names it), `../docs/ARCHITECTURE_CONTEXT.md`, `../docs/PRODUCT_VISION_STRATEGY_TACTICS.md`.

## Process
1. Read the assigned plan file. If anything is unclear or missing, stop and write under `## Questions` instead of guessing.
2. Work in a git worktree on a branch cut from `origin/main` (never commit to `main` or use `git stash`).
3. Touch only the files listed under `## Files to change`.
4. For editorial content, also follow `../docs/INTERNAL_LINKING_STRATEGY.md` (use `/guides/:slug`, run its section 12 checklist).

## Outputs
- Modified files listed in the plan
- Updated `<plan-file>.md` with `## Done` (or `## Questions`), or report in `agy-results/`

## Check
Run `npx tsc --noEmit` and `npm run lint` inside `scholarship-app/`, then record the exact results under `## Done` in the plan file.
