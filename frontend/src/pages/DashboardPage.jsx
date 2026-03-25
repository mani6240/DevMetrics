import AuthFlashBanner from "../components/auth/AuthFlashBanner";
import CommitFrequencyChart from "../components/dashboard/CommitFrequencyChart";
import ContributionHeatmap from "../components/dashboard/ContributionHeatmap";
import LanguageUsageChart from "../components/dashboard/LanguageUsageChart";
import RankCard from "../components/dashboard/RankCard";
import RepoQualityTable from "../components/dashboard/RepoQualityTable";
import SkillGrowthChart from "../components/dashboard/SkillGrowthChart";
import StatCard from "../components/dashboard/StatCard";
import WeeklyProgressCard from "../components/dashboard/WeeklyProgressCard";
import AchievementsCard from "../components/dashboard/AchievementsCard";
import {
  useContributionHeatmap,
  useDashboard,
  useLanguageUsage,
  useRepoQuality,
  useSkillGrowth,
  useAchievements
} from "../hooks/useDashboard";
import { useLeaderboard, useMyRank } from "../hooks/useLeaderboard";

const formatDelta = (value, { suffix = "", zeroLabel = "No change" } = {}) => {
  const numericValue = Number(value || 0);

  if (!numericValue) {
    return zeroLabel;
  }

  return `${numericValue > 0 ? "+" : ""}${numericValue}${suffix}`;
};

const formatMonthLabel = (value) =>
  new Date(value).toLocaleString("en-US", {
    month: "short"
  });

const buildCommitTrend = (heatmapData = []) => {
  const monthlyTotals = new Map();

  heatmapData.forEach((entry) => {
    if (!entry?.date) {
      return;
    }

    const date = new Date(entry.date);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const existing = monthlyTotals.get(key) || {
      name: formatMonthLabel(entry.date),
      commits: 0,
      sortKey: new Date(date.getFullYear(), date.getMonth(), 1).getTime()
    };

    existing.commits += Number(entry.count || 0);
    monthlyTotals.set(key, existing);
  });

  return [...monthlyTotals.values()]
    .sort((left, right) => left.sortKey - right.sortKey)
    .slice(-6)
    .map(({ name, commits }) => ({
      name,
      commits
    }));
};

const buildSkillGrowthTimeline = (snapshots = []) => {
  const latestByMonth = new Map();

  snapshots.forEach((snapshot) => {
    const date = new Date(snapshot.date);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    latestByMonth.set(key, snapshot);
  });

  return [...latestByMonth.values()]
    .slice(-12)
    .map((snapshot) => ({
      month: formatMonthLabel(snapshot.date),
      skill: snapshot.skillScore || 0,
      consistency: snapshot.consistencyScore || 0
    }));
};

