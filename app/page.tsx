import CopaDashboard from "./CopaDashboard";
import { officialSnapshot } from "@/lib/official-snapshot";

export default function Home() {
  return <CopaDashboard fallback={officialSnapshot} />;
}
