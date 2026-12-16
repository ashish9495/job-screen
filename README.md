# Job Screen — Pune and Hyderabad

A job board that screens before you read, built around one rule:

> **A job title tells you nothing about the experience band.** Neither does an "entry level" tag, a "first 25 applicants" badge, or a seniority label. Only the body's stated requirement line counts.

Target: early-career IT support, data and fresher roles in Pune and Hyderabad, **0–2 years**, **day shift only**.

## Why it exists

Searching manually several times a day produced the same two failures over and over:

1. **Roles that looked right and weren't.** A listing titled *"Service Now Jr Admin"* at Johnson Controls had a body headed *"ServiceNow Senior Administrator"* asking **3–6+ years**. A Fujitsu posting titled *"Apprentices, Interns, Industrial Placements"* turned out to be *"HR Service Desk Specialist (Japanese Language Pro)"* requiring **JLPT N4**.
2. **Dates that weren't dates.** Aggregators re-stamp listings with their own crawl date. One site printed *"verified Dec 16"* next to its own admission of *"first seen Nov 30"*.

Both are mechanical problems, so both can be solved mechanically.

## What it does

**Screen a listing** — paste any job description and it parses *every* experience requirement in the body, shows each in its surrounding sentence with the figure highlighted, lists any night or rotational shift language with context, and checks the URL against a list of sources that re-stamp dates. Verdict plus evidence, never just a score.

**Shortlist** — hand-verified roles merged with whatever the scheduled fetch found, filterable by domain and city, searchable, with applied-tracking kept in the browser.

**Search sources** — every search link with its freshness filter pre-applied, grouped by how much the source's date can be trusted.

**Rules & traps** — the grade ladder, the date hierarchy, the captive-IT seam, and a running table of every title-versus-body trap caught so far.

## How it stays current

A GitHub Action runs at **09:30 and 19:30 IST** — just after each of the two Indian posting waves. It polls employer applicant-tracking boards directly:

| ATS | Endpoint | Key needed |
|---|---|---|
| Greenhouse | `boards-api.greenhouse.io/v1/boards/{slug}/jobs` | no |
| Lever | `api.lever.co/v0/postings/{slug}` | no |
| SmartRecruiters | `api.smartrecruiters.com/v1/companies/{slug}/postings` | no |
| Ashby | `api.ashbyhq.com/posting-api/job-board/{slug}` | no |
| Recruitee | `{slug}.recruitee.com/api/offers/` | no |
| Workday | `{tenant}.{wd}.myworkdayjobs.com/wday/cxs/{tenant}/{site}/jobs` | no |

These are public, need no API key, never block requests, and return **the employer's own posting date** — which is the only date in this whole business worth trusting. Results are screened by `lib/screen.js`, the same module the website uses, then written to `data/jobs.json`, committed, and the site redeploys.

### What it deliberately cannot do

It does not touch **Naukri, Indeed or LinkedIn**. They block automated requests, and working around that means either a paid API or scraping that gets the account banned. That is a real gap, because Naukri and Indeed are where Pune's SME and captive-IT roles live. Those stay manual: use the **Search sources** tab, then paste anything promising into the **Screen a listing** tab.

## Running it locally

Needs Node 18 or newer.

```bash
npm install
npm run dev          # http://localhost:3000
npm run fetch        # poll the boards, write data/jobs.json
npm run fetch:today  # today only, with per-board detail
npm run build        # static export into out/
```

## Adding an employer to the watch list

Open `scripts/fetch-jobs.mjs` and add to `BOARDS`. Read the slug off the company's careers URL:

```
boards.greenhouse.io/ACME              -> { ats: "greenhouse", slug: "ACME" }
jobs.lever.co/ACME                     -> { ats: "lever", slug: "ACME" }
jobs.smartrecruiters.com/ACME/123      -> { ats: "smartrecruiters", slug: "ACME" }
jobs.ashbyhq.com/ACME                  -> { ats: "ashby", slug: "ACME" }
acme.recruitee.com                     -> { ats: "recruitee", slug: "acme" }
acme.wd3.myworkdayjobs.com/en-US/SITE  -> { ats: "workday", tenant: "acme", wd: "wd3", site: "SITE" }
```

A wrong slug reports "not found" and never breaks the run — check with `npm run fetch:today`.

Nine boards is a starting set, not coverage. Every employer added makes the automatic half better.

## Tuning the filter

Everything lives in `lib/screen.js`:

- `MAX_YEARS` — the band ceiling, currently 2
- `CITIES` — place names that count as in-area
- `WANT` / `BLOCK_TITLE` — titles to consider and titles to reject outright
- `NIGHT` / `DAY` — shift patterns, as regex plus a human label
- `RESTAMP` / `ESTIMATE` / `TRUSTED` — how much to believe a source's date and figures

Changing it changes both the website and the cron job, because both import this one file.

## Layout

```
app/                 pages: shortlist, screener, sources, rules
components/          Nav, JobBoard, Screener
lib/screen.js        the screening engine — shared by the site and the fetcher
lib/jobs.js          hand-verified shortlist and the trap table
lib/sources.js       search links, grade ladder, date hierarchy
scripts/fetch-jobs.mjs   the board poller
data/jobs.json       written by the Action, read at build time
.github/workflows/   fetch.yml (cron) and deploy.yml (Pages)
```

## A note on what this cannot fix

The structural trade-off in this market is real and no filter removes it: Pune splits into **captive IT at roughly ₹3–5 LPA on day shift** against **outsourced service desk at ₹4–7 LPA on nights**. Filtering out night shifts filters out the better-paying half. That is a choice, not a bug — the site just makes it an informed one.

Likewise: the feed genuinely does not refill between posting waves. An empty result at 12:30 is the market, not a broken search.
