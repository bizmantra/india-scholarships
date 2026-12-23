# Step 5: file, publish and launch

Hand the checked pages to the owner in the order the database needs.

## Inputs
- Working (this run): `countries/<country>/STATUS.md`
- Working (this run): `plans/<country>-research/live-check-<date>.md`
- Reference (every run): `../uk-launch-runbook-2026-11-28.md`

## Process
Run each filing with `--dry-run` first. The owner approves each stage before the next one is filed.
1. Guides, universities and facts.
2. Courses. A course needs its university to exist first.
3. Corrections from step 4, then re-check the corrected pages.
4. `status: published` changes, **only for pages whose live check says `pass`**.
5. A separate pull request setting `launched: true` in `lib/study-abroad/countries.ts`. The owner merges it last.

Anything the pages link to, such as a calculator, must be merged before launch.

## Outputs
- Inbox proposals, a launch pull request, and an updated `STATUS.md`

## Check
After launch, the hub, one university, one course, the visa guide and the calculator all return 200 and appear in `/sitemap.xml`.