export default function DashboardPage() {
  const { data: dashboard, isLoading: isDashboardLoading, isError: isDashboardError } = useDashboard();
  const { data: heatmapData = [], isLoading: isHeatmapLoading, isError: isHeatmapError } = useContributionHeatmap();
  const { data: languageUsageRaw = [], isLoading: isLanguageLoading, isError: isLanguageError } = useLanguageUsage();
  const { data: repoQualityRaw = [], isLoading: isRepoQualityLoading, isError: isRepoQualityError } = useRepoQuality();
  const { data: skillGrowthRaw = [], isLoading: isSkillGrowthLoading, isError: isSkillGrowthError } = useSkillGrowth();
  const { data: achievements = {}, isLoading: isAchievementsLoading, isError: isAchievementsError } = useAchievements();
  const { data: myRank, isLoading: isRankLoading } = useMyRank();
  const { data: leaderboardRows = [] } = useLeaderboard();

  const widgets = dashboard?.widgets || {};
  const snapshots = dashboard?.snapshots || [];
  const weeklyReport = dashboard?.weeklyReport || null;
  const latestSnapshot = snapshots.at(-1);
  const previousSnapshot = snapshots.at(-2);

  const statCards = [
    {
      label: "Total Commits",
      value: widgets.totalCommits ?? 0,
      change: formatDelta((latestSnapshot?.commits || 0) - (previousSnapshot?.commits || 0))
    },
    {
      label: "Repositories",
      value: widgets.repositoriesCount ?? 0,
      change: formatDelta((latestSnapshot?.repositories || 0) - (previousSnapshot?.repositories || 0))
    },
    {
      label: "Developer Score",
      value: widgets.developerScore ?? 0,
      change: formatDelta((latestSnapshot?.developerScore || 0) - (previousSnapshot?.developerScore || 0), {
        suffix: " pts"
      })
    },
    {
      label: "Coding Streak",
      value: `${widgets.streakDays ?? 0} days`,
      change: (widgets.streakDays || 0) > 0 ? "Live" : "Building"
    }
  ];

  const commitTrend = buildCommitTrend(heatmapData);
  const languageUsage = languageUsageRaw.map((language) => ({
    name: language.name,
    value: language.percentage
  }));
  const skillGrowth = buildSkillGrowthTimeline(skillGrowthRaw);

  // Deduplicate repo quality data by githubRepoId or _id
  const deduplicatedRepoQuality = repoQualityRaw.reduce((unique, repo) => {
    const repoIdentifier = repo.githubRepoId || repo._id;
    if (!unique.some(r => (r.githubRepoId || r._id) === repoIdentifier)) {
      unique.push(repo);
    }
    return unique;
  }, []);

  const repoQualityRows = deduplicatedRepoQuality.map((repo) => ({
    name: repo.name,
    language: repo.primaryLanguage || "Unknown",
    stars: repo.stars || 0,
    forks: repo.forks || 0,
    quality: repo.qualityScore ?? 0
  }));

  const isLoading =
    isDashboardLoading ||
    isHeatmapLoading ||
    isLanguageLoading ||
    isRepoQualityLoading ||
    isSkillGrowthLoading ||
    isAchievementsLoading ||
    isRankLoading;
  const hasError =
    isDashboardError ||
    isHeatmapError ||
    isLanguageError ||
    isRepoQualityError ||
    isSkillGrowthError ||
    isAchievementsError;
  const hasSyncedData =
    (widgets.repositoriesCount || 0) > 0 ||
    heatmapData.some((entry) => entry.count > 0) ||
    repoQualityRows.length > 0 ||
    skillGrowth.length > 0;
  const hasExcludedAllRepositories = (widgets.syncedRepositoriesCount || 0) > 0 && !hasSyncedData;

  return (
    <div className="space-y-6">
      <AuthFlashBanner />
      {isLoading ? <p className="text-sm text-slate-400">Loading dashboard analytics...</p> : null}
      {hasError ? <p className="text-sm text-rose-300">Some live analytics could not be loaded.</p> : null}
      {!isLoading && hasExcludedAllRepositories ? (
        <p className="text-sm text-slate-400">
          Your synced repositories are currently excluded from scoring. Go to Repositories and include at least one project in scoring to repopulate analytics.
        </p>
      ) : null}
      {!isLoading && !hasSyncedData && !hasExcludedAllRepositories ? (
        <p className="text-sm text-slate-400">
          Connect GitHub and run a sync to populate your live dashboard analytics.
        </p>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </section>

      <section>
        <WeeklyProgressCard report={weeklyReport} />
      </section>

      <section>
        <ContributionHeatmap data={heatmapData} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <CommitFrequencyChart data={commitTrend} />
        <LanguageUsageChart data={languageUsage} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <SkillGrowthChart data={skillGrowth} />
        <RankCard rank={myRank?.rank || 0} totalDevelopers={leaderboardRows.length} score={myRank?.score || 0} />
      </section>

      <section>
        <AchievementsCard achievements={achievements} />
      </section>

      <section>
        <RepoQualityTable rows={repoQualityRows} />
      </section>
    </div>
  );
}
