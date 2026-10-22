# Hermes full-ops pilot (started 2026-10-13)

Goal: test every Hermes capability against real scholarship-site ops and decide, per capability, keep or drop.
Scope was widened by the owner to "everything and more". Guardrails below do not change.

## Guardrails
- Runs from `~/hermes-sandbox`. No production credentials, no repo write access, no database access.
- Hermes only reads public pages and proposes. Anything that changes the site goes: Hermes output -> human check -> branch -> PR -> owner merges.
- Messaging sends (`messages_send`, `permissions_respond`) only with explicit owner say-so.
- Pause everything with `hermes pause`; resume with `hermes resume`.
- Every Hermes claim is checked by a human or Claude before action (first tests: right about half the time).

## Test matrix
Status: todo / running / pass / fail / needs-owner.

| # | Capability | Test | Status | Result |
|---|---|---|---|---|
| 1 | Cron | Daily site health (key pages 200, sitemap, robots) | running | |
| 2 | Cron | Weekly deadline watch (official pages of scholarships closing in 14 days) | todo | |
| 3 | Kanban | Page-check tasks (study-abroad, universities) | pass (2 earlier) | about half correct |
| 4 | Kanban | Content-gap research brief (3 topics from plans/content-gap-fill-batch-1.md) | running | |
| 5 | Kanban | Competitor snapshot (top 3 scholarship portals: new schemes this week) | running | |
| 6 | Skills | Does it write its own skill after repeated jobs? | todo | |
| 7 | Memory | What does it remember across jobs? Inspect `~/.hermes` memory | todo | |
| 8 | Claude Code skill | Hermes delegates a read-only repo question to Claude Code | todo | |
| 9 | MCP | `hermes` MCP bridge from Claude (needs Telegram) | needs-owner | |
| 10 | Chat | Telegram link, ask from phone | needs-owner | |
| 11 | Webhook | GitHub Actions failure -> webhook -> Hermes summary | todo | |
| 12 | Model | Nous Portal vs Gemini key: quality and cost | needs-owner | |
| 13 | Cost | Cost per day with all jobs on | todo | |

## Review
End of week 2: per row keep / drop; decide whether a VPS is justified (only if 24/7 is needed).
