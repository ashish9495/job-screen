/**
 * Search links, grouped by how much the source's date can be trusted.
 * Every link already has its freshness filter applied.
 *
 * tier 1 — prints the employer's own posting timestamp
 * tier 2 — the time window is reliable, the "N minutes ago" label is not
 * tier 3 — re-stamps listings with its own crawl date; never trust the date
 */

export const SOURCE_GROUPS = [
  {
    heading: "Indeed and foundit — real posting timestamps",
    tier: 1,
    blurb:
      "These print the employer's clock time. A freshness claim is only safe if it comes from a source in this tier.",
    links: [
      ["Indeed · Pune IT support, 24h", "https://in.indeed.com/jobs?q=%28%22IT+support%22+or+%22desktop+support%22+or+%22service+desk%22+or+%22help+desk%22%29&l=Pune%2C+Maharashtra&sort=date&fromage=1"],
      ["Indeed · Hyderabad IT support, 24h", "https://in.indeed.com/jobs?q=%28%22IT+support%22+or+%22desktop+support%22+or+%22service+desk%22+or+%22help+desk%22%29&l=Hyderabad%2C+Telangana&sort=date&fromage=1"],
      ["Indeed · Pune fresher/trainee, 24h", "https://in.indeed.com/jobs?q=%28fresher+or+trainee+or+apprentice+or+%22entry+level%22%29&l=Pune%2C+Maharashtra&sort=date&fromage=1"],
      ["Indeed · Hyderabad fresher/trainee, 24h", "https://in.indeed.com/jobs?q=%28fresher+or+trainee+or+apprentice+or+%22entry+level%22%29&l=Hyderabad%2C+Telangana&sort=date&fromage=1"],
      ["Indeed · Pune data/MIS, 24h", "https://in.indeed.com/jobs?q=%28%22data+analyst%22+or+%22MIS+executive%22+or+%22power+bi%22%29&l=Pune%2C+Maharashtra&sort=date&fromage=1"],
      ["foundit · Pune IT support", "https://www.foundit.in/search/it-support-jobs-in-pune"],
      ["foundit · Hyderabad IT support", "https://www.foundit.in/search/it-support-jobs-in-hyderabad"],
    ],
  },
  {
    heading: "Naukri — exact-title feeds only",
    tier: 1,
    blurb:
      "Exact-title URLs work. Keyword-combination URLs do not: a combined it-support/service-desk search returned 103 results of which about six were relevant, because Naukri matches “support” and “executive” in the BPO sense. jobAge=1 is the last 24 hours.",
    links: [
      ["Desktop Support Engineer · Pune", "https://www.naukri.com/desktop-support-engineer-jobs-in-pune?jobAge=1"],
      ["Desktop Support Engineer · Hyderabad", "https://www.naukri.com/desktop-support-engineer-jobs-in-hyderabad?jobAge=1"],
      ["System Administrator · Pune", "https://www.naukri.com/system-administrator-jobs-in-pune?jobAge=1"],
      ["System Administrator · Hyderabad", "https://www.naukri.com/system-administrator-jobs-in-hyderabad?jobAge=1"],
      ["Service Desk · Pune", "https://www.naukri.com/service-desk-jobs-in-pune?jobAge=1"],
      ["Service Desk · Hyderabad", "https://www.naukri.com/service-desk-jobs-in-hyderabad?jobAge=1"],
      ["IT Support · Pune", "https://www.naukri.com/it-support-jobs-in-pune?jobAge=1"],
      ["Technical Support Engineer · Pune", "https://www.naukri.com/technical-support-engineer-jobs-in-pune?jobAge=1"],
      ["Fresher IT · Pune", "https://www.naukri.com/fresher-it-jobs-in-pune?jobAge=1&experience=0"],
      ["Fresher IT · Hyderabad", "https://www.naukri.com/fresher-it-jobs-in-hyderabad?jobAge=1&experience=0"],
      ["Data Analyst · Pune", "https://www.naukri.com/data-analyst-jobs-in-pune?jobAge=1&experience=0"],
      ["MIS Executive · Pune", "https://www.naukri.com/mis-executive-jobs-in-pune?jobAge=1&experience=0"],
    ],
  },
  {
    heading: "LinkedIn — window reliable, label is not",
    tier: 2,
    blurb:
      "The last-24-hours filter is trustworthy. The “4 minutes ago” stamp is not — LinkedIn re-promotes and re-bumps old posts, and the same role showed “4 minutes ago” at both 17:00 and 23:09 on the same day.",
    links: [
      ["Pune · IT support, 24h, entry", "https://www.linkedin.com/jobs/search/?keywords=IT%20Support%20OR%20Desktop%20Support%20OR%20Service%20Desk&location=Pune%2C%20Maharashtra%2C%20India&f_TPR=r86400&f_E=1%2C2"],
      ["Hyderabad · IT support, 24h, entry", "https://www.linkedin.com/jobs/search/?keywords=IT%20Support%20OR%20Desktop%20Support%20OR%20Service%20Desk&location=Hyderabad%2C%20Telangana%2C%20India&f_TPR=r86400&f_E=1%2C2"],
      ["Pune · apprentice/trainee, 24h", "https://www.linkedin.com/jobs/search/?keywords=Apprentice%20OR%20Trainee%20OR%20Intern&location=Pune%2C%20Maharashtra%2C%20India&f_TPR=r86400"],
      ["Hyderabad · apprentice/trainee, 24h", "https://www.linkedin.com/jobs/search/?keywords=Apprentice%20OR%20Trainee%20OR%20Intern&location=Hyderabad%2C%20Telangana%2C%20India&f_TPR=r86400"],
      ["Pune · data/analytics, 24h, entry", "https://www.linkedin.com/jobs/search/?keywords=Data%20Analyst%20OR%20MIS%20OR%20Power%20BI&location=Pune%2C%20Maharashtra%2C%20India&f_TPR=r86400&f_E=1%2C2"],
    ],
  },
  {
    heading: "Employer career boards — the only way to prove a date",
    tier: 1,
    blurb:
      "Workday prints “Posted Today / Yesterday / N Days Ago”. Wipro prints a Posting Start Date. These settle any argument about freshness, and they are what the scheduled fetcher polls.",
    links: [
      ["Wipro careers", "https://careers.wipro.com/search/?q=&locationsearch=Pune"],
      ["Red Hat · India", "https://redhat.wd5.myworkdayjobs.com/en-US/jobs"],
      ["Veradigm", "https://veradigm.wd12.myworkdayjobs.com/en-US/VR"],
      ["Springer Nature", "https://springernature.wd3.myworkdayjobs.com/en-US/SpringerNatureCareers"],
      ["Evolent", "https://evolent.wd1.myworkdayjobs.com/en-US/External"],
      ["Accelya", "https://www.accelya.com/careers"],
      ["Infosys", "https://career.infosys.com/joblist"],
      ["Capgemini India", "https://www.capgemini.com/in-en/careers/join-capgemini/job-search/"],
      ["Zensar", "https://www.zensar.com/careers"],
      ["Fujitsu India", "https://www.fujitsu.com/in/about/careers/"],
    ],
  },
  {
    heading: "Never trust the date on these",
    tier: 3,
    blurb:
      "These re-stamp listings with their own crawl date, so a sixteen-day-old posting can read “verified today”. Use them to discover a role, then find the same role on the employer's own board before believing anything about its age.",
    links: [
      ["JobLeads", "https://www.jobleads.com/in"],
      ["jobaaj", "https://www.jobaaj.com"],
      ["Built In", "https://builtin.com"],
      ["alion.io", "https://alion.io"],
      ["TheEliteJob", "https://in.theelitejob.com"],
      ["hirastra", "https://hirastra.com"],
      ["Jobluu", "https://jobluu.com"],
    ],
  },
];

