import RepoQualityTable from "../components/dashboard/RepoQualityTable";
import { repoQualityRows } from "../utils/mockData";

export default function QualityAnalysisPage() {
  return <RepoQualityTable rows={repoQualityRows} />;
}
