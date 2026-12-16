/**
 * The screening engine. Imported by both the browser UI and the fetch script,
 * so the site and the cron job can never disagree about a verdict.
 *
 * The rule this encodes: a job title tells you nothing about the experience
 * band. Neither does an "entry level" tag or a seniority label. Only the
 * body's stated requirement line counts.
 */

export const MAX_YEARS = 2;

export const CITIES = [
  "pune", "hyderabad", "secunderabad", "hinjewadi", "kharadi", "baner",
  "hadapsar", "pimpri", "chinchwad", "magarpatta", "viman nagar", "wakad",
  "bhugaon", "bibwewadi", "talegaon", "moshi", "gachibowli", "madhapur",
  "hitec", "begumpet", "somajiguda", "saroornagar", "maharashtra", "telangana",
];

/** Titles worth a look. Matched case-insensitively against the title. */
export const WANT = [
  "it support", "desktop support", "service desk", "servicedesk", "helpdesk",
  "help desk", "system administrator", "systems administrator", "sysadmin",
  "technical support", "application support", "end user", "euc", "workplace",
  "deskside", "it executive", "it analyst", "it technician", "it engineer",
  "it operations", "infrastructure support", "technical analyst",
  "support engineer", "support analyst", "support associate",
  "support consultant", "support specialist", "support technician", "itsm", "vdi",
  "data analyst", "data engineer", "mis", "business intelligence", "power bi",
  "tableau", "data scientist", "data annotation", "analytics", "machine learning",
  "software engineer", "developer", "test engineer", "qa engineer",
  "quality engineer", "automation engineer", "associate engineer",
  "graduate engineer", "apprentice", "trainee", "intern", "fresher",
  "graduate programme", "graduate program", "campus", "entry level", "associate",
];

/** Rejected on the title alone, however else it matches. */
export const BLOCK_TITLE = [
  "senior", "sr.", "sr ", "lead ", "principal", "staff ", "architect",
  "manager", "head of", "director", "supervisor", "vp ", "president",
  " iii", " iv", "l3", "l4", "tier 2", "tier ii",
];

/** Night / rotational / round-the-clock signals. Your standing hard no. */
export const NIGHT = [
  [/24\s*[x*×/]\s*7/i, "24×7 coverage"],
  [/\brotational\s+shift/i, "rotational shift"],
  [/\brotating\s+shift/i, "rotating shift"],
  [/\brotational\b/i, "rotational"],
  [/\bnight\s+shift/i, "night shift"],
  [/\bgraveyard/i, "graveyard shift"],
  [/\bUS\s+shift/i, "US shift"],
  [/\bPacific\s+Time|\bPST\s+shift/i, "Pacific Time shift"],
  [/follow[\s-]the[\s-]sun/i, "follow-the-sun"],
  [/shift[\s-]based/i, "shift-based desk"],
  [/\bweek[\s-]offs?\b/i, "rotating week-offs"],
  [/international\s+voice/i, "international voice"],
  [/\b(?:9|10|11)[:.]\d{2}\s*PM\b/i, "evening or night start time"],
  [/\b[12][:.]\d{2}\s*AM\b/i, "small-hours start time"],
  [/on[\s-]call\s+rotation/i, "on-call rotation"],
  [/\bshift\s+ro[as]ter/i, "shift roster"],
];

/** Day-shift signals. Rare, and worth surfacing loudly when present. */
export const DAY = [
  [/9[:.]00\s*AM\s*(?:to|–|-|—)\s*6[:.]00\s*PM/i, "9:00 AM – 6:00 PM stated"],
  [/\bgeneral\s+shift/i, "general shift stated"],
  [/\bday\s+shift/i, "day shift stated"],
  [/monday\s+to\s+(?:friday|saturday)/i, "Mon–Fri/Sat stated"],
  [/\bflexible\s+working\s+hours/i, "flexible hours"],
];

