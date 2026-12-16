"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Shortlist" },
  { href: "/screen", label: "Screen a listing" },
  { href: "/sources", label: "Search sources" },
  { href: "/rules", label: "Rules & traps" },
];

export default function Nav() {
  const path = usePathname();
  const norm = (p) => (p !== "/" && p.endsWith("/") ? p.slice(0, -1) : p);
  const here = norm(path || "/");

  return (
    <header className="top">
      <div className="wrap">
        <div className="brand">
          <h1>Job Screen</h1>
          <span className="sub">
            Pune &amp; Hyderabad &middot; 0&ndash;2 yrs &middot; day shift only &middot; no night, no rotational
          </span>
        </div>
        <nav className="tabs">
          {TABS.map((t) => (
            <Link key={t.href} href={t.href} className={here === norm(t.href) ? "on" : ""}>
              {t.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
