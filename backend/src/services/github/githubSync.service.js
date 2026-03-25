import { Repository } from "../../models/Repository.js";
import { User } from "../../models/User.js";
import { SyncLog } from "../../models/SyncLog.js";
import { calculateRepoQualityScore } from "../analytics/repoQuality.service.js";
import {
  fetchRepoCommitActivity,
  fetchGithubProfile,
  fetchRepoContributors,
  fetchRepoContents,
  fetchRepoFileContent,
  fetchRepoLanguages,
  fetchUserRepos
} from "./githubApi.service.js";
import { recomputeUserGithubAnalytics } from "./githubAnalytics.service.js";
import { mapLanguages, mapRepository } from "./githubMapper.service.js";
import {
  detectRepositorySkills,
  getManifestPathsFromContents,
  getMonorepoDirectories
} from "./skillDetection.service.js";

const NINETY_DAYS_IN_MS = 90 * 24 * 60 * 60 * 1000;
const DAY_IN_MS = 24 * 60 * 60 * 1000;
const RECENT_ACTIVITY_WINDOW_DAYS = 180;
const DEMO_HOST_HINTS = [
  "vercel.app",
  "netlify.app",
  "onrender.com",
  "github.io",
  "pages.dev",
  "web.app",
  "firebaseapp.com",
  "railway.app",
  "fly.dev",
  "surge.sh",
  "herokuapp.com"
];

const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, value));

const safeFetch = async (fetcher, fallback) => {
  try {
    return await fetcher();
  } catch {
    return fallback;
  }
};

const toArray = (value) => (Array.isArray(value) ? value : []);

const normalizeHttpUrl = (value = "") => {
  if (!value) {
    return "";
  }

  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : "";
  } catch {
    return "";
  }
};

const trimMatchedUrl = (value = "") => value.replace(/[),.;]+$/, "");

const isLikelyDemoUrl = (value = "") => {
  const normalizedUrl = normalizeHttpUrl(value);
  if (!normalizedUrl) {
    return false;
  }

  try {
    const url = new URL(normalizedUrl);
    const hostname = url.hostname.toLowerCase();

    if (hostname.includes("github.com")) {
      return false;
    }

    return (
      DEMO_HOST_HINTS.some((hint) => hostname.includes(hint)) ||
      /demo|preview|live|app/i.test(normalizedUrl)
    );
  } catch {
    return false;
  }
};

