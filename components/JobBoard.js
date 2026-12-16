"use client";

import { useEffect, useMemo, useState } from "react";
import { DOMAINS, CITY_FILTERS } from "../lib/jobs";
import { describeAge, ageInDays } from "../lib/screen";

const KEY_APPLIED = "js_applied";
const KEY_DOM = "js_dom";
const KEY_CITY = "js_city";
const KEY_HIDE = "js_hide";

function load(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v == null ? fallback : JSON.parse(v);
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode, quota, or storage disabled — the page still works */
  }
}

/** Guess a domain for an auto-fetched posting from its title. */
function guessDomain(title = "") {
  const s = title.toLowerCase();
  if (/data|analyt|mis|power bi|tableau|machine learning|scientist|annotation/.test(s)) return "data";
  if (/developer|software|test|qa |quality|automation/.test(s)) return "dev";
  if (/support|desk|administrator|admin|technician|euc|workplace|infrastructure|itsm|analyst/.test(s))
    return "it";
  return "any";
}

function cityOf(location = "") {
  const s = location.toLowerCase();
  if (/hyderabad|secunderabad|telangana|gachibowli|madhapur|hitec|begumpet/.test(s)) return "Hyderabad";
  if (/pune|hinjewadi|kharadi|baner|hadapsar|pimpri|chinchwad|maharashtra|wakad/.test(s)) return "Pune";
  return "Pune";
}

export default function JobBoard({ curated, feed }) {
  const [applied, setApplied] = useState({});
  const [dom, setDom] = useState("all");
  const [city, setCity] = useState("all");
  const [hide, setHide] = useState(false);
  const [q, setQ] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setApplied(load(KEY_APPLIED, {}));
    setDom(load(KEY_DOM, "all"));
    setCity(load(KEY_CITY, "all"));
    setHide(load(KEY_HIDE, false));
    setReady(true);
  }, []);

  /* merge the hand-verified shortlist with whatever the cron job found */
  const all = useMemo(() => {
    const fetched = (feed?.jobs || []).map((j) => ({
      id: "f:" + (j.url || j.title),
      title: j.title,
      company: j.company,
      city: cityOf(j.location),
      domain: guessDomain(j.title),
      band: j.minYears === null || j.minYears === undefined ? "not stated" : `${j.minYears}+ yrs`,
      note:
        (j.day?.length ? `Hours: ${j.day.join(", ")}. ` : "") +
        (j.warn?.length ? `Check: ${j.warn.join("; ")}.` : "Experience line in band, no shift language found."),
      url: j.url,
      posted: j.posted,
      auto: true,
      star: j.verdict === "pass" && j.minYears !== null && j.minYears <= 2,
    }));

    const seen = new Set(curated.map((c) => c.url));
    return [...curated, ...fetched.filter((f) => !seen.has(f.url))];
  }, [curated, feed]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return all
      .filter((j) => (dom === "all" ? true : j.domain === dom))
      .filter((j) => (city === "all" ? true : j.city === city))
      .filter((j) => (hide ? !applied[j.id] : true))
      .filter((j) =>
        !needle
          ? true
          : `${j.title} ${j.company} ${j.note || ""}`.toLowerCase().includes(needle)
      )
      .sort((a, b) => {
        const da = applied[a.id] ? 1 : 0;
        const db = applied[b.id] ? 1 : 0;
        if (da !== db) return da - db;
        if (!!a.star !== !!b.star) return a.star ? -1 : 1;
        const aa = a.posted ? ageInDays(a.posted) ?? 99 : 99;
        const bb = b.posted ? ageInDays(b.posted) ?? 99 : 99;
        return aa - bb;
      });
  }, [all, dom, city, hide, q, applied]);

  function toggle(id) {
    const next = { ...applied };
    if (next[id]) delete next[id];
    else next[id] = Date.now();
    setApplied(next);
    save(KEY_APPLIED, next);
  }

  const doneCount = all.filter((j) => applied[j.id]).length;
  const autoCount = all.filter((j) => j.auto).length;

  return (
    <>
      <div className="card">
        <h2>Verified shortlist</h2>
        <p className="hint">
          Every hand-checked row had its experience line read in the posting body and carries no
          night, rotational or 24&times;7 language. Rows marked <em>auto</em> came from the scheduled
          fetch of employer career boards and were screened by the same engine.
        </p>
        {feed?.generatedAt ? (
          <p className="hint">
            Last automatic fetch:{" "}
            {new Date(feed.generatedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST
            &middot; {feed.postingsRead} postings read across {feed.boardsRead} boards &middot;{" "}
            {autoCount} passed screening.
          </p>
        ) : (
          <p className="hint">
            No automatic fetch has run yet. The GitHub Action fills this in at 09:30 and 19:30 IST.
          </p>
        )}

        <div className="row">
          <select
            value={dom}
            onChange={(e) => {
              setDom(e.target.value);
              save(KEY_DOM, e.target.value);
            }}
            aria-label="Domain"
          >
            {DOMAINS.map((d) => (
              <option key={d.key} value={d.key}>
                {d.label}
              </option>
            ))}
          </select>
          <select
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              save(KEY_CITY, e.target.value);
            }}
            aria-label="City"
          >
            {CITY_FILTERS.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Filter by title, company or note…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search"
          />
          <label className="hint" style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={hide}
              onChange={(e) => {
                setHide(e.target.checked);
                save(KEY_HIDE, e.target.checked);
              }}
            />
            Hide applied
          </label>
          <span className="hint" style={{ marginLeft: "auto" }}>
            {ready ? `${rows.length} shown · ${doneCount} of ${all.length} applied` : `${all.length} roles`}
          </span>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="card">
          <p className="hint">
            Nothing matches those filters. Clear the search box, turn off &ldquo;hide applied&rdquo;, or widen the domain.
          </p>
        </div>
      ) : (
        rows.map((j) => (
          <article key={j.id} className={applied[j.id] ? "job done" : "job"}>
            <div>
              <h3>
                {j.title}
                {j.star ? " ★" : ""}
              </h3>
              <div className="co">{j.company}</div>
              <div className="meta">
                <span className={j.star ? "band star" : "band"}>{j.band}</span>
                <span className="band">{j.city}</span>
                {j.pay ? <span className="band pay">{j.pay}</span> : null}
                {j.posted ? <span className="band">{describeAge(j.posted)}</span> : null}
                {j.auto ? <span className="band">auto</span> : null}
              </div>
              {j.note ? <p className="why">{j.note}</p> : null}
            </div>
            <div className="act">
              <a href={j.url} target="_blank" rel="noopener noreferrer">
                Open
              </a>
              {j.altUrl ? (
                <a className="alt" href={j.altUrl} target="_blank" rel="noopener noreferrer">
                  2nd link
                </a>
              ) : null}
              <button onClick={() => toggle(j.id)}>
                {applied[j.id] ? "Applied ✓" : "Mark applied"}
              </button>
            </div>
          </article>
        ))
      )}
    </>
  );
}