/** Sites that re-stamp a listing with their own crawl date. */
export const RESTAMP = [
  "jobleads", "jobaaj", "builtin.com", "alion.io", "theelitejob", "aldovra",
  "jobboard.co.in", "fresherjobss", "talentd", "meganaukri", "kitjob",
  "sercanto", "jobera.com", "qarera", "jobeedo", "jobs-radar",
  "jobsfrontrunner", "hiresol", "joblaggayi", "career.now", "employswift",
  "todaywalkin", "internshala",
];

/** Sites whose salary or band figure is their own estimate. */
export const ESTIMATE = ["hirastra", "jobluu", "jobaaj", "joblaggayi", "ambitionbox"];

/** Sites that print the employer's real posting timestamp. */
export const TRUSTED = [
  "indeed.com", "foundit.in", "foundit.hk", "naukri.com", "myworkdayjobs.com",
  "greenhouse", "lever.co", "smartrecruiters", "successfactors", "icims",
  "careers.wipro.com", "grnh.se", "taleo", "ashbyhq", "recruitee",
];

const SENIOR_IN_BODY =
  /\b(senior|sr\.?|lead|principal|staff|architect|manager|head of|supervisor|iii|iv|tier\s*2)\b/i;

/** Strip HTML down to readable text. */
export function strip(html) {
  return String(html || "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(+d))
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Every stated experience requirement in the text, highest minimum first,
 * each with the sentence around it so a human can judge the context.
 */
export function readExperience(text) {
  const t = String(text || "");
  const out = [];
  const seen = new Set();
  const pats = [
    /(\d{1,2})\s*\+?\s*(?:[-–—]|to)\s*(\d{1,2})\s*\+?\s*(?:years|yrs|year)\b/gi,
    /(\d{1,2})\s*\+\s*(?:years|yrs|year)\b/gi,
    /\bminimum\s+(?:of\s+)?(\d{1,2})\s*\+?\s*(?:years|yrs|year)\b/gi,
    /\bat\s+least\s+(\d{1,2})\s*\+?\s*(?:years|yrs|year)\b/gi,
    /\bexperience\s*[:\-–]?\s*(\d{1,2})\s*\+?\s*(?:years|yrs|year)?\b/gi,
    /\b(\d{1,2})\s*(?:years|yrs)\s+(?:of\s+)?(?:relevant\s+|hands[\s-]on\s+|prior\s+)?experience/gi,
  ];
  for (const re of pats) {
    let m;
    while ((m = re.exec(t)) !== null) {
      const lo = parseInt(m[1], 10);
      if (Number.isNaN(lo) || lo > 40) continue;
      const key = `${lo}|${m[0].toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const a = Math.max(0, m.index - 95);
      const b = Math.min(t.length, m.index + m[0].length + 95);
      out.push({ min: lo, hit: m[0].trim(), ctx: t.slice(a, b).trim() });
    }
  }
  if (/\bfresher|fresh\s+graduate|no\s+experience\s+required|entry[\s-]level/i.test(t)) {
    const fm = t.match(
      /[^.\n]{0,80}(?:fresher|fresh graduate|no experience required|entry[\s-]level)[^.\n]{0,80}/i
    );
    out.push({
      min: 0,
      hit: "fresher / entry level",
      ctx: fm ? fm[0].trim() : "fresher wording present",
    });
  }
  return out.sort((x, y) => y.min - x.min);
}

export function hostOf(url) {
  try {
    return new URL(String(url).trim()).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function matchesCity(loc, allowRemote = true) {
  const s = String(loc || "").toLowerCase();
  if (!s) return false;
  if (allowRemote && /remote/.test(s) && /india|^remote$/.test(s)) return true;
  return CITIES.some((c) => s.includes(c));
}

export function wantedTitle(title) {
  const s = String(title || "").toLowerCase();
  if (!s) return false;
  if (BLOCK_TITLE.some((b) => s.includes(b))) return false;
  return WANT.some((w) => s.includes(w));
}

/**
 * Screen a posting body. Returns a verdict plus the evidence behind it —
 * never just a score, because the evidence is what you actually read.
 */
export function screen(text, url = "") {
  const t = String(text || "");
  const exp = readExperience(t);
  const minYears = exp.length ? exp[0].min : null;

  const night = [];
  for (const [re, label] of NIGHT) {
    const m = t.match(re);
    if (!m) continue;
    const i = t.search(re);
    const a = Math.max(0, i - 100);
    const b = Math.min(t.length, i + m[0].length + 120);
    night.push({ label, hit: m[0], ctx: t.slice(a, b).trim() });
  }

  const day = [];
  for (const [re, label] of DAY) {
    const m = t.match(re);
    if (m) day.push({ label, hit: m[0] });
  }

  const head = t.slice(0, 320);
  const titleTrap = (head.match(SENIOR_IN_BODY) || [])[0] || null;

  const host = hostOf(url);
  const restamp = host ? RESTAMP.some((s) => host.includes(s)) : false;
  const estimate = host ? ESTIMATE.some((s) => host.includes(s)) : false;
  const trusted = host ? TRUSTED.some((s) => host.includes(s)) : false;

  const wantsMac =
    /\bmacOS\b|\bmac\s+os\b|\bMacBook\b/i.test(t) &&
    !/macOS\s+basics|Windows\/macOS\s+basics/i.test(t);
  const language = (t.match(/\b(German|Japanese|French|Mandarin|JLPT|N4|N5)\b/i) || [])[0] || null;

  const hard = [];
  if (minYears !== null && minYears > MAX_YEARS)
    hard.push(`Asks ${minYears}+ years — above the 0–${MAX_YEARS} band`);
  if (night.length)
    hard.push(`Shift language found: ${night.map((n) => n.label).join(", ")}`);

  const soft = [];
  if (titleTrap)
    soft.push(`Body opens with “${titleTrap}” — check the title matches the role`);
  if (minYears === null)
    soft.push("No experience line found — band unverified, confirm before applying");
  if (restamp)
    soft.push(`${host} re-stamps listings with its crawl date — the posting may be far older than it looks`);
  if (estimate)
    soft.push(`Salary or band shown on ${host} may be that site's estimate, not the employer's figure`);
  if (wantsMac) soft.push("Wants macOS support, beyond basics");
  if (language) soft.push(`Mentions a ${language} language requirement`);

  return {
    verdict: hard.length ? "fail" : soft.length ? "check" : "pass",
    minYears,
    experience: exp,
    night,
    day,
    hard,
    soft,
    host,
    restamp,
    estimate,
    trusted,
    hasServiceNow: /ServiceNow/i.test(t),
    hasItil: /\bITIL\b/i.test(t),
    words: t.trim() ? t.trim().split(/\s+/).length : 0,
  };
}

/** Workday prints words ("Posted Today"); every other board prints a date. */
export function ageInDays(posted) {
  if (!posted) return null;
  const s = String(posted);
  if (/posted\s+today|just\s+posted/i.test(s)) return 0;
  if (/posted\s+yesterday/i.test(s)) return 1;
  const m = s.match(/posted\s+(\d+)\+?\s*days?\s*ago/i);
  if (m) return parseInt(m[1], 10);
  if (/posted\s+30\+/i.test(s)) return 30;
  const t = Date.parse(s);
  if (Number.isNaN(t)) return null;
  return Math.floor((Date.now() - t) / 86_400_000);
}

export function describeAge(posted) {
  const a = ageInDays(posted);
  if (a === null) return String(posted || "date unknown");
  if (a <= 0) return "today";
  if (a === 1) return "yesterday";
  if (a < 7) return `${a} days ago`;
  if (a < 14) return "last week";
  return `${a} days ago`;
}
