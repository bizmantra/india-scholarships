# Project context (read this before starting any job)

Shared notes for every AI assistant on this project (Claude, Codex, Antigravity, Hermes bots), so none of them
needs the owner to repeat things. It holds what lasts: who does what, how work ships, standing decisions and
traps. For what changed recently, read `RECENT_CHANGES.md`. For rules on touching files, read `../AGENTS.md`.

**This repo is public.** Never add tokens, keys, chat IDs, personal details or private URLs here.

Last reviewed: 2026-10-31. Facts below carry a date where they can go stale; check the code or the owner before relying on an old one.

## What this is

- **indiascholarships.in**: scholarship database and guides for Indian students. Next.js app on Vercel, Turso (libSQL) database. Architecture: `ARCHITECTURE_CONTEXT.md` (partly out of date), data flow: `DATABASE_OPERATIONS.md`.
- **Study Abroad**: lives in the same app (`/study-abroad`, `sa_*` tables). Rules: `study-abroad/`.
- **Command Center** (`/admin`): the owner's control room. Agents file proposals into an Inbox; the owner approves or rejects. Details: `AGENT_CENTER.md`.

## Who does what

| Assistant | Role | Does not |
|---|---|---|
| Claude | Plans and builds features, fixes bugs, opens PRs; may merge ready PRs when the owner asks | Merge PRs without the owner's go-ahead, or merge draft/failing/conflicting PRs |
| Codex | Brainstorming, independent second pass, fact-checking | Build features |
| Antigravity (`agy`) | Content or research from a plan file in `plans/` only | Build features. The owner has said it will not. |
| Hermes bots | Propose changes through the bridge, with human approval | Approve high-risk items, change dates or amounts without a source and quote, run on production |

Content drafted by one AI is checked by another or by a human before it ships. Antigravity has invented dates, test rules and a scheme name before; Codex caught them by re-deriving facts from the repo and official sites.

## How work ships

1. Track the task in Notion as `../AGENTS.md` describes.
2. Work in a **git worktree on a branch cut from `origin/main`**, not in the main checkout. The local `main` is often far behind and holds uncommitted files.
3. One PR per change, off `main`. No stacked PRs: they merge into their base branch, not `main`, and have gone wrong here.
4. Test on staging first (merge the branch into `staging`, check the Vercel preview, which uses the staging database). Only then ask the owner to merge to `main`, which is the live site and the production agents.
5. New scheduled workflows ship with the schedule off; a follow-up PR switches it on after the staging test.
6. **Merging (updated 2026-12-26):** Assistants may run `gh pr merge` when the owner explicitly asks in the current chat, provided the PR is not a draft, has no merge conflicts, and all required checks are green. Otherwise, give the owner the exact command. Never merge a draft, conflicting, or failing PR without explicit approval of those issues.
7. When you merge a feature, add one line to `RECENT_CHANGES.md`.
8. **Clean up after merge.** When the owner says a PR is merged, remove that worktree and its local branch (`git worktree remove <path>` without `--force`, then `git branch -D <branch>`). Remove only if the PR shows MERGED on GitHub, the folder has no uncommitted changes, and nothing is unpushed; otherwise ask. Leave the remote branch alone. Worktrees piled up to 73 before the first cleanup on 2026-11-20.

The owner is not an engineer. Explain in plain language and check before large decisions. End analysis with an item-by-item table the owner can approve line by line, kept separate from the findings.

## Standing decisions

- **No new tools or trials.** The owner stopped agent and project-management tool experiments (Plane, Paperclip, AgentRQ were tried and dropped). Build on the Command Center. Do not suggest new tools unless asked.
- **Deadlines are never filled in bulk.** A date comes only from an official page, through the Inbox, with its source. An old script once invented month-end dates; they are now labelled confirmed / expected / rolling / unknown (`deadline_status`).
- **Automatic deadline publishing (owner approved 2026-12-23, trial first).** A deadline may go live without the owner only when it passes every check in `scripts/lib/deadline-rule.js`: government page or the scheme's own site, exact date on the page as the last date to apply, right scheme, no conflicting date. It starts in trial mode (`auto_publish` = `trial` in `agent_settings`), which only records decisions. Switch to `live` only after a one-week trial with no wrong dates, checked against the official pages. Everything else still goes through the Inbox. Never loosen the rule to raise the pass rate.
- **"Confirmed" needs official evidence** (2026-12-29). Approving a deadline marks it confirmed only if the research answers agreed and the page is a government site or the scholarship's own. Anything else is stored as "expected". Our own pages are never a source. Rule: `scripts/lib/deadline-confirm.js`.
- **Sources:** official pages first; listing sites (Buddy4Study and the like) are secondary; never coaching sites. See `SCHOLARSHIP_SOURCES.md`.
- **Localized pages are gone** (`/hi`, `/bn`, `/ta` and others redirect to English). Do not write or link localized content. A rebuild is planned in `../plans/durable-localization.md` and is parked.
- **Search traffic crashed in Aug 2026 and is recovering.** Plan: `../plans/gsc-traffic-recovery.md`. Bulk page launches were on hold until a checkpoint on 2026-10-19; confirm the current status with the owner before launching pages in bulk.
- **Hermes bridge is staging-only** (merged 2026-10-24). It returns 403 on production unless the owner sets a flag. Do not enable it on production.

