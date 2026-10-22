# Command Center: teams, tasks and agents you can create (native build)

Written 2026-10-05. Status: PLAN ONLY. Nothing is built. Owner has not said "go" on any phase.

## Goal

Make `/admin` one simple place where work is organised by **team**, each team has **agents** you can create yourself, and work moves between teams as **tasks** with a chat on each one. No outside tool runs alongside it. The ideas come from AgentRQ, Paperclip, Hermes and OpenClaw; the code is ours, in our own stack (Next.js on Vercel, Turso, GitHub Actions).

Decided so far (owner, 2026-10-05):
- No Plane, no Paperclip, no AgentRQ running next to the site. Build natively.
- Teams: Content research, Content creation, Data accuracy, Strategy, Traffic distribution.
- Agents are per JOB (Scout, Writer, Checker, Publisher), not per content type. Each content type gets a definition file.
- Claude through the **API** (unattended) and through **MCP** (interactive, subscription). See "Two lanes".
- One approval screen: the Inbox. Approval cards stay.

## What we borrow, and from where

| From | Idea | How it shows up here |
|---|---|---|
| AgentRQ | Task lifecycle: not started, ongoing, blocked, completed, plus a chat thread per task | Same statuses. "Blocked" and "needs approval" appear as Inbox cards |
| AgentRQ | Events and triggers: a finished task fires an event that creates a task elsewhere | The handoff pipeline between teams |
| AgentRQ | Cron templates that spawn child tasks; a Supervisor that creates tasks | Recurring jobs; the chat acts as the supervisor |
| AgentRQ | Agents connect over MCP and pull tasks | The MCP lane |
| Paperclip | Per-agent budget that hard-stops at 100%; approval before an agent can hire another | Cost caps; approval before any new agent exists |
| Hermes | Durable kanban board; a learning loop that writes skill files after hard tasks | Task board; agents PROPOSE skill edits, owner approves |
| OpenClaw | Heartbeat (acts on a schedule), skills as markdown, a transcript of every action | Scheduled checks; skill files; a run log for audit |

