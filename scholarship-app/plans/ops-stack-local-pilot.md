# Ops stack local pilot: Hermes, then n8n, then Paperclip

Goal: find out, for free and on staging only, whether Hermes (always-on agent, phone chat), n8n (plumbing, visual workflows) and Paperclip (management layer) are worth running as the single "agency" interface, before paying for a VPS (Hostinger KVM 2, 2 vCPU / 8 GB, about Rs 799/month promo, renews Rs 1,199).

Approach: ONE tool at a time, in this order, with a stop-and-review point after each. If an earlier tool already covers what is needed, later tools can wait.

Status: plan only. Nothing installed, nothing connected to production.

## Findings from checking this machine (2026-10-04)
- Docker is NOT installed.
- The Mac has 8 GB RAM in total. Running everything inside Docker Desktop would be tight, so run tools natively (as normal programs) and one at a time.
- A local pilot cannot prove 24/7 reliability (the Mac sleeps) or server security. That is what the VPS is for.

## Ground rules (apply to every phase)
1. Staging only. Use the staging Turso database and staging Vercel deployment. No production credentials anywhere in the pilot.
2. Test credentials only. Read-only where possible.
3. Separate AI API key with a low monthly spend cap, used only for the pilot.
4. Nothing reaches production without a human gate. Code changes go through branch, PR, owner merges.
5. Secrets stay in each tool's credential store or a local git-ignored `.env`. Never in chat or in files in the repo.
6. Install commands and licences come from each project's own docs. Do not guess them.
7. No `git stash`/`pop`; use `&&` to chain git commands (owner's standing rules).

## Phase 1: Hermes alone (about 1 week)
Why first: owner's choice, and it is the tool that adds a genuinely new capability (memory, self-made skills, phone chat). It is also the riskiest (decides things itself, can run commands, bills per use), so it starts contained.

Setup (owner, with help):
- [ ] Create a separate AI API key (Anthropic or OpenRouter) with a low monthly spend cap.
- [ ] Install Hermes natively from the Nous Research docs; check the licence in the repo.
- [ ] Run it from an EMPTY folder, not inside this repo. No project credentials, no GitHub access.
- [ ] Connect Telegram (WhatsApp usually needs a stable server, so later).

Week of tests, in order:
1. Harmless chat tasks: summarise a web page, answer questions.
2. One scheduled daily message (tests its built-in cron).
3. Watch what it stores in memory and which skills it writes for itself.
4. Only after that, read-only access to STAGING data (never production).

Questions to answer:
- [ ] Are its memory and self-made skills actually useful for this work?
- [ ] What does it cost per day with real use?
- [ ] Do you like using it from your phone?
- [ ] Is it safe enough to point at staging data? Can it only propose work (inbox or PR), never publish?
- [ ] Can it reach GitHub and call webhooks if given a token later?

Review point: if Hermes alone covers most of what you want, n8n and Paperclip can wait.

## Phase 2: n8n alone (about 1 evening to start, then 3 days of running)
Run natively with `npx n8n` (http://localhost:5678), or in Docker if Docker is installed and RAM allows. Needs a GitHub token; no AI key is required for n8n itself.

Prerequisite: a fine-grained GitHub token for this repo only, Actions read/write only, nothing else.

Build these first, all against staging:
1. **Failure alert.** On a schedule, list recent GitHub Actions runs; if any failed in the last 24h, send a Telegram message with the link. (New capability, highest value for hands-off.)
2. **Trigger and wait.** Cron node calls `workflow_dispatch` for `refresh-staging.yml` or `daily-freshness-check.yml` with `target=staging`, polls until the run completes, reports the result.
3. **Morning briefing, rebuilt.** Query the staging agent inbox, format the summary, send it. Compare with the existing `morning-briefing.yml` output.

Pass criteria: all three run reliably for 3 days; the owner (and later the teammate) can read and edit them without code.

## Phase 3: Paperclip (about 1 evening)
Install per its own README (paperclip.ing; runs as a Node process with embedded Postgres). Only worth doing if Phases 1-2 show a real need for a management layer across several agents or projects.

Questions to answer:
- [ ] Can one install hold several separate companies/projects?
- [ ] Can it drive Claude (Claude Code) as an agent, and how well?
- [ ] Per-agent monthly budgets: do they auto-pause as advertised?
- [ ] Approvals: can it be the single approval screen, or does it duplicate `/admin/agents` gate cards? Decide which one is official, not both.
- [ ] Set up one company = "India Scholarships" with 2-3 existing agents as read-only workers (Traffic Watchdog, Morning Briefing, Deadline Freshness on staging).

Fallback if Paperclip disappoints: extend the existing Agent Center (per-agent budgets via the planned Settings -> agent settings work) and keep n8n + Hermes.

## Phase 4: put them together (2-3 days, only if the tools earned their place)
- Paperclip agents trigger work through n8n webhooks; n8n triggers the existing GitHub Actions scripts.
- Hermes is the chat front door; it creates tasks in Paperclip or calls n8n.
- Hand-off with Claude Code stays file/Git based: plans in `plans/*.md`, work on a branch, PR, owner merges.
- Measure RAM use of everything running together. This decides the VPS size: KVM 1 (4 GB) vs KVM 2 (8 GB).

## Decisions needed from the owner
1. **Approval policy for hands-off.** Today Deadline Freshness, Fact Check, Scout and Quality Fixer all wait for owner approval. Options: the teammate clears the queue (pinged by n8n), and/or auto-approve low-risk kinds with a clean record (e.g. a deadline date exactly matching the official page, or formatting-only fixes). Keep money amounts, eligibility and new scholarships gated.
2. **Which screen is the official approval screen** if Paperclip is adopted: Paperclip or `/admin/agents`.
3. **Spend cap** for the pilot API key and for production later.

## Mapping of existing automations to n8n (from `.github/workflows/`)
Every workflow has the same shape: pull Turso into a local file, run a Node script (Gemini, Search Console, web), clean/check/backup, push to Turso. That needs a filesystem and Node, so the scripts stay as they are and n8n orchestrates them.

| Automation | In n8n |
|---|---|
| Deadline Freshness, Fact Check, Weekly Maintenance, Scout, Scout Publisher, Quality Fixer, Indexing, Traffic Watchdog | Cron -> GitHub `workflow_dispatch` -> wait -> report. Respect the `dependsOn` order and the workflows' concurrency groups so database writes do not collide |
| Morning Briefing email | Fully rebuildable in n8n |
| Telegram posts for new scholarships | Fully rebuildable (Telegram node) |
| Daily Database Backup | Keep in GitHub Actions; add an n8n check that it succeeded |
| Refresh Staging | Manual n8n button |
| Failure alerts, "N proposals waiting" pings | New in n8n |

Known blockers outside this pilot: AdSense re-authorisation (no revenue workflow until done); Indexing agent's Bing key issue.

## Go / no-go for the VPS
Buy only if the tools you kept ran stably, the owner and teammate can operate them, RAM use is known, and the approval policy is decided. Prefer a 1-month or 12-month term over the 24-month promo for the first purchase. Size: KVM 2 with the plain Docker template, weekly backups on, firewall to ports 80/443, key-only SSH, one domain with a reverse proxy (Caddy) and a login in front. If only Hermes is kept, a smaller plan or the Hostinger managed Hermes plan may be enough.

## Out of scope / holds
- No production credentials, no changes to production agents.
- Backlink outreach and community moderation stay on hold.
- The uncommitted `/assistant` work in the owner's main checkout is not touched.
