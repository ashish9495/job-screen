import { TRAPS } from "../../lib/jobs";
import { GRADE_LADDER, DATE_HIERARCHY } from "../../lib/sources";

export const metadata = {
  title: "Rules & traps — Job Screen",
};

export default function RulesPage() {
  return (
    <>
      <div className="rb">
        <h2>The one rule that matters</h2>
        <p className="hint" style={{ fontSize: 14 }}>
          A job title tells you nothing about the experience band. Neither does an &ldquo;entry
          level&rdquo; tag, a &ldquo;first 25 applicants&rdquo; badge, or a seniority label.{" "}
          <strong style={{ color: "var(--ink)" }}>
            Only the body&rsquo;s stated requirement line counts.
          </strong>{" "}
          Verify before applying, not after.
        </p>
        <p className="hint">
          Nine roles were retracted in a single batch after being recommended on title and applicant
          count alone. Screen every listing before spending an application on it.
        </p>
      </div>

      <div className="rb">
        <h2>The filter this site applies</h2>
        <table>
          <tbody>
            <tr>
              <th>Band</th>
              <td>0&ndash;2 years. Anything whose body asks for more is dropped automatically.</td>
            </tr>
            <tr>
              <th>Cities</th>
              <td>Pune primary, Hyderabad secondary, India-remote as a fallback.</td>
            </tr>
            <tr>
              <th>Hard no</th>
              <td>
                Night, rotational and 24&times;7 shifts. Detected from the body text, including
                phrasings like follow-the-sun, graveyard, US shift, Pacific Time, rotating week-offs
                and shift rosters, plus evening and small-hours start times.
              </td>
            </tr>
            <tr>
              <th>Domains</th>
              <td>
                IT support, data and AI, dev and technical fresher programmes, and other fresher
                roles across any domain.
              </td>
            </tr>
            <tr>
              <th>Also flagged</th>
              <td>
                macOS beyond basics, a foreign-language requirement, a body that opens with a
                seniority word the title does not carry, and sources that re-stamp dates.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="rb">
        <h2>Title versus body &mdash; traps caught so far</h2>
        <table>
          <thead>
            <tr>
              <th>Listed as</th>
              <th>What the body actually says</th>
            </tr>
          </thead>
          <tbody>
            {TRAPS.map((t) => (
              <tr key={t.listed + t.company}>
                <td>
                  <strong>{t.listed}</strong>
                  <br />
                  <span className="hint">{t.company}</span>
                </td>
                <td>{t.body}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rb">
        <h2>Grade ladder</h2>
        <table>
          <tbody>
            <tr>
              <th>In band</th>
              <td>{GRADE_LADDER.inBand.join(" · ")}</td>
            </tr>
            <tr>
              <th>Above band</th>
              <td>{GRADE_LADDER.aboveBand.join(" · ")}</td>
            </tr>
            <tr>
              <th>Traps</th>
              <td>
                <ul>
                  {GRADE_LADDER.traps.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="rb">
        <h2>Which dates to believe</h2>
        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Source</th>
              <th>Why</th>
            </tr>
          </thead>
          <tbody>
            {DATE_HIERARCHY.map((d) => (
              <tr key={d.what}>
                <td>
                  <strong>{d.rank}</strong>
                </td>
                <td>{d.what}</td>
                <td>{d.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rb">
        <h2>The captive-IT seam</h2>
        <p className="hint" style={{ fontSize: 14 }}>
          In-house IT at a non-IT company &mdash; manufacturing, pharma, energy, automotive,
          universities, hospitals, airlines, logistics, a bank&rsquo;s internal IT &mdash; runs{" "}
          <strong style={{ color: "var(--ink)" }}>general or day shift</strong>, because it supports
          colleagues in one time zone. An outsourced service desk runs 24&times;7 because
          follow-the-sun coverage is the product being sold.
        </p>
        <p className="hint">
          This is why Praj, Cummins, Accelya, METRO and Magnum appear on the shortlist and the large
          service-desk vendors mostly do not. The trade-off is real: Pune splits into captive IT at
          roughly &#8377;3&ndash;5 LPA on day shift, against outsourced service desk at
          &#8377;4&ndash;7 LPA on nights.
        </p>
      </div>

      <div className="rb">
        <h2>How this site stays current</h2>
        <p className="hint" style={{ fontSize: 14 }}>
          A GitHub Action runs twice a day at 09:30 and 19:30 IST. It polls employer applicant-tracking
          boards directly &mdash; Greenhouse, Lever, SmartRecruiters, Ashby, Recruitee and Workday
          &mdash; which need no API key, never block requests, and return the employer&rsquo;s own
          posting date. Results are screened by the same engine as the paste-in tool, written to{" "}
          <code>data/jobs.json</code>, committed, and the site redeploys.
        </p>
        <p className="hint">
          It cannot reach Naukri, Indeed or LinkedIn, which block automated requests. Those stay
          manual, through the Search sources tab, with anything promising pasted into the screener.
        </p>
      </div>
    </>
  );
}
