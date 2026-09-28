# IndiaScholarships.in — Revenue Growth Roadmap

> Generated: 23 July 2026
> Context: Site has 4,000+ pages and decent traffic, but AdSense RPM is low because traffic is 99%+ India-sourced and 83% mobile — both structurally low-CPC for AdSense. This roadmap prioritizes diversifying income beyond AdSense and squeezing more value from existing traffic, rather than pure content volume growth.
> Backlog convention follows existing project format (IS-XX = dev, CNT-XX = content). New items here use REV-XX to avoid ID collisions — renumber into the main backlog when adopted.

## Diagnosis Recap

- 115,948 of ~117,000 total GSC clicks (99%+) are from India. AdSense RPM for India traffic typically runs $0.10–$0.40 vs. $3–$15+ for US/UK/CA/AU on similar content.
- 83% of clicks are mobile (96,946 of 116,685) — mobile ad units run 20–40% lower RPM than desktop even within the same geo.
- Top queries are informational/navigational (scholarship names, status checks) — low commercial intent, low CPC categories.
- Implication: RPM ceiling is structural. The lever isn't "fix AdSense," it's "add income streams that monetize India-intent traffic well, and increase pages/session so low RPM is offset by volume."

## Priority Tiers

### Tier 1 — Do First (High impact, already partially scoped in backlog)

| ID | Task | Impact | Effort | Notes |
|---|---|---|---|---|
| REV-01 | Ship IS-14 (Education loan affiliate — HDFC Credila/Avanse) | High | Medium | Already backlogged. Highest-intent monetization surface you have — scholarship seekers actively evaluating loan gaps. Prioritize over new content pushes. |
| REV-02 | Ship IS-4 (Email capture on eligibility checker results) | High | Low | Already backlogged. Turns your best-engagement tool into a lead-gen asset. Pair with REV-03 below before shipping so captured leads have somewhere to go. |
| REV-03 | Define lead monetization path for captured emails/phone numbers | High | Medium | Decide: sell as opted-in leads to coaching institutes/loan providers, or build WhatsApp/SMS deadline-alert subscription (advertisers pay for opted-in student lists). Blocks REV-02 payoff. |
| REV-04 | Add sticky in-content ad unit after first 2–3 paragraphs on long-form pages | Medium | Low | Pure placement/density change, no new content needed. Target pages: deadline guides, "how to apply" pages with longest dwell time. |
| REV-05 | Confirm/add mobile sticky footer ad unit site-wide | Medium | Low | Referenced in mock AdSense data ("Detail_Pages_Sticky_Footer_Banner") — verify it's live in production, not just mock mode. |

### Tier 2 — Next Quarter (Medium-high impact, needs setup work)

| ID | Task | Impact | Effort | Notes |
|---|---|---|---|---|
| REV-06 | Trial Ezoic (or similar header-bidding network) on a subset of pages | High | Medium | Real-world reports show 20–50% RPM lift for India-heavy sites vs. stock AdSense, from real-time placement/density testing. Test on ~10% of traffic before full migration. |
| REV-07 | Add EdTech affiliate placements (Byju's, Unacademy, Testbook) on relevant content pages | Medium | Medium | High India-specific payouts. Place contextually on exam-prep-adjacent scholarship pages, not site-wide. |
| REV-08 | Convert calculator tools (EMI, cost, income) into lead-capture + partner referral points | High | Medium | 7 live tools get high engagement but currently just display results. Add "recommended for you" loan/finance partner module post-calculation. |
| REV-09 | Ship IS-58/CNT content track: international/diaspora scholarship content (already scoped: DAAD, GKS, Australia Awards, Fulbright, Clarendon, GREAT) | High | Medium | Already researched per CNT-30. This is the direct lever for pulling in US/UK/CA/AU traffic at 5–10x AdSense RPM. Fast-track publishing over new India-only content. |

### Tier 3 — Ongoing / Opportunistic

| ID | Task | Impact | Effort | Notes |
|---|---|---|---|---|
| REV-10 | Add 2–3 ad slots (not 1) on long-form status/deadline pages | Medium | Low | Increases impressions per session without adding pages. |
| REV-11 | Build status-checker widgets for high-volume navigational queries (from content-gap-report.md: "up scholarship status," "nsp scholarship," etc.) | Medium | Medium | These 500K+/mo queries are status-check intent, not read intent — a tool captures more time-on-page and repeat visits than a static article. |
| REV-12 | Explore Telegram bot monetization (IS-87 already scoped for alerts) — sponsor slots or premium alert tier | Low–Medium | Low | Adjacent to existing backlog item, low-cost to bolt on once IS-87 ships. |
| REV-13 | Re-evaluate AdSense ad formats/sizes quarterly via reports.generate API (script already exists: scripts/pull-ga4-data.js pattern) | Low | Low | Ongoing hygiene — rerun the AdSense diagnostic script monthly once network access allows it (blocked in this sandbox; run locally). |

## Suggested Sequencing

1. **Weeks 1–2**: REV-02 + REV-03 (email capture + monetization path defined together), REV-04, REV-05 — all low-effort, no new content needed.
2. **Weeks 2–6**: REV-01 (loan affiliate), REV-08 (tool-to-lead conversion), REV-09 (fast-track international content already researched).
3. **Weeks 4–8**: REV-06 (Ezoic trial), REV-07 (EdTech affiliates).
4. **Ongoing**: REV-10, REV-11, REV-12, REV-13.

## What NOT to prioritize right now

More India-only informational content at current volume — you already have 4,000+ pages and the RPM ceiling is geo/intent-driven, not content-volume-driven. New content should specifically target international/diaspora intent (REV-09) or add interactive tools (REV-11), not more static India-scholarship articles.
