"use client";

import { useState } from "react";
import { screen } from "../lib/screen";

/** Highlight the matched phrase inside its surrounding sentence. */
function Evidence({ ctx, hit }) {
  const i = ctx.toLowerCase().indexOf(hit.toLowerCase());
  if (i < 0) return <div className="ev">{ctx}</div>;
  return (
    <div className="ev">
      {ctx.slice(0, i)}
      <mark>{ctx.slice(i, i + hit.length)}</mark>
      {ctx.slice(i + hit.length)}
    </div>
  );
}

const SAMPLES = {
  "Johnson Controls — the worst trap so far":
    "Job Title: ServiceNow Senior Administrator. Location - Pune / Bangalore. About The Role: We are looking for a ServiceNow Senior Administrator to manage the day-to-day health, stability, and configuration of our ServiceNow platform. This role requires strong hands-on experience with ITSM and ITAM. Qualifications: 3–6+ years of hands-on experience administering or developing in ServiceNow. Bachelor's degree in IT or related field. ServiceNow CSA certification required or in progress.",
  "Teradata — perfect band, night shift":
    "The Teradata Global Support Organization-Base (GSO BASE) Support team is a 24x7, high volume global support centre. The work environment requires 24x7 coverage which is achieved via follow the sun model, on-call rotations, and extended hours. The shift runs from 9:30 PM to 6:30 AM IST, with two rotational or flexible weekly offs. 0-2 years of Technical Support related experience. Good Database and Operating System knowledge.",
  "Praj — the one that states its hours":
    "Junior System Administrator at Praj Tower, Hinjewadi, Pune. Working Hours: 9:00 AM to 6:00 PM. Salary 40000-43000 per month. Work from office, 6 days a week. Experience: 1 year in system administration, Windows Server, Active Directory, basic networking and desktop support.",
};

export default function Screener() {
  const [jd, setJd] = useState("");
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);

  const run = () => {
    if (!jd.trim()) {
      setResult("empty");
      return;
    }
    setResult(screen(jd, url));
  };

  const reset = () => {
    setJd("");
    setUrl("");
    setResult(null);
  };

  const r = result && result !== "empty" ? result : null;

  return (
    <>
      <div className="card">
        <h2>Paste the job description</h2>
        <p className="hint">
          Copy the whole posting body, requirements section included, then paste it here. This reads
          the stated experience line, not the job title &mdash; which is the only thing that has
          actually caught the bad listings.
        </p>
        <div className="row">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Listing URL (optional — checks the source against the re-stamp list)"
            aria-label="Listing URL"
          />
        </div>
        <textarea
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          placeholder="Paste job description here…"
          aria-label="Job description"
        />
        <div className="row">
          <button className="btn" onClick={run}>
            Screen it
          </button>
          <button className="btn ghost" onClick={reset}>
            Clear
          </button>
          <span className="hint">
            {jd.trim() ? `${jd.trim().split(/\s+/).length} words pasted` : ""}
          </span>
        </div>
        <div className="row">
          <span className="hint">Try a real one:</span>
          {Object.entries(SAMPLES).map(([label, text]) => (
            <button
              key={label}
              className="btn ghost"
              style={{ fontSize: 12.5, padding: "6px 10px" }}
              onClick={() => {
                setJd(text);
                setResult(screen(text, ""));
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {result === "empty" && (
        <div className="card">
          <p className="hint">Paste a job description first.</p>
        </div>
      )}

      {r && (
        <>
          <div className={`verdict ${r.verdict}`}>
            <h3>
              {r.verdict === "pass"
                ? "Passes your rules"
                : r.verdict === "fail"
                ? "Fails — do not apply"
                : "Passes, with things to check"}
            </h3>
            {r.hard.length > 0 && (
              <ul>
                {r.hard.map((x, i) => (
                  <li key={`h${i}`}>{x}</li>
                ))}
              </ul>
            )}
            {r.soft.length > 0 && (
              <ul>
                {r.soft.map((x, i) => (
                  <li key={`s${i}`}>{x}</li>
                ))}
              </ul>
            )}
            {r.hard.length === 0 && r.soft.length === 0 && (
              <p className="hint" style={{ marginTop: 8 }}>
                Experience line in band, no shift language, source prints a real date. Worth an
                application.
              </p>
            )}
            <div className="tagrow">
              <span
                className={`tag ${
                  r.minYears === null ? "warn" : r.minYears > 2 ? "bad" : "ok"
                }`}
              >
                {r.minYears === null ? "band unknown" : `needs ${r.minYears}+ yrs`}
              </span>
              <span className={`tag ${r.night.length ? "bad" : "ok"}`}>
                {r.night.length ? "shift risk" : "no shift language"}
              </span>
              {r.day.map((d, i) => (
                <span className="tag ok" key={`d${i}`}>
                  {d.label}
                </span>
              ))}
              {r.trusted && <span className="tag ok">real timestamp source</span>}
              {r.restamp && <span className="tag bad">re-stamped date</span>}
              {r.hasServiceNow && <span className="tag ok">ServiceNow</span>}
              {r.hasItil && <span className="tag">ITIL mentioned</span>}
            </div>
          </div>

          {r.experience.length > 0 && (
            <div className="card">
              <h2>Every experience line in the body</h2>
              <p className="hint">
                Highest requirement first. This is the number that decides, not the title. On a range
                like &ldquo;3&ndash;6+ years&rdquo; it reports the upper bound, which is why the
                sentence is shown rather than just the figure.
              </p>
              {r.experience.map((e, i) => (
                <Evidence key={`e${i}`} ctx={e.ctx || e.hit} hit={e.hit} />
              ))}
            </div>
          )}

          {r.night.length > 0 && (
            <div className="card">
              <h2>Shift language in context</h2>
              <p className="hint">
                Read these before dismissing the role. &ldquo;Week-offs&rdquo; and
                &ldquo;shift-based&rdquo; can appear on a day-shift desk, but usually do not.
              </p>
              {r.night.map((n, i) => (
                <Evidence key={`n${i}`} ctx={n.ctx} hit={n.hit} />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
