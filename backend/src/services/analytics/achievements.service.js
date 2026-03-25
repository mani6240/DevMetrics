import { Repository } from "../../models/Repository.js";
import { MetricSnapshot } from "../../models/MetricSnapshot.js";
import { SkillEvidence } from "../../models/SkillEvidence.js";
import { User } from "../../models/User.js";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

/**
 * Compute user achievements based on repository metrics and skill evidence
 */
export async function computeAchievements(userId) {
  try {
    const [topOpenSourceRepo, bestQualityRepo, mostConsistentMonth, topSkillEvidence] = await Promise.all([
      getTopOpenSourceRepo(userId),
      getBestQualityRepo(userId),
      getMostConsistentMonth(userId),
      getTopSkillEvidence(userId)
    ]);

    return {
      topOpenSourceRepo,
      bestQualityRepo,
      mostConsistentMonth,
      topSkillEvidence,
      computedAt: new Date()
    };
  } catch (error) {
    console.error("Error computing achievements:", error);
    return {
      topOpenSourceRepo: null,
      bestQualityRepo: null,
      mostConsistentMonth: null,
      topSkillEvidence: null,
      computedAt: new Date()
    };
  }
}

/**
 * Get top open-source repository (highest stars)
 */
async function getTopOpenSourceRepo(userId) {
  try {
    const repo = await Repository.findOne(
      {
        userId,
        private: false,
        showOnProfile: { $ne: false },
        includeInAnalysis: { $ne: false }
      },
      null,
      { sort: { stars: -1 } }
    );

    if (!repo) return null;

    return {
      id: repo._id,
      name: repo.name,
      fullName: repo.fullName,
      description: repo.description,
      repoUrl: repo.repoUrl,
      stars: repo.stars || 0,
      forks: repo.forks || 0,
      watchers: repo.watchers || 0,
      primaryLanguage: repo.primaryLanguage,
      topics: repo.topics || [],
      activityScore: repo.activityScore || 0,
      lastCommitAt: repo.lastCommitAt
    };
  } catch (error) {
    console.error("Error getting top open-source repo:", error);
    return null;
  }
}

/**
 * Get best quality repository (highest quality score)
 */
async function getBestQualityRepo(userId) {
  try {
    const repo = await Repository.findOne(
      {
        userId,
        showOnProfile: { $ne: false },
        includeInAnalysis: { $ne: false }
      },
      null,
      { sort: { qualityScore: -1 } }
    );

    if (!repo) return null;

    return {
      id: repo._id,
      name: repo.name,
      fullName: repo.fullName,
      description: repo.description,
      repoUrl: repo.repoUrl,
      qualityScore: repo.qualityScore || 0,
      activityScore: repo.activityScore || 0,
      stars: repo.stars || 0,
      forks: repo.forks || 0,
      primaryLanguage: repo.primaryLanguage,
      topics: repo.topics || [],
      hasReadme: repo.hasReadme,
      hasLicense: repo.hasLicense,
      hasPages: repo.hasPages,
      commitCount: repo.commitCount || 0,
      contributorCount: repo.contributorCount || 0,
      lastCommitAt: repo.lastCommitAt,
      qualityDetails: {
        hasReadme: repo.hasReadme,
        hasLicense: repo.hasLicense,
        hasWiki: repo.hasWiki,
        hasPages: repo.hasPages,
        commitCount: repo.commitCount || 0,
        contributorCount: repo.contributorCount || 0
      }
    };
  } catch (error) {
    console.error("Error getting best quality repo:", error);
    return null;
  }
}

/**
 * Get most consistent month (highest activity in any single month)
 */
async function getMostConsistentMonth(userId) {
  try {
    // Get all metric snapshots for the user
    const snapshots = await MetricSnapshot.find(
      { userId },
      {
        date: 1,
        commits: 1,
        pullRequests: 1,
        issues: 1,
        consistencyScore: 1
      },
      { sort: { date: -1 }, limit: 365 } // Last year
    );

    if (!snapshots || snapshots.length === 0) return null;

    // Group by month
    const monthlyStats = {};

    snapshots.forEach((snapshot) => {
      const date = new Date(snapshot.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

      if (!monthlyStats[monthKey]) {
        monthlyStats[monthKey] = {
          month: monthKey,
          commits: 0,
          pullRequests: 0,
          issues: 0,
          days: 0,
          avgConsistency: 0
        };
      }

      monthlyStats[monthKey].commits += snapshot.commits || 0;
      monthlyStats[monthKey].pullRequests += snapshot.pullRequests || 0;
      monthlyStats[monthKey].issues += snapshot.issues || 0;
      monthlyStats[monthKey].days += 1;
      monthlyStats[monthKey].avgConsistency = (monthlyStats[monthKey].avgConsistency + (snapshot.consistencyScore || 0)) / 2;
    });

    // Find month with highest activity
    let bestMonth = null;
    let highestScore = 0;

    Object.values(monthlyStats).forEach((monthData) => {
      const score = monthData.commits * 2 + monthData.pullRequests * 3 + monthData.issues;
      if (score > highestScore) {
        highestScore = score;
        bestMonth = monthData;
      }
    });

    if (!bestMonth) return null;

    return {
      month: bestMonth.month,
      commits: bestMonth.commits,
      pullRequests: bestMonth.pullRequests,
      issues: bestMonth.issues,
      activityDays: bestMonth.days,
      score: highestScore,
      avgConsistency: bestMonth.avgConsistency
    };
  } catch (error) {
    console.error("Error getting most consistent month:", error);
    return null;
  }
}

/**
 * Get top skill evidence
 */
async function getTopSkillEvidence(userId) {
  try {
    const skillEvidences = await SkillEvidence.find(
      { userId },
      null,
      { sort: { confidence: -1 }, limit: 1 }
    );

    if (!skillEvidences || skillEvidences.length === 0) return null;

    const evidence = skillEvidences[0];

    return {
      id: evidence._id,
      skillName: evidence.skillName,
      category: evidence.category,
      sourceType: evidence.sourceType,
      sourceDetail: evidence.sourceDetail,
      confidence: evidence.confidence || 0,
      proofUrl: evidence.proofUrl,
      detectedAt: evidence.detectedAt,
      relatedRepo: evidence.relatedRepo,
      codeSnippet: evidence.codeSnippet
    };
  } catch (error) {
    console.error("Error getting top skill evidence:", error);
    return null;
  }
}

/**
 * Get achievements summary for public profile
 */
export async function getAchievementsSummary(userId, publicOnly = false) {
  try {
    const user = await User.findById(userId);
    if (!publicOnly && !user) return null;

    const achievements = await computeAchievements(userId);

    return {
      achievements,
      visibility: publicOnly ? { profilePublic: true } : user?.visibility
    };
  } catch (error) {
    console.error("Error getting achievements summary:", error);
    return null;
  }
}
