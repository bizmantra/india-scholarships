# Instructions for AI agents (Claude, Codex, Antigravity)

> Workspace catalog: route by task below and load only what your step needs. Never load `docs/archive/`, `docs/PRODUCT_VISION_STRATEGY_TACTICS.md`, or `docs/ARCHITECTURE_CONTEXT.md` unless specifically asked.

## Route by task

| Task | Start at | Stop at |
|---|---|---|
| Orientation, roles, shipping rules | [PROJECT_CONTEXT.md](scholarship-app/docs/PROJECT_CONTEXT.md) & [RECENT_CHANGES.md](scholarship-app/docs/RECENT_CHANGES.md) | — |
| Execute a plan in `plans/` | [plans/CONTEXT.md](scholarship-app/plans/CONTEXT.md) | `tsc`, `lint`, `## Done` |
| Research India scholarships | [SCHOLARSHIP_SOURCES.md](scholarship-app/docs/SCHOLARSHIP_SOURCES.md) & `scholarship-app/data/scholarship-sources.json` | Official `source_pages` verified |
| Study Abroad content & proposals | [study-abroad/CONTEXT.md](scholarship-app/docs/study-abroad/CONTEXT.md) | `check-draft-numbers.mjs` & `check-links.mjs` |
| Launch or check a Study Abroad country | [country-launch/CONTEXT.md](scholarship-app/plans/country-launch/CONTEXT.md) | The check in the current step |
| Docs & reference lookup | [docs/CONTEXT.md](scholarship-app/docs/CONTEXT.md) | — |
| Find or run a script | [scripts/_index.md](scholarship-app/scripts/_index.md) | — |
| Check workspace links | `python3 -I _tools/links.py --skip content --skip archive` | Exit 0 |

## Read the shared context first

Before starting any job, read [PROJECT_CONTEXT.md](scholarship-app/docs/PROJECT_CONTEXT.md) (who does what, how work ships, standing decisions, traps) and [RECENT_CHANGES.md](scholarship-app/docs/RECENT_CHANGES.md) (what changed lately). They are the memory every assistant shares; do not rely on a private per-tool memory for facts the others need.

If you learn something the next assistant needs, add it to `PROJECT_CONTEXT.md` in the same pull request. Date anything that can go stale, and delete entries that stop being true. Never put tokens, keys or personal details in it: the repo is public.

## Researching scholarships: check known sources first

Before researching a scholarship (new or existing), read [SCHOLARSHIP_SOURCES.md](scholarship-app/docs/SCHOLARSHIP_SOURCES.md).

- **Existing scholarship:** open its `source_pages`, then `official_source` and `apply_url`, before searching the web.
- **New scholarships:** start from `scholarship-app/data/scholarship-sources.json`, then widen.
- **Afterwards:** save any specific official page you confirmed facts on to `source_pages`, and add any new portal or provider to `scholarship-sources.json`. Platform and listing pages (Buddy4Study, Careers360, …) go to `secondary_sources`, never `source_pages`; never use coaching sites; never change a number on a secondary page alone.

## Task tracking: Notion Project Hub

The `backlog-*.md/json` files and old Notion IS Dev / IS Content Backlogs are retired (2026-10-30). All work is tracked in the Notion Tasks database: https://app.notion.com/p/c4bdba8c6f794c64a649f02d117ad6fe . Follow the agent instructions at https://app.notion.com/p/4082e0a03f1e81f59841e7c38d16633e (Owner = Claude Code / Codex / AI Coding; Project = IndiaScholarships or StudyAbroad; update Status, Last update, Source, and add a handoff comment). Never delete tasks.

## Study Abroad

Study Abroad lives inside `scholarship-app` (routes `app/study-abroad/`, tables `sa_*`). Before touching it, read [scholarship-app/AGENTS.md](scholarship-app/AGENTS.md) item 8 and [study-abroad/CONTEXT.md](scholarship-app/docs/study-abroad/CONTEXT.md). Do not look in the retired `Study-Abroad-IS` repo for rules.