/** Reference content for the Rules page. */
export const GRADE_LADDER = {
  inBand: [
    "Grade 1", "L1", "L2 (at Wipro)", "Engineer I", "Analyst I", "Specialist I",
    "Technician I", "Associate (Fujitsu, YASH, DTCC, Cencora)", "Genpact 5A",
    "Apprentice", "Trainee", "Graduate Engineer Trainee",
  ],
  aboveBand: [
    "II", "2", "III", "IV", "L3", "L4", "Sr", "Senior", "Lead", "Principal",
    "Staff", "Supervisor", "Manager", "AVP", "VP", "Tier 2", "Genpact 4C",
  ],
  traps: [
    "DBS Bank “Associate” is 4+ years — their “Analyst” is the entry grade",
    "Cognizant “SPE” is 2–6 years — “PE” is the entry grade",
    "Wipro L1 and L2 are both 1–3 years; L3 is 3–5 and out of band",
  ],
};

export const DATE_HIERARCHY = [
  {
    rank: "1",
    what: "Employer's own ATS",
    detail:
      "Workday prints “Posted Today / Yesterday / N Days Ago”. Wipro prints a Posting Start Date. Greenhouse, Lever, SmartRecruiters and SuccessFactors all carry real dates. Trust these.",
  },
  {
    rank: "2",
    what: "Indeed and foundit",
    detail:
      "Indeed exposes posted_at and listed_at; foundit prints “Last Updated” with a clock time. Both are real. Note that Indeed's listed_at can be today while posted_at is yesterday — the posting date is the one that counts.",
  },
  {
    rank: "3",
    what: "LinkedIn's 24-hour filter",
    detail:
      "The window is reliable. The relative label on an individual post is not, because LinkedIn re-promotes old listings.",
  },
  {
    rank: "—",
    what: "Everything else",
    detail:
      "Aggregators re-stamp with their crawl date. Discovering a role there is fine; believing its date is not.",
  },
];
