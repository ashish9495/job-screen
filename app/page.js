import JobBoard from "../components/JobBoard";
import { JOBS } from "../lib/jobs";
import feed from "../data/jobs.json";

export default function Home() {
  return <JobBoard curated={JOBS} feed={feed} />;
}