## Traps

- **`git stash` is shared by every worktree** and holds the owner's real work in progress. Never `stash` or `stash pop` in a worktree. Chain git commands with `&&`, never `;`. Compare with `git show origin/main:<path>`.
- Merging `origin/main` into a worktree may need `--no-autostash`.
- **Never print or commit secrets.** Check that a key exists by counting lines or length only. Keep `.env*` and `.mcp.json` out of git.
- **Turso is the master database.** Never drop Turso tables; follow the rules in `DATABASE_OPERATIONS.md`. Some Command Center tables are created on first use and are not synced.
- **The committed `data/scholarships.db.backup` is old.** It has no `sa_*` tables, so `USE_LOCAL_DB=true next build` fails while collecting the Study Abroad pages (`no such table: sa_guides`) — not a bug in your change. Run `npm run db:pull` for a current copy before trusting a local production build; `next dev` against the backup still renders scholarship pages. (Checked 2026-11-01.)
- **Adding a country (UK first):** (1) `propose-changes.mjs` only creates a course after its university exists in the database (approved, any status), so file universities first and courses second. (2) Approved pages are `draft`; each needs its own `status: published` proposal. (3) Hidden countries (`launched: false` in `lib/study-abroad/countries.ts`) are filtered out of the sitemap, `generateStaticParams` and the hub; do not bypass `isCountry()`. (4) Every number in an `sa_facts` value change needs a `data/study-abroad/source-checks.json` entry with an exact quote; do not register volatile figures (exchange rates) there, because `verify-sources.mjs` runs weekly. The FX rate is read live from the RBI page in `lib/study-abroad/rbi-rate.ts`. Runbook: `plans/uk-launch-runbook-2026-11-28.md`.
- US visa sources (checked 2026-12-01): `travel.state.gov`, `in.usembassy.gov`, `www.state.gov` and `usvisascheduling.com` return 403 to automated fetches; do not spoof. The in.usembassy.gov visa page and travel.state.gov student page open in a normal browser. `fam.state.gov`, `ice.gov` and `studyinthestates.dhs.gov` could be read. `federalregister.gov` is not in `data/study-abroad/official-domains.json`, so a proposal cannot use it as `source`.
- **Study Abroad links to redirects or drafts warn, they don't block** (2026-12-03). `check-data-formats.js` lets them through so the agents can still save to Turso; `scripts/study-abroad/check-links.mjs` still fails on them. Clean them up with an `sa-crosslinks` proposal. Links to missing pages or hidden countries still block Study Abroad saves. Since 2026-12-23 the scholarship agents run the check with `--job=scholarships`, so a problem that was already live no longer throws away their work (it did from 21 Nov to 14 Dec 2026).
- Official Indian scholarship portals are often JavaScript-rendered and unreadable by plain fetch. Use a browser, not a simple page fetch. "Could not read" is not "does not exist".
- When you give another AI a list of existing content to compare against, give the full list, not a truncated one. A cut-off list made Antigravity pitch pages that already existed.
- Local SQLite scripts can fail on newer Node versions until `npm rebuild better-sqlite3`.
- `agy -p` (headless) stops when it needs permission. Ask the owner before using any skip-permissions flag.

## Where things are

| Need | Look at |
|---|---|
| What changed lately | `RECENT_CHANGES.md` |
| Rules for touching files | `../AGENTS.md`, `../../AGENTS.md` |
| Scholarship research sources | `SCHOLARSHIP_SOURCES.md`, `../data/scholarship-sources.json` |
| Admin and agents | `AGENT_CENTER.md` |
| Database, sync, backups, staging | `DATABASE_OPERATIONS.md` |
| Content links and editorial rules | `INTERNAL_LINKING_STRATEGY.md` |
| Study Abroad content | `study-abroad/` |
| Past decisions | `decision-log/` |
| Plans and trackers | `../plans/` (for example `long-tail-opportunities.md`, `gsc-traffic-recovery.md`) |

## Keeping this file useful

If you learn something the next assistant needs, add it to this file in the same PR that taught you. Date anything that can go stale. Delete entries that stop being true. Keep it short: if a topic needs more than a few lines, write a file in `plans/` or `docs/` and link to it.