const extractDemoUrlFromReadme = (content = "") => {
  const urls = [...new Set((content.match(/https?:\/\/[^\s<>"']+/gi) || []).map(trimMatchedUrl))];
  return urls.find((url) => isLikelyDemoUrl(url)) || "";
};

const findReadmePath = (rootContents = [], nestedDirectoryContents = {}) => {
  const rootReadme = rootContents.find((item) => item.type === "file" && /^readme(\.|$)/i.test(item.name));
  if (rootReadme) {
    return rootReadme.path;
  }

  return Object.values(nestedDirectoryContents)
    .flat()
    .find((item) => item.type === "file" && /^readme(\.|$)/i.test(item.name))?.path;
};

const loadRepositoryInspectionData = async (accessToken, owner, repoName) => {
  const rootContents = toArray(await safeFetch(() => fetchRepoContents(accessToken, owner, repoName), []));
  const nestedDirectoryContents = {};

  const monorepoDirectories = getMonorepoDirectories(rootContents);
  await Promise.all(
    monorepoDirectories.map(async (directory) => {
      nestedDirectoryContents[directory] = toArray(
        await safeFetch(() => fetchRepoContents(accessToken, owner, repoName, directory), [])
      );
    })
  );

  const manifestPaths = getManifestPathsFromContents(rootContents, nestedDirectoryContents);
  const manifestContentsEntries = await Promise.all(
    manifestPaths.map(async (path) => [
      path,
      await safeFetch(() => fetchRepoFileContent(accessToken, owner, repoName, path), "")
    ])
  );

  const manifestContents = Object.fromEntries(manifestContentsEntries.filter(([, content]) => content));
  const inspectedFiles = [...new Set([...rootContents.map((item) => item.path), ...Object.keys(manifestContents)])].sort();
  const readmePath = findReadmePath(rootContents, nestedDirectoryContents);
  const readmeContent = readmePath
    ? await safeFetch(() => fetchRepoFileContent(accessToken, owner, repoName, readmePath), "")
    : "";

  return {
    rootContents,
    manifestContents,
    inspectedFiles,
    readmeContent
  };
};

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

const buildRepositoryActivity = (commitActivity = []) => {
  const cutoff = Date.now() - (RECENT_ACTIVITY_WINDOW_DAYS - 1) * DAY_IN_MS;
  const activityMap = new Map();
  let commitCount = 0;

  commitActivity.forEach((week) => {
    const weekStartMs = Number(week?.week || 0) * 1000;
    const dailyCounts = Array.isArray(week?.days) ? week.days : [];

    dailyCounts.forEach((rawCount, dayOffset) => {
      const count = Number(rawCount || 0);
      if (count <= 0) {
        return;
      }

      const dayMs = weekStartMs + dayOffset * DAY_IN_MS;
      commitCount += count;

      if (dayMs < cutoff) {
        return;
      }

      const date = new Date(dayMs).toISOString().slice(0, 10);
      activityMap.set(date, (activityMap.get(date) || 0) + count);
    });
  });

  return {
    commitCount,
    activityDays: [...activityMap.entries()]
      .map(([date, count]) => ({ date, count }))
      .sort((left, right) => left.date.localeCompare(right.date))
  };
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
    cursor = new Date(cursor.getTime() - DAY_IN_MS);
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
    (repositories.filter((repo) => Boolean(repo.homepageUrl)).length / repositories.length) * 100;

  return clamp(Math.round(overallSkillScore * 0.45 + repoQualityAverage * 0.35 + documentationCoverage * 0.1 + homepageCoverage * 0.1));
};

const calculateProfileStrength = ({ overallSkillScore, repoQualityAverage, consistencyScore, skillCount }) =>
  clamp(Math.round(overallSkillScore * 0.4 + repoQualityAverage * 0.25 + consistencyScore * 0.15 + Math.min(skillCount * 3, 20)));

export const syncGithubData = async (userId, accessToken) => {
  const syncLog = await SyncLog.create({
    userId,
    status: "pending",
    startedAt: new Date()
  });

  try {
    const githubProfile = await fetchGithubProfile(accessToken);
    const repos = await fetchUserRepos(accessToken);
    const existingRepositories = await Repository.find({ userId })
      .select("githubRepoId fullName isPinned showOnProfile includeInAnalysis pinnedAt curationUpdatedAt analysisUpdatedAt")
      .lean();
    const persistedRepositories = [];
    const existingRepositoryMap = new Map(
      existingRepositories.map((repo) => [String(repo.githubRepoId || repo.fullName || ""), repo])
    );

    await Repository.deleteMany({ userId });

    for (const repo of repos) {
      const [languagesRaw, contributorsRaw, commitActivityRaw, inspectionData] = await Promise.all([
        safeFetch(() => fetchRepoLanguages(accessToken, githubProfile.login, repo.name), {}),
        safeFetch(() => fetchRepoContributors(accessToken, githubProfile.login, repo.name), []),
        safeFetch(() => fetchRepoCommitActivity(accessToken, githubProfile.login, repo.name), []),
        loadRepositoryInspectionData(accessToken, githubProfile.login, repo.name)
      ]);

      const mappedRepo = mapRepository(repo, mapLanguages(languagesRaw), contributorsRaw);
      const activity = buildRepositoryActivity(commitActivityRaw);
      const inspectionResult = detectRepositorySkills({
        repo: mappedRepo,
        rootContents: inspectionData.rootContents,
        manifestContents: inspectionData.manifestContents,
        inspectedFiles: inspectionData.inspectedFiles
      });
      const previousRepository = existingRepositoryMap.get(String(mappedRepo.githubRepoId || mappedRepo.fullName || ""));

      mappedRepo.userId = userId;
      mappedRepo.hasReadme = inspectionResult.hasReadme;
      mappedRepo.inspectedFiles = inspectionResult.inspectedFiles;
      mappedRepo.detectedSkills = inspectionResult.detectedSkills;
      mappedRepo.demoUrl = normalizeHttpUrl(mappedRepo.homepageUrl) || extractDemoUrlFromReadme(inspectionData.readmeContent);
      mappedRepo.commitCount = activity.commitCount;
      mappedRepo.activityDays = activity.activityDays;
      mappedRepo.qualityScore = calculateRepoQualityScore(mappedRepo);
      mappedRepo.isPinned = Boolean(previousRepository?.isPinned);
      mappedRepo.showOnProfile = previousRepository?.showOnProfile !== false;
      mappedRepo.includeInAnalysis = previousRepository?.includeInAnalysis !== false;
      mappedRepo.pinnedAt = previousRepository?.pinnedAt || null;
      mappedRepo.curationUpdatedAt = previousRepository?.curationUpdatedAt || null;
      mappedRepo.analysisUpdatedAt = previousRepository?.analysisUpdatedAt || null;
      mappedRepo.activityScore = Math.min(
        (mappedRepo.commitCount || 0) + mappedRepo.contributorCount * 8 + (mappedRepo.lastCommitAt ? 12 : 0),
        100
      );

      const createdRepository = await Repository.create(mappedRepo);
      persistedRepositories.push(createdRepository.toObject());
    }

    await User.findByIdAndUpdate(userId, {
      name: githubProfile.name,
      email: githubProfile.email,
      avatarUrl: githubProfile.avatar_url,
      bio: githubProfile.bio,
      company: githubProfile.company,
      location: githubProfile.location,
      blog: githubProfile.blog,
      followers: githubProfile.followers,
      following: githubProfile.following,
      publicRepos: githubProfile.public_repos,
      lastGithubSyncAt: new Date()
    });
    const analytics = await recomputeUserGithubAnalytics({
      userId,
      repositories: persistedRepositories,
      recordSnapshot: true
    });

    syncLog.status = "success";
    syncLog.finishedAt = new Date();
    await syncLog.save();

    return {
      reposSynced: repos.length,
      developerScore: analytics.developerScore,
      topSkills: analytics.topSkills
    };
  } catch (error) {
    syncLog.status = "failed";
    syncLog.finishedAt = new Date();
    syncLog.errorMessage = error.message;
    await syncLog.save();
    throw error;
  }
};
