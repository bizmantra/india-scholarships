# AI features for IndiaScholarships: research and shortlist

*Researched 2026-10-12. This is a research note to decide from. Nothing here is built yet.*

## The short version

What changed in 2026 isn't "chatbots got smarter". Three things shifted, and each one points to a feature we can build:

1. **Google answers more questions itself (AI Mode and AI Overviews).** Publishers lost roughly a third of
   Google referrals in a year, and lists of facts ("what is the NSP deadline") are hit hardest. Pages that only
   repeat facts will keep losing clicks. **Tools that do something for one student are what still earn a visit.**
2. **AI moved from answering to doing.** The trend is AI that finishes a task (makes a checklist, sends a
   reminder, checks a document) instead of just chatting.
3. **AI assistants became a new place to be found.** ChatGPT and Claude can now plug in outside apps (built on
   MCP). A scholarship lookup *inside* ChatGPT is a new channel, partly making up for lost Google traffic.

Our advantage over a generic chatbot is that we have **verified scholarship data** (`scholarships` table, with
`source_pages` and `last_verified`). Every feature below uses AI to *explain and act on our data*, never to make up facts.

## What we already have to build on

- A rule-based eligibility checker (`app/eligibility-checker`, `app/api/check-eligibility`). It filters by state,
  income, marks and level. AI can sit on top of it instead of replacing it.
- A finder wizard, compare tool and calculators under `app/tools`.
- Kit email capture (popup PR held) and a parked chatbot in `git stash` ("assistant WIP").
- A strong NSP guide that already ranks. Rejection and "defective" questions are a big real need there.

## Shortlist (ranked by value for effort)

| # | Feature | What the student gets | Why it helps the site | Effort |
|---|---|---|---|---|
| 1 | **AI eligibility matcher, in plain words** | Types "I'm a girl in class 12, Bihar, OBC, family income ₹2 lakh". Gets their matching scholarships with a one-line *why* for each, plus deadlines. | Unique to us, can't be answered by Google, and a natural email-capture point ("send me this list"). | Small to medium: AI turns the sentence into filters for the checker we already have, then explains the results. |
| 2 | **"Ask about this scholarship" box** on each scholarship page | Asks "can I apply if I'm in 2nd year diploma?" and gets an answer only from that page's verified facts, with the official link. | Keeps people on the page longer and shows us the questions people actually ask, which become content ideas. | Small: one page's data goes to a cheap model with strict "only use this" rules. Can reuse the stashed chatbot. |
| 3 | **Personal document checklist + deadline reminders** | Picks the scholarships they'll apply for and gets one combined list of documents (income certificate, Aadhaar-linked bank account…) and email reminders before each deadline. | Repeat visits and email list growth. This is the "AI that does a task" trend. | Medium: needs a saved list per student (email-based, no login at first). |
| 4 | **Application rejection / "Defective" helper** | Pastes the NSP status or rejection reason and gets what it means and the exact fix steps (e.g. bank not seeded with Aadhaar, name mismatch). | High-intent searches, and builds trust. Pairs with the NSP guide. | Small: a guided Q&A drawing on our guide content. |
| 5 | **Hindi (and other Indian language) answers, with voice** | Asks in Hindi by typing or speaking, and gets the answer back in Hindi, read aloud if wanted. | Most of our audience is more comfortable in Hindi or a regional language. Indian voice APIs (Sarvam Bulbul) are now very cheap (around ₹30 per 10,000 characters in beta). | Add-on to #1 and #2 once they work in English. Unlike the parked locale pages, this doesn't need translated pages. |
| 6 | **IndiaScholarships inside ChatGPT / Claude** | Asks ChatGPT "find scholarships for me" and our tool answers with our data and links. | A new discovery channel while Google sends fewer clicks. | Medium: publish a small MCP server over our data. OpenAI's app directory is still "preview" and its rules changed during 2026, so do this after #1 is proven. |
| 7 | **Essay / SOP feedback (coach, not ghostwriter)** | Pastes their scholarship statement and gets feedback on clarity and what's missing. It does not write the essay for them. | Popular with competitors (ScholarshipOwl, PRSPCT). Most useful for study-abroad and private scholarships. | Medium. Lower priority, since most Indian government scholarships need no essay. |

