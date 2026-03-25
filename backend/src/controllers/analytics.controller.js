import { MetricSnapshot } from "../models/MetricSnapshot.js";
import { Repository } from "../models/Repository.js";
import { User } from "../models/User.js";
import { buildWeeklyProgressReport } from "../services/analytics/developerGuidance.service.js";
import { buildProfileSummary } from "../services/analytics/profileSummary.service.js";
import { computeAchievements, getAchievementsSummary } from "../services/analytics/achievements.service.js";
import { ok } from "../utils/response.js";

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const HEATMAP_WINDOW_DAYS = 120;

const buildContributionHeatmapData = (repositories = []) => {
  const cutoff = Date.now() - (HEATMAP_WINDOW_DAYS - 1) * DAY_IN_MS;
  const totals = new Map();

  repositories.forEach((repo) => {
    if (Array.isArray(repo.activityDays) && repo.activityDays.length) {
      repo.activityDays.forEach((day) => {
        if (!day?.date) {
          return;
        }

        totals.set(day.date, (totals.get(day.date) || 0) + Number(day.count || 0));
      });
      return;
    }

    if (repo.lastCommitAt && new Date(repo.lastCommitAt).getTime() >= cutoff) {
      const date = new Date(repo.lastCommitAt).toISOString().slice(0, 10);
      totals.set(date, (totals.get(date) || 0) + 1);
    }
  });

  return Array.from({ length: HEATMAP_WINDOW_DAYS }).map((_, index) => {
    const date = new Date(cutoff + index * DAY_IN_MS).toISOString().slice(0, 10);
    return {
      date,
      count: totals.get(date) || 0
    };
  });
};

export const getDashboardAnalytics = async (req, res, next) => {
  try {
    const [user, includedRepositories, snapshots, syncedRepositoriesCount, includedRepositoriesCount] = await Promise.all([
      User.findById(req.user.id).select("-githubAccessToken"),
      Repository.find({ userId: req.user.id, includeInAnalysis: { $ne: false } })
        .select("name qualityScore activityDays lastCommitAt hasReadme demoUrl homepageUrl includeInAnalysis")
        .lean(),
      MetricSnapshot.find({ userId: req.user.id }).sort({ date: 1 }).limit(12),
      Repository.countDocuments({ userId: req.user.id }),
      Repository.countDocuments({ userId: req.user.id, includeInAnalysis: { $ne: false } })
    ]);
    const topRepositories = [...includedRepositories]
      .sort((left, right) => (right.qualityScore || 0) - (left.qualityScore || 0))
      .slice(0, 5);

    ok(res, {
      user,
      topRepositories,
      snapshots,
      weeklyReport: buildWeeklyProgressReport({
        user,
        repositories: includedRepositories,
        snapshots
      }),
      widgets: {
        totalCommits: user?.stats?.totalCommits || 0,
        repositoriesCount: includedRepositoriesCount,
        syncedRepositoriesCount,
        developerScore: user?.stats?.developerScore || 0,
        leaderboardRank: user?.stats?.leaderboardRank || 0,
        streakDays: user?.stats?.streakDays || 0
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getSkillGrowth = async (req, res, next) => {
  try {
    const data = await MetricSnapshot.find({ userId: req.user.id })
      .select("date skillScore developerScore consistencyScore")
      .sort({ date: 1 });

    ok(res, data);
  } catch (error) {
    next(error);
  }
};

export const getRepoQuality = async (req, res, next) => {
  try {
    const repos = await Repository.find({ userId: req.user.id, includeInAnalysis: { $ne: false } })
      .select("name qualityScore activityScore stars forks primaryLanguage")
      .sort({ qualityScore: -1 });

    ok(res, repos);
  } catch (error) {
    next(error);
  }
};

export const getRepoQualityById = async (req, res, next) => {
  try {
    const repo = await Repository.findOne({ _id: req.params.repoId, userId: req.user.id });
    ok(res, repo);
  } catch (error) {
    next(error);
  }
};

export const getLanguageUsage = async (req, res, next) => {
  try {
    const repos = await Repository.find({ userId: req.user.id, includeInAnalysis: { $ne: false } }).select("languages");
    const totals = {};

    repos.forEach((repo) => {
      repo.languages.forEach((language) => {
        totals[language.name] = (totals[language.name] || 0) + language.percentage;
      });
    });

    const data = Object.entries(totals).map(([name, value]) => ({
      name,
      percentage: Number((value / repos.length || 0).toFixed(2))
    }));

    ok(res, data);
  } catch (error) {
    next(error);
  }
};

export const getContributionHeatmap = async (req, res, next) => {
  try {
    const repositories = await Repository.find({ userId: req.user.id, includeInAnalysis: { $ne: false } }).select("activityDays lastCommitAt");
    ok(res, buildContributionHeatmapData(repositories));
  } catch (error) {
    next(error);
  }
};

export const getProfileSummary = async (req, res, next) => {
  try {
    const summary = await buildProfileSummary({ userId: req.user.id });
    ok(res, summary);
  } catch (error) {
    next(error);
  }
};

export const getAchievements = async (req, res, next) => {
  try {
    const achievements = await computeAchievements(req.user.id);
    ok(res, achievements);
  } catch (error) {
    next(error);
  }
};
