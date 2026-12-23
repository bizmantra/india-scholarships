# country-launch - take a Study Abroad country from research to live

One job: move one country through five steps, stopping at the check that ends each step.

Start here, then open `countries/<country>/STATUS.md`. It names the current step. Load only that step's file.

| Step | File | Ends when |
|---|---|---|
| 1. Shared facts | [01_shared-facts.md](01_shared-facts.md) | Visa, money and exchange-rate facts are quoted from official pages |
| 2. Research | [02_research.md](02_research.md) | Every university and course fact has a quote, URL and date |
| 3. Draft | [03_draft.md](03_draft.md) | Proposal files pass the number, link and proposal checks |
| 4. Live check | [04_live-check.md](04_live-check.md) | Someone who did not draft the pages has compared them with the official sites |
| 5. File and launch | [05_file-and-launch.md](05_file-and-launch.md) | The owner has approved, published and switched the country on |

## Rules for every step

- One country, one `STATUS.md`. A new country starts as a copy of [_templates/STATUS.md](_templates/STATUS.md).
- Do not start a step until the check before it says `pass`. The owner can overrule this; write down that they did.
- Work in batches of 4 pages or fewer, so the owner can review each batch.
- Propose only. The owner approves, publishes, merges and launches.
- Notion holds the task and its owner. `STATUS.md` holds only what is true of the pages.

## Why the outputs are not in these folders

Existing scripts and docs already expect them elsewhere, so this folder holds the process and the status only.

| Output | Lives in |
|---|---|
| Research notes and check files | `plans/<country>-research/` |
| Page proposal files | `scripts/study-abroad/proposals/` |
| Writing, terms, SEO rules and templates | [docs/study-abroad/CONTEXT.md](../../docs/study-abroad/CONTEXT.md) |
