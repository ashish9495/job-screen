import "./globals.css";
import Nav from "../components/Nav";

export const metadata = {
  title: "Job Screen — Pune and Hyderabad",
  description:
    "Early-career IT, data and fresher roles in Pune and Hyderabad, screened on the stated experience line and filtered for day shift only.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main className="wrap">{children}</main>
        <div className="wrap">
          <p className="foot">
            Applied marks are saved in this browser only and do not sync between devices.
            Job data refreshes twice a day from employer career boards.
          </p>
        </div>
      </body>
    </html>
  );
}
