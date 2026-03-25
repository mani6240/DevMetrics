import { MetricSnapshot } from "../../models/MetricSnapshot.js";
import { SkillEvidence } from "../../models/SkillEvidence.js";
import { User } from "../../models/User.js";
import { calculateDeveloperScore } from "../analytics/developerScore.service.js";
import { calculateSkillGrowthScore } from "../analytics/skillGrowth.service.js";
import { buildUserSkillEvidence } from "./skillDetection.service.js";

const NINETY_DAYS_IN_MS = 90 * 24 * 60 * 60 * 1000;

const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, value));

const calculateAverage = (values = []) => {
  if (!values.length) {
    return 0;
  }

  return values.reduce((total, value) => total + value, 0) / values.length;
};

const buildLanguageUsageSnapshot = (repositories = []) => {
  const totals = {};

  repositories.forEach((repo) => {
    (repo.languages || []).forEach((language) => {
      totals[language.name] = (totals[language.name] || 0) + Number(language.percentage || 0);
    });
  });

  const repoCount = repositories.length || 1;

  return Object.entries(totals)
    .map(([name, percentage]) => ({
      name,
      percentage: Number((percentage / repoCount).toFixed(2))
    }))
    .sort((left, right) => right.percentage - left.percentage)
    .slice(0, 8);
};

const aggregateActivityByDay = (repositories = []) => {
  const totals = new Map();

  repositories.forEach((repo) => {
    (repo.activityDays || []).forEach((day) => {
      if (!day?.date) {
        return;
      }

      totals.set(day.date, (totals.get(day.date) || 0) + Number(day.count || 0));
    });
  });

  return totals;
};

const calculateStreakDays = (repositories = []) => {
  const totals = aggregateActivityByDay(repositories);
  let streakDays = 0;
  let cursor = new Date();

  while (true) {
    const date = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), cursor.getUTCDate()))
      .toISOString()
      .slice(0, 10);

    if (!totals.get(date)) {
      break;
    }

    streakDays += 1;
    cursor = new Date(cursor.getTime() - 24 * 60 * 60 * 1000);
  }

  return streakDays;
};

const calculateConsistencyScore = (repositories = []) => {
  if (!repositories.length) {
    return 0;
  }

  const recentRepositories = repositories.filter(
    (repo) => repo.lastCommitAt && Date.now() - new Date(repo.lastCommitAt).getTime() <= NINETY_DAYS_IN_MS
  ).length;

  const activeRatio = recentRepositories / repositories.length;
  return clamp(Math.round(activeRatio * 75 + Math.min(repositories.length * 4, 25)));
};

const calculateCollaborationScore = (repositories = []) =>
  clamp(
    Math.round(
      calculateAverage(
        repositories.map((repo) => Math.min((repo.contributorCount || 0) * 18 + ((repo.hasIssues && 12) || 0), 100))
      )
    )
  );

const calculateLanguageDiversityScore = (repositories = []) => {
  const languages = new Set();
  repositories.forEach((repo) => {
    (repo.languages || []).forEach((language) => languages.add(language.name));
  });

  return clamp(languages.size * 12);
};

const calculateRecruiterReadiness = ({ overallSkillScore, repoQualityAverage, repositories = [] }) => {
  if (!repositories.length) {
    return 0;
  }

  const documentationCoverage =
    (repositories.filter((repo) => repo.hasReadme).length / repositories.length) * 100;
  const homepageCoverage =
    (repositories.filter((repo) => Boolean(repo.homepageUrl || repo.demoUrl)).length / repositories.length) * 100;

  return clamp(
    Math.round(overallSkillScore * 0.45 + repoQualityAverage * 0.35 + documentationCoverage * 0.1 + homepageCoverage * 0.1)
  );
};

const calculateProfileStrength = ({ overallSkillScore, repoQualityAverage, consistencyScore, skillCount }) =>
  clamp(Math.round(overallSkillScore * 0.4 + repoQualityAverage * 0.25 + consistencyScore * 0.15 + Math.min(skillCount * 3, 20)));

