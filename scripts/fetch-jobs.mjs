#!/usr/bin/env node
/**
 * Polls employer applicant-tracking boards directly and writes data/jobs.json.
 *
 * No API keys, no scraping, no rate limits worth worrying about. Every result
 * carries the employer's own posting date, which is the only date worth trusting.
 *
 * Screening comes from lib/screen.js, the same module the website uses, so the
 * cron job and the paste-in tool can never disagree about a verdict.
 *
 *   node scripts/fetch-jobs.mjs                 # last 2 days
 *   node scripts/fetch-jobs.mjs --days 1        # today only
 *   node scripts/fetch-jobs.mjs --all           # every open posting in band
 *   node scripts/fetch-jobs.mjs --verbose       # per-board success or failure
 */

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { screen, strip, matchesCity, wantedTitle, ageInDays } from "../lib/screen.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, "../data/jobs.json");

/* ------------------------------------------------------------------ *
 * BOARDS — add any employer you want watched.
 *
 * Read a slug off the company's careers URL:
 *   boards.greenhouse.io/ACME             -> { ats:"greenhouse", slug:"ACME" }
 *   jobs.lever.co/ACME                    -> { ats:"lever", slug:"ACME" }
 *   jobs.smartrecruiters.com/ACME/123     -> { ats:"smartrecruiters", slug:"ACME" }
 *   jobs.ashbyhq.com/ACME                 -> { ats:"ashby", slug:"ACME" }
 *   acme.recruitee.com                    -> { ats:"recruitee", slug:"acme" }
 *   acme.wd3.myworkdayjobs.com/en-US/SITE -> { ats:"workday", tenant:"acme", wd:"wd3", site:"SITE" }
 *
 * A wrong slug reports "not found" and never breaks the run. Use --verbose.
 * ------------------------------------------------------------------ */
const BOARDS = [
  // Workday tenants verified from live postings
  { name: "Veradigm",        ats: "workday", tenant: "veradigm",       wd: "wd12", site: "VR" },
  { name: "Red Hat",         ats: "workday", tenant: "redhat",         wd: "wd5",  site: "jobs" },
  { name: "Springer Nature", ats: "workday", tenant: "springernature", wd: "wd3",  site: "SpringerNatureCareers" },
  { name: "Evolent",         ats: "workday", tenant: "evolent",        wd: "wd1",  site: "External" },
  { name: "Brookfield",      ats: "workday", tenant: "brookfield",     wd: "wd5",  site: "brookfield" },
  { name: "Cubic",           ats: "workday", tenant: "cubic",          wd: "wd1",  site: "cubic_global_careers" },

  // SmartRecruiters
  { name: "METRO GSC",       ats: "smartrecruiters", slug: "METROMAKRO" },

  // Greenhouse (Addepar and Pico both apply via grnh.se links)
  { name: "Addepar",         ats: "greenhouse", slug: "addepar" },
  { name: "Pico",            ats: "greenhouse", slug: "pico" },
];

const UA = { "user-agent": "Mozilla/5.0 job-watch", accept: "application/json" };

