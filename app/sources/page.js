import { SOURCE_GROUPS } from "../../lib/sources";

export const metadata = {
  title: "Search sources — Job Screen",
};

export default function SourcesPage() {
  return (
    <>
      <div className="card">
        <h2>Search sources</h2>
        <p className="hint">
          Each link already has its freshness filter applied. The green bar marks sources that print
          the employer&rsquo;s own posting timestamp, blue marks a reliable window with an unreliable
          label, amber marks sources that re-stamp with their crawl date.
        </p>
        <p className="hint">
          Indian employers post in two waves, roughly 09:00&ndash;12:00 and 18:00&ndash;21:00 IST.
          Checking at 11:00 catches a half-finished morning wave. Between waves the feed genuinely
          does not refill, so an empty result at 12:30 is the market, not the search.
        </p>
      </div>

      {SOURCE_GROUPS.map((g) => (
        <div className="sgroup" key={g.heading}>
          <h3>{g.heading}</h3>
          <p>{g.blurb}</p>
          <div className="links">
            {g.links.map(([label, href]) => (
              <a
                key={href}
                className={`t${g.tier}`}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