Not taken: always-on daemons, embedded Postgres, Electron, Google OAuth for agents, unrestricted shell access, or any setting that skips permission checks (Paperclip's Chief of Staff ran with those off during the pilot).

Sources for this section: AgentRQ's ARCHITECTURE.md (read in full); OpenClaw and Hermes from third-party write-ups only, not their code. Treat those two as inspiration, not as verified behaviour.

## How agents can be created without a server

- An **agent is a row in Turso**: name, team, job, model, skills, allowed tools, monthly budget, active or paused.
- A **generic runner** (one GitHub Actions workflow) takes an agent id and a task id, loads that agent's config, runs the model with its allowed tools, and writes progress and the result back as task messages. Every run logs model, tokens in/out and cost.
- Actions minutes are free on the public repo, so the cost is model calls only.
- Limits to design around: about a minute to start a run, a six hour cap per run, and the runner cannot use the owner's Claude subscription.

## Two lanes for Claude

| | API lane (unattended) | MCP lane (interactive) |
|---|---|---|
| How | The runner calls the Anthropic API with tool use | A Claude Code or Claude Desktop session on the owner's Mac connects to a Command Center MCP endpoint and pulls tasks |
| Runs when | Always: cron, triggers, handoffs | Only while a session is open and the Mac is on |
| Cost | Per token, logged per run | Owner's subscription |
| Best for | Daily checks, handoffs, scheduled jobs | Big open-ended jobs the owner wants to watch |

Both lanes call the **same task functions** (get next task, update status, reply, request approval, load skill). A task, reply or approval card behaves the same whichever lane produced it.

MCP endpoint: a Next.js route on Vercel using the MCP HTTP transport, one token per agent. Proposed tools: `get_next_task`, `update_status`, `reply`, `request_approval`, `load_skill`, `save_memory`, `create_task`.

Model guidance from the 2026-10-05 tests (one run each, so indicative only):
- Fact-finding such as deadlines: Gemini 3.8 Flash was the only model that got all five right (about 96 cents, about 12 minutes via agy); Sonnet got 4 of 5 (it called NMMS closed from a news report; the official NSP page says 31 Oct); Haiku found 1 of 5 dates.
- Rule-checking such as link audits: Sonnet and Gemini tied; Haiku missed a duplicate and a wrong pillar.
- A person checks every date before it reaches the site, whichever model ran.

Setup the OWNER does, never pasted in chat: create the Anthropic API key in the Console; add it to GitHub and Vercel secrets; set a monthly spend limit in the Console as a backstop. Unattended Claude runs use the API, not the subscription; automated use of a subscription may carry limits or rules that have not been checked.

## Chat (added 2026-10-05, after brainstorm)

The chat is one place for asking questions, starting work and reviewing cards. Decided direction, modelled on how AgentRQ feeds Claude Code:

- **The Command Center chat talks to a Claude Code session that the owner has open on his Mac, in this repo.** That session has the full project context (CLAUDE.md, AGENTS.md, memory) and costs the same as working here: the owner's subscription, no API tokens, nothing spent while it is idle.
- **How messages arrive:** the session connects to a Command Center MCP server. A chat message typed in the web chat (Mac or phone) is pushed into the running session through the MCP channel notification (`notifications/claude/channel`), the same mechanism AgentRQ's README describes. Claude answers through a `reply` tool and the answer appears in the chat thread.
- **Session closed or Mac off:** messages **queue** in the database, free, and are picked up when a session connects. There is no API fallback in the first version; add one only if the owner misses it.
- **Long or scheduled jobs** still go to the GitHub Actions runner (API lane). The chat starts them and updates appear in the same thread.
- **Launch:** the owner starts Claude Code with the channel flag, e.g. `claude --dangerously-load-development-channels server:<command-center-server>`. As of AgentRQ's docs this is an experimental development flag; whether the owner's Claude Code version supports it is NOT yet checked. Check this first, before building the push.
- **Tools the session gets (MCP):** `getTask` (next queued item), `reply`, `updateStatus`, `createTask`, `requestApproval`, `loadSkill`. Read and propose only; anything that reaches the live site is an approval card the owner approves. Pre-approve only these tools in `.claude/settings.local.json`.
- **Safety:**
  - The MCP token lives only in the owner's local settings, never in the repo. First step before any of this: add `.mcp.json` and `.claude/settings.local.json` to `.gitignore` (a token file sat untracked and un-ignored in this repo on 2026-10-05; nothing was committed).
  - Confirm before anything that costs more than a few cents or touches more than a small batch.
  - The chat never guesses a date: "not found" is an answer.
- **Limits to accept:** the owner must start the session; a session busy mid-task may hold a message until its next step; the channel feature may change with Claude Code updates.
- **Source of truth:** the board and task messages in Turso. The chat only reads and writes them.

Order: this comes after the tasks/messages tables (Phase 1) and replaces the old idea of an API-based chat as the main path. An API chat on Vercel stays optional, only if the owner later wants chat from his phone while the Mac is off.

## Roles (added 2026-10-05): Chief of Staff and pluggable workers

- **Chief of Staff** = a Claude Code session on the owner's Mac (Claude Sonnet or any Claude model he starts), on his subscription, with full project context. It receives chat messages (see Chat), breaks them into tasks, assigns them to workers, reads results, flags doubtful ones, and puts the final approval cards in the Inbox. It cannot publish around the Inbox.
- **Worker agents** = database rows with a **provider and model** field. The generic runner has one adapter per provider: Anthropic API (Haiku, Sonnet, Opus) and Google API (Gemini). Changing a worker's model is changing that field. Workers read and propose only, cannot talk to the owner directly, and report through task messages.
- **Flow:** owner asks the Chief -> Chief creates and assigns tasks -> runner executes -> results return as task messages -> Chief reviews -> cards in the Inbox -> owner approves.
- **Mac off:** scheduled workers still run; their results go straight to the Inbox as cards. The Chief reviews them when a session is next open.
- **Model per job (from the 2026-10-05 tests, one run each):** fact-finding (deadlines, sources) on Gemini 3.8 Flash; rule-checking (link audits, formatting) on Sonnet, or Haiku for plain format checks; do not use Haiku as a researcher (1 of 5 dates found).
- **Owner sets up, never in chat:** a Google API key (the writetoroshan account holds the Google credits; the bizmantra Google AI Pro plan does not cover API use) and an Anthropic API key, both as GitHub and Vercel secrets. The subscription cannot run unattended workers.
- **Rules unchanged:** every run logged with cost, every worker capped, no direct publishing.

## Fallback Chief (added 2026-10-05)

The owner can choose an API fallback for the Chief of Staff (Anthropic or Gemini, a setting) so chat works when no Mac session is open.
- The Command Center records when a Mac session was last seen. Session online: it is the Chief. No session and fallback on: the chat message goes to a Vercel route that calls the chosen model with the same tools (read board, create and assign tasks, request approval). Fallback off: messages queue.
- The fallback does not know the project by itself (no CLAUDE.md, memory or repo access). It loads a short brief each call: agent rules, team definitions, recent board state. Expect good board operations, weaker judgment, no engineering.
- Same rules: read and propose only, no publishing, confirm anything costly, a daily cost cap the owner sets.
- Unverified: whether the channel push works in the owner's Claude Code; Gemini as a coordinator (tested only as a researcher); Vercel function time limits for the owner's plan; cost per fallback message. A short spike should test the channel push and a Haiku and Gemini fallback creating a task from a plain sentence before the real build.

## Accuracy limits (added 2026-10-05, from the model tests)

All tests so far were one run each on about five items, so these are early signals, not measurements.

| Activity | Evidence | Confidence | Safeguard |
|---|---|---|---|
| Deadline checks against official pages | Gemini 3.8: 5 of 5; Sonnet: 4 of 5; Haiku: 1 of 5 | Medium for Gemini, low for Haiku | Owner approves every date |
| Link and structure audits | Gemini and Sonnet claims matched the real files; Haiku missed two real problems | High for Sonnet and Gemini | Prefer a plain script for file checks; model only judges duplicate intent |
| Finding new scholarships | Not tested; the Hermes trial was right about half the time on first tests | Low, unknown | Every idea is an approval card with an official source or NOT FOUND |
| Writing articles | Not tested | Unknown | Checker step plus owner review; fabricated facts are the main risk |
| Chief of Staff turning a sentence into tasks | Not tested | Unknown | Show the plan first; confirm anything costly |

Failure pattern: things checkable against a file or page went well. When an agent could not find the answer, the weaker one invented a confident one (Haiku v1 quoted a source that did not say it; Sonnet called NMMS closed from a news report while the official NSP page said 31 Oct).

Safeguards to build into the runner:
- Verify every quoted sentence appears in the page the agent actually fetched; a faked quote fails automatically.
- Let agents answer NOT FOUND, and require the fetched URL with each answer.
- When two models disagree on a date, flag it instead of choosing one.
- Use scripts for checks a script can do.
- Before trusting any model on a job, an optional benchmark: about 20 items with known answers, three runs each, which also gives cost per item. Not scheduled.

## Data model (new tables in Turso)

- `teams`: id, name, goal, sort order.
- `agents`: id, team, job, name, model, instructions, skills, allowed tools, monthly budget (cents), status.
- `tasks`: id, team, title, body, status (notstarted, ongoing, blocked, completed, rejected), assigned agent, parent task, handoff-from task, cron schedule, fires event, priority, due date.
- `task_messages`: id, task, sender (owner, agent, system), kind (progress, question, approval, result), text, attachments.
- `runs`: id, agent, task, lane (api or mcp), model, tokens in, tokens out, cost, status, started, finished.
- `events` and `triggers`: event name; trigger = when event X happens, create task template Y in team Z.
- `skills`: id, scope (team or agent), name, markdown, version, last changed by.
- Existing inbox cards (`scripts/lib/agent-inbox.js`) stay the approval mechanism. An approval message links to an inbox card.

Agents get READ access plus the ability to create proposals and approval cards. No direct publishing and no writes to the live content database; the owner approves those.

## Files to change (proposed; verify against current code before starting)

- `app/admin/agents/intents.ts`: today fixed patterns tied to scholarships and 8 agent names; becomes team-aware with an AI fallback (Part C of the agent-center roadmap).
- `lib/command-center/agents.ts` and `scripts/lib/agent-inbox.js`: existing agents register here; they move under teams.
- New: admin sidebar and team pages; task board; task page with chat; "create agent" screen; costs page.
- New: `app/api/mcp/...` route for the MCP lane.
- New: `.github/workflows/agent-runner.yml` and `scripts/agent-runner.js`.
- New: `content-types/*.md` definition files (sources, fields, quality and linking rules, publish path, risk and approval level). Reuse `docs/INTERNAL_LINKING_STRATEGY.md` as the linking rules for articles.

## Build order

Each phase is its own branch, then PR, then staging; owner merges.

1. **Teams, tasks, messages.** Tables, teams sidebar, team pages, task board, task page with chat. Existing agents listed under their team. Nothing new runs. Inbox gets a team filter.
2. **Generic runner (API lane).** One workflow, Gemini 3.8 Flash and Claude Haiku/Sonnet, read-only tools, results as task messages, cost per run logged. Start with the deadline check and link audit as the first two agents, since both are already tested.
3. **Create an agent.** A screen to pick team, job, model, skills and budget. Creating or enabling an agent needs owner approval.
4. **Events, triggers, cron.** Handoffs between teams (Scout to Writer to Checker to Publisher) and scheduled tasks.
5. **MCP lane and chat.** The MCP endpoint and tokens, the channel push, and the Chat section above. First check that the owner's Claude Code supports the channel flag, and add `.mcp.json` to `.gitignore`. Messages queue when no session is open.
6. **Skills and the learning loop.** Agents propose skill changes after hard tasks; owner approves each one. Never auto-applied.
7. **Hard budget caps.** A cap that really stops runs, shown on the costs page. (Paperclip's cap worked only when set through the right endpoint; test ours the same way, with a deliberately low cap.)

## How to check it works

- Phase 1: a task created on a team page appears on its board and moves through statuses; an approval card in the Inbox can be filtered by team.
- Phase 2: run the deadline check on the five test scholarships. Expect LIC 15 Oct, Tata Pankh 26 Oct, PM YASASVI 31 Oct, NMMS 31 Oct, BITSAT closed. Compare cost per run with the logged figure and with the Anthropic or Google bill.
- Phase 5: a Claude Code session on the Mac completes a task through MCP and the result shows on the task page.
- Phase 7: set a cap of a few cents, run a task, and confirm the run stops and the agent pauses.

## Risks

- Model answers are right only some of the time (Hermes about half on first tests; Haiku wrong on three of five deadlines). Keep approval cards in front of anything that reaches the site.
- API cost can grow with agents on the fly: log every run, cap every agent, set the Console limit.
- Agents that can create agents is how Paperclip's skill pack worked; keep creation behind owner approval.
- One approval screen only. Do not add a second.

## Questions

- Does the owner's Claude Code version support the channel flag? (Test with a throwaway local MCP server before building anything.)
- Is automated or channel-driven use of the subscription within Anthropic's current terms? Not verified.
- Which model first for the Writer: Sonnet or Gemini?
- Should the owner's non-technical teammate get access to the board in phase 1, or only after phase 3?

## Done
(agent fills in when finished)