### Not recommended now

- **Uploading documents for the AI to check** (Aadhaar, income certificate). That means storing sensitive personal
  data, which brings privacy and legal risk. Use a checklist (#3) instead.
- **An open-ended "ask anything" chatbot.** It will make up deadlines and amounts. Every answer must come from our database.
- **llms.txt and other "AI SEO" tricks.** Independent evidence shows no traffic effect. It's harmless housekeeping at best.
- **Running our own model on a VPS** (see the earlier discussion). Use a pay-per-use API first and switch later only if volume justifies it.

## How it would be built (plain version)

- **Model:** a cheap, fast hosted model through an API. Open-weight models (Qwen, Llama, Gemma) can be hosted by
  Groq, Together or DeepInfra, or we can use a small Claude, Gemini or GPT tier. Expected cost at our traffic
  is a few dollars to tens of dollars a month. Keep the code provider-neutral so we can switch.
- **Safety rules on every feature:** answer only from our data, always show the official link and
  `last_verified` date, say "we don't know, check the official page" when unsure, and limit requests per
  visitor so bots can't run up the bill.
- **Measure:** log questions asked (no personal data). They become a free source of content ideas and show which
  scholarships need better data.

## Recommended first step

Build **#1 (AI eligibility matcher)** on top of the existing checker, together with the "email me this list"
button. It's the most unique feature, uses work we already have, and supports the email list. Then add **#2**
using the stashed chatbot code. Decide on #5 and #6 once we see usage.

## Sources

- AI-in-education trends (vendor blogs, directional only): [Educativa](https://www.educativa.com/en/blog/ai-trends-in-education-for-2026/), [Disco](https://www.disco.co/blog/ai-agents-for-education-2026), [ibl.ai](https://ibl.ai/blog/higher-education-technology-trends-for-2026)
- Google AI search and publisher traffic: [Press Gazette (Reuters Institute / Chartbeat)](https://pressgazette.co.uk/media-audience-and-business-data/google-traffic-down-2025-trends-report-2026/), [AI Mode click-through study](https://letsdatascience.com/news/study-finds-google-ai-search-reduces-referrals-9881ee58), [AI Weekly](https://aiweekly.co/alerts/googles-ai-mode-walls-off-web-starves-publisher-traffic)
- llms.txt evidence: [LLM Pulse](https://llmpulse.ai/blog/llm-seo-vs-traditional-seo/), [Zero Gravity Marketing](https://zerogravitymarketing.com/blog/upcoming-seo-predictions/)
- Competitors using AI: [PRSPCT AI](https://trustmrr.com/startup/prspct-ai), [ScholarPath AI](https://www.producthunt.com/p/scholarpath-ai/scholarpath-ai), [AI study-abroad platforms](https://datarootlabs.com/blog/ai-platforms-for-students-abroad), [Buddy4Study on WhatsApp](https://business.whatsapp.com/resources/success-stories/buddy4study)
- ChatGPT apps / MCP: [Tollbit](https://tollbit.com/blog/open-ai-app-sdk/), [Drio guide](https://www.getdrio.com/blog/openai-apps-sdk-guide), [MCP Apps vs Apps SDK](https://mcp.directory/blog/mcp-apps-standard-vs-openai-apps-sdk-2026)
- Indian voice AI: [InVideo on Sarvam Bulbul](https://invideo.io/blog/sarvam-bulbul-indian-tts/), [CallMissed comparison](https://www.callmissed.com/blog/best-voice-ai-apis-indian-languages-2026)
- NSP rejection reasons (student need for #4): [RTI wiki recovery guide](https://righttoinformation.wiki/rejection-recovery/scholarship-rejected), [our NSP guide](https://www.indiascholarships.in/guides/nsp-national-scholarship-portal-guide)