async function getJSON(url, opts = {}) {
  const res = await fetch(url, { headers: UA, ...opts });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

const fetchers = {
  async greenhouse(b) {
    const d = await getJSON(
      `https://boards-api.greenhouse.io/v1/boards/${b.slug}/jobs?content=true`
    );
    return (d.jobs || []).map((j) => ({
      company: b.name,
      title: j.title,
      location: j.location?.name || "",
      posted: j.updated_at || j.first_published || null,
      url: j.absolute_url,
      body: strip(j.content),
      source: "greenhouse",
    }));
  },

  async lever(b) {
    const d = await getJSON(`https://api.lever.co/v0/postings/${b.slug}?mode=json`);
    return (Array.isArray(d) ? d : []).map((j) => ({
      company: b.name,
      title: j.text,
      location: j.categories?.location || "",
      posted: j.createdAt ? new Date(j.createdAt).toISOString() : null,
      url: j.hostedUrl,
      body: strip(j.descriptionPlain || j.description || ""),
      source: "lever",
    }));
  },

  async smartrecruiters(b) {
    const d = await getJSON(
      `https://api.smartrecruiters.com/v1/companies/${b.slug}/postings?limit=100`
    );
    const out = [];
    for (const p of d.content || []) {
      const city = [p.location?.city, p.location?.region, p.location?.country]
        .filter(Boolean)
        .join(", ");
      if (!matchesCity(city) && !p.location?.remote) continue;
      if (!wantedTitle(p.name)) continue;
      let body = "";
      try {
        const full = await getJSON(
          `https://api.smartrecruiters.com/v1/companies/${b.slug}/postings/${p.id}`
        );
        body = strip(JSON.stringify(full.jobAd?.sections || {}));
      } catch {
        /* the detail call is optional; the listing still counts */
      }
      out.push({
        company: b.name,
        title: p.name,
        location: city,
        posted: p.releasedDate || null,
        url: `https://jobs.smartrecruiters.com/${b.slug}/${p.id}`,
        body,
        source: "smartrecruiters",
      });
    }
    return out;
  },

  async ashby(b) {
    const d = await getJSON(`https://api.ashbyhq.com/posting-api/job-board/${b.slug}`);
    return (d.jobs || []).map((j) => ({
      company: b.name,
      title: j.title,
      location: j.location || "",
      posted: j.publishedAt || null,
      url: j.jobUrl,
      body: strip(j.descriptionHtml || ""),
      source: "ashby",
    }));
  },

  async recruitee(b) {
    const d = await getJSON(`https://${b.slug}.recruitee.com/api/offers/`);
    return (d.offers || []).map((j) => ({
      company: b.name,
      title: j.title,
      location: [j.city, j.country].filter(Boolean).join(", "),
      posted: j.published_at || null,
      url: j.careers_url,
      body: strip(j.description || ""),
      source: "recruitee",
    }));
  },

  /* Workday: undocumented but stable public endpoint behind every career site. */
  async workday(b) {
    const base = `https://${b.tenant}.${b.wd}.myworkdayjobs.com`;
    const api = `${base}/wday/cxs/${b.tenant}/${b.site}/jobs`;
    const out = [];
    for (const searchText of ["India", "Pune", "Hyderabad"]) {
      let d;
      try {
        d = await getJSON(api, {
          method: "POST",
          headers: { ...UA, "content-type": "application/json" },
          body: JSON.stringify({ appliedFacets: {}, limit: 20, offset: 0, searchText }),
        });
      } catch {
        continue;
      }
      for (const p of d.jobPostings || []) {
        const loc = p.locationsText || "";
        if (!matchesCity(loc)) continue;
        if (!wantedTitle(p.title)) continue;
        if (out.some((o) => o.url.endsWith(p.externalPath))) continue;
        let body = "";
        try {
          const det = await getJSON(`${base}/wday/cxs/${b.tenant}/${b.site}${p.externalPath}`);
          body = strip(det.jobPostingInfo?.jobDescription || "");
        } catch {
          /* detail optional */
        }
        out.push({
          company: b.name,
          title: p.title,
          location: loc,
          posted: p.postedOn || null, // "Posted Today" / "Posted 3 Days Ago"
          url: `${base}/en-US/${b.site}${p.externalPath}`,
          body,
          source: "workday",
        });
      }
    }
    return out;
  },
};

/* ------------------------------------------------------------------ *
 * RUN
 * ------------------------------------------------------------------ */
const args = process.argv.slice(2);
const VERBOSE = args.includes("--verbose");
const ALL = args.includes("--all");
const DAYS = (() => {
  const i = args.indexOf("--days");
  return i > -1 && args[i + 1] ? parseInt(args[i + 1], 10) : 2;
})();

const istNow = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
console.log(`\nJob watch — ${istNow} IST`);
console.log(
  `Window: ${ALL ? "all open postings" : `last ${DAYS} day(s)`} · band 0–2 yrs · night shifts dropped\n`
);

const raw = [];
const boardStatus = [];

await Promise.all(
  BOARDS.map(async (b) => {
    const fn = fetchers[b.ats];
    if (!fn) {
      boardStatus.push([b.name, `no fetcher for "${b.ats}"`]);
      return;
    }
    try {
      const jobs = await fn(b);
      raw.push(...jobs);
      boardStatus.push([b.name, `${jobs.length} returned`]);
    } catch (e) {
      boardStatus.push([b.name, `failed — ${e.message}`]);
    }
  })
);

if (VERBOSE) {
  console.log("Boards:");
  for (const [n, s] of boardStatus) console.log(`  ${n.padEnd(18)} ${s}`);
  console.log("");
}

let rows = raw
  .filter((j) => matchesCity(j.location))
  .filter((j) => wantedTitle(j.title))
  .map((j) => {
    const s = screen(j.body, j.url);
    return {
      company: j.company,
      title: j.title,
      location: j.location,
      posted: j.posted,
      url: j.url,
      source: j.source,
      verdict: s.verdict,
      minYears: s.minYears,
      night: s.night.map((n) => n.label),
      day: s.day.map((d) => d.label),
      warn: s.soft,
    };
  })
  .filter((j) => j.verdict !== "fail");

if (!ALL) {
  rows = rows.filter((j) => {
    const a = ageInDays(j.posted);
    return a === null ? true : a <= DAYS; // keep undated rather than lose them
  });
}

const byUrl = new Map();
for (const r of rows) if (!byUrl.has(r.url)) byUrl.set(r.url, r);
rows = [...byUrl.values()].sort((a, b) => {
  const av = a.verdict === "pass" ? 0 : 1;
  const bv = b.verdict === "pass" ? 0 : 1;
  if (av !== bv) return av - bv;
  return (ageInDays(a.posted) ?? 99) - (ageInDays(b.posted) ?? 99);
});

const failed = boardStatus.filter(([, s]) => s.startsWith("failed")).length;

if (!rows.length) {
  console.log("Nothing in band and on day shift in this window.");
  console.log(`(${raw.length} postings read across ${BOARDS.length - failed} boards.)`);
  if (failed && !VERBOSE)
    console.log(`${failed} board(s) failed — re-run with --verbose to see which.`);
} else {
  for (const r of rows) {
    const a = ageInDays(r.posted);
    const when =
      a === null ? String(r.posted || "date unknown") : a <= 0 ? "TODAY" : a === 1 ? "yesterday" : `${a} days ago`;
    console.log(`${r.verdict === "pass" ? "✓" : "?"}  ${r.title}`);
    console.log(`   ${r.company} · ${r.location} · ${when}`);
    if (r.minYears !== null) console.log(`   band: ${r.minYears}+ yrs stated`);
    if (r.day.length) console.log(`   hours: ${r.day.join(", ")}`);
    if (r.warn.length) console.log(`   check: ${r.warn.join(" | ")}`);
    console.log(`   ${r.url}\n`);
  }
  console.log(`${rows.length} in band and day shift, from ${raw.length} postings read.`);
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(
  OUT,
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      windowDays: ALL ? null : DAYS,
      boardsRead: BOARDS.length - failed,
      postingsRead: raw.length,
      boardStatus: Object.fromEntries(boardStatus),
      jobs: rows,
    },
    null,
    2
  ) + "\n"
);

console.log(`\nWritten: data/jobs.json`);
