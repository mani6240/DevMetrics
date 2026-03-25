import { Trophy, Code2, Calendar, BookOpen, Star, ExternalLink } from "lucide-react";
import Card from "../common/Card";

export default function AchievementsCard({ achievements = {} }) {
  const {
    topOpenSourceRepo,
    bestQualityRepo,
    mostConsistentMonth,
    topSkillEvidence
  } = achievements;

  const formatDate = (dateString) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
    } catch {
      return dateString;
    }
  };

  const formatMonth = (monthString) => {
    if (!monthString) return "";
    const [year, month] = monthString.split("-");
    const date = new Date(`${year}-${month}-01`);
    return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  };

  const achievements_list = [
    {
      icon: Star,
      title: "Top Open-Source Repo",
      data: topOpenSourceRepo,
      render: (data) => (
        <div className="space-y-2">
          <a
            href={data?.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-accent-400 hover:text-accent-300 flex items-center gap-2 w-fit"
          >
            {data?.name}
            <ExternalLink size={14} />
          </a>
          <p className="text-sm text-slate-400">{data?.description}</p>
          <div className="flex gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1">⭐ {data?.stars} stars</span>
            <span className="flex items-center gap-1">🔀 {data?.forks} forks</span>
            {data?.primaryLanguage && <span>📝 {data?.primaryLanguage}</span>}
          </div>
        </div>
      )
    },
    {
      icon: Code2,
      title: "Best Quality Repo",
      data: bestQualityRepo,
      render: (data) => (
        <div className="space-y-2">
          <a
            href={data?.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-accent-400 hover:text-accent-300 flex items-center gap-2 w-fit"
          >
            {data?.name}
            <ExternalLink size={14} />
          </a>
          <p className="text-sm text-slate-400">{data?.description}</p>
          <div className="flex gap-2 flex-wrap text-xs">
            <span className={`px-2 py-1 rounded ${data?.qualityDetails?.hasReadme ? "bg-green-500/20 text-green-300" : "bg-slate-700 text-slate-400"}`}>
              📖 README
            </span>
            <span className={`px-2 py-1 rounded ${data?.qualityDetails?.hasLicense ? "bg-green-500/20 text-green-300" : "bg-slate-700 text-slate-400"}`}>
              ⚖️ License
            </span>
            <span className={`px-2 py-1 rounded ${data?.qualityDetails?.hasPages ? "bg-green-500/20 text-green-300" : "bg-slate-700 text-slate-400"}`}>
              🌐 Pages
            </span>
          </div>
          <div className="text-sm text-slate-300 font-medium">Score: {Math.round(data?.qualityScore || 0)}%</div>
        </div>
      )
    },
    {
      icon: Calendar,
      title: "Most Consistent Month",
      data: mostConsistentMonth,
      render: (data) => (
        <div className="space-y-2">
          <p className="font-semibold text-accent-400">{formatMonth(data?.month)}</p>
          <div className="grid grid-cols-3 gap-2 text-sm">
            <div className="bg-slate-700/50 p-2 rounded">
              <div className="text-slate-400 text-xs">Commits</div>
              <div className="text-lg font-semibold text-white">{data?.commits}</div>
            </div>
            <div className="bg-slate-700/50 p-2 rounded">
              <div className="text-slate-400 text-xs">Pull Requests</div>
              <div className="text-lg font-semibold text-white">{data?.pullRequests}</div>
            </div>
            <div className="bg-slate-700/50 p-2 rounded">
              <div className="text-slate-400 text-xs">Issues</div>
              <div className="text-lg font-semibold text-white">{data?.issues}</div>
            </div>
          </div>
          <p className="text-xs text-slate-400">{data?.activityDays} active days</p>
        </div>
      )
    },
    {
      icon: BookOpen,
      title: "Top Skill Evidence",
      data: topSkillEvidence,
      render: (data) => (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-accent-400">{data?.skillName}</p>
            <span className="text-xs bg-accent-500/20 text-accent-300 px-2 py-1 rounded">
              {Math.round((data?.confidence || 0) * 100)}%
            </span>
          </div>
          <p className="text-sm text-slate-400">{data?.category}</p>
          <p className="text-xs text-slate-500">
            {data?.sourceDetail}
            {data?.sourceDetail && data?.detectedAt && " • "}
            {data?.detectedAt && formatDate(data?.detectedAt)}
          </p>
        </div>
      )
    }
  ];

  const visibleAchievements = achievements_list.filter((a) => a.data != null);

  if (visibleAchievements.length === 0) {
    return (
      <Card className="bg-slate-700/50 border-dashed border-2 border-slate-600">
        <p className="text-slate-400 text-center py-8">
          💪 Keep building! Your achievements will show up here as your profile develops.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Trophy size={20} className="text-accent-400" />
        <h2 className="text-xl font-bold text-white">Achievements</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleAchievements.map((achievement, idx) => {
          const Icon = achievement.icon;
          return (
            <Card key={idx} className="bg-gradient-to-br from-slate-700/50 to-slate-800/30">
              <div className="flex items-start gap-3 mb-3">
                <Icon size={20} className="text-accent-400 flex-shrink-0 mt-1" />
                <h3 className="font-semibold text-white">{achievement.title}</h3>
              </div>
              <div className="ml-7">
                {achievement.render(achievement.data)}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