export const recomputeUserGithubAnalytics = async ({
  userId,
  repositories = [],
  previousSnapshot = null,
  recordSnapshot = false
}) => {
  const analyzedRepositories = repositories.filter((repo) => repo.includeInAnalysis !== false);
  const snapshotToCompare =
    previousSnapshot !== null ? previousSnapshot : await MetricSnapshot.findOne({ userId }).sort({ date: -1 });
  const currentUser = await User.findById(userId).select("stats");

  const totalCommits = analyzedRepositories.reduce((total, repo) => total + Number(repo.commitCount || 0), 0);
  const totalIssues = analyzedRepositories.reduce((total, repo) => total + Number(repo.openIssues || 0), 0);
  const totalStars = analyzedRepositories.reduce((total, repo) => total + Number(repo.stars || 0), 0);
  const totalForks = analyzedRepositories.reduce((total, repo) => total + Number(repo.forks || 0), 0);
  const repoQualityAverage = analyzedRepositories.length
    ? calculateAverage(analyzedRepositories.map((repo) => Number(repo.qualityScore || 0)))
    : 0;

  const { skillRecords, summary } = buildUserSkillEvidence({
    repositories: analyzedRepositories
  });

  const consistencyScore = calculateConsistencyScore(analyzedRepositories);
  const collaborationScore = calculateCollaborationScore(analyzedRepositories);
  const languageDiversityScore = calculateLanguageDiversityScore(analyzedRepositories);
  const streakDays = calculateStreakDays(analyzedRepositories);
  const recruiterReadiness = calculateRecruiterReadiness({
    overallSkillScore: summary.overallSkillScore,
    repoQualityAverage,
    repositories: analyzedRepositories
  });
  const profileStrength = calculateProfileStrength({
    overallSkillScore: summary.overallSkillScore,
    repoQualityAverage,
    consistencyScore,
    skillCount: skillRecords.length
  });
  const communityImpactScore = clamp(
    Math.round((totalStars * 2 + totalForks) / Math.max(analyzedRepositories.length || 1, 1))
  );
  const skillGrowthScore = calculateSkillGrowthScore(summary.overallSkillScore, snapshotToCompare?.skillScore || 0);
  const developerScore = calculateDeveloperScore({
    totalCommits,
    consistencyScore,
    repoQualityAverage,
    collaborationScore,
    languageDiversityScore,
    communityImpactScore,
    skillGrowthScore
  });
  const momentum = developerScore - (snapshotToCompare?.developerScore || 0);

  await SkillEvidence.deleteMany({ userId });

  if (skillRecords.length) {
    await SkillEvidence.insertMany(
      skillRecords.map((skill) => ({
        userId,
        ...skill
      }))
    );
  }

  await User.findByIdAndUpdate(userId, {
    stats: {
      totalCommits,
      totalPullRequests: 0,
      totalIssues,
      totalStars,
      totalForks,
      developerScore,
      leaderboardRank: currentUser?.stats?.leaderboardRank || 0,
      streakDays,
      consistencyScore,
      skillGrowthScore,
      momentum
    },
    skillProfile: {
      overallSkillScore: summary.overallSkillScore,
      recruiterReadiness,
      profileStrength,
      primaryRole: summary.primaryRole,
      skillStatus: summary.skillStatus,
      topSkills: summary.topSkills,
      lastAnalyzedAt: new Date()
    }
  });

  if (recordSnapshot) {
    await MetricSnapshot.create({
      userId,
      date: new Date(),
      commits: totalCommits,
      repositories: analyzedRepositories.length,
      totalStars,
      consistencyScore,
      skillScore: summary.overallSkillScore,
      developerScore,
      topSkills: summary.topSkills.map((skill) => ({
        name: skill.name,
        level: skill.level
      })),
      languageUsage: buildLanguageUsageSnapshot(analyzedRepositories)
    });
  }

  return {
    analyzedRepositoriesCount: analyzedRepositories.length,
    developerScore,
    topSkills: summary.topSkills,
    overallSkillScore: summary.overallSkillScore,
    recruiterReadiness,
    profileStrength
  };
};
