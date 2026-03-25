import { Repository } from "../../models/Repository.js";
import { SkillEvidence } from "../../models/SkillEvidence.js";
import { User } from "../../models/User.js";
import { buildCareerGoalGuidance } from "./developerGuidance.service.js";

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const RECENT_ACTIVITY_WINDOW_DAYS = 45;
const PRIORITY_ORDER = {
  high: 3,
  medium: 2,
  low: 1
};

const pluralize = (count, singular, plural = `${singular}s`) => (count === 1 ? singular : plural);

const sortVisibleRepositories = (left, right) =>
  Number(Boolean(right.isPinned)) - Number(Boolean(left.isPinned)) ||
  new Date(right.pinnedAt || 0).getTime() - new Date(left.pinnedAt || 0).getTime() ||
  (right.qualityScore || 0) - (left.qualityScore || 0) ||
  (right.stars || 0) - (left.stars || 0);

const mapRepositorySummary = (repo) => ({
  id: repo._id,
  name: repo.name,
  fullName: repo.fullName,
  description: repo.description,
  primaryLanguage: repo.primaryLanguage,
  qualityScore: repo.qualityScore || 0,
  activityScore: repo.activityScore || 0,
  repoUrl: repo.repoUrl,
  homepageUrl: repo.homepageUrl,
  demoUrl: repo.demoUrl || repo.homepageUrl || "",
  stars: repo.stars || 0,
  forks: repo.forks || 0,
  topics: repo.topics || [],
  isPinned: Boolean(repo.isPinned),
  showOnProfile: repo.showOnProfile !== false,
  includeInAnalysis: repo.includeInAnalysis !== false,
  detectedSkills: (repo.detectedSkills || []).slice(0, 5).map((skill) => ({
    name: skill.name,
    category: skill.category,
    confidence: skill.confidence || 0
  })),
  lastCommitAt: repo.lastCommitAt
});

const mapSkillSummary = (skill) => ({
  name: skill.name,
  category: skill.category,
  level: skill.level || 0,
  status: skill.status || "Foundational",
  repoCount: skill.repoCount || 0,
  confidence: skill.confidence || 0,
  evidenceCount: skill.evidenceCount || 0,
  evidence: (skill.evidence || []).slice(0, 3).map((item) => ({
    repositoryId: item.repositoryId,
    repositoryName: item.repositoryName,
    repositoryUrl: item.repositoryUrl,
    detail: item.detail,
    source: item.source,
      weight: item.weight
  }))
});

const buildImprovementItem = ({
  id,
  title,
  category,
  priority,
  detail,
  action,
  impact,
  progressLabel
}) => ({
  id,
  title,
  category,
  priority,
  detail,
  action,
  impact,
  progressLabel
});

const buildProfileCompletion = ({ user, repositories = [], visibleRepositories = [], analyzedRepositories = [] }) => {
  const pinnedCount = visibleRepositories.filter((repo) => repo.isPinned).length;
  const visibleDemoCount = visibleRepositories.filter((repo) => repo.demoUrl || repo.homepageUrl).length;
  const completedStoryFields = [user.headline, user.preferredRole, user.bio].filter((value) => String(value || "").trim()).length;
  const credibilityLinkCount = [user.portfolioUrl, user.linkedinUrl, user.resumeUrl].filter((value) =>
    String(value || "").trim()
  ).length;
  const tasks = [
    {
      id: "sync",
      title: "Sync at least 1 repository",
      completed: repositories.length > 0,
      detail: repositories.length > 0 ? `${repositories.length} repositories synced` : "No repositories synced yet"
    },
    {
      id: "analysis",
      title: "Include repositories in scoring",
      completed: analyzedRepositories.length > 0,
      detail: analyzedRepositories.length
        ? `${analyzedRepositories.length} repositories included in scoring`
        : "No repositories currently affect your score"
    },
    {
      id: "public",
      title: "Turn on public profile",
      completed: user.visibility?.profilePublic !== false,
      detail: user.visibility?.profilePublic !== false ? "Shareable profile is live" : "Public profile is disabled"
    },
    {
      id: "recruiter",
      title: "Enable recruiter discovery",
      completed: user.visibility?.showRecruiterAccess !== false,
      detail:
        user.visibility?.showRecruiterAccess !== false ? "Recruiters can discover you" : "Hidden from recruiter discovery"
    },
    {
      id: "story",
      title: "Complete headline, role, and bio",
      completed: completedStoryFields === 3,
      detail: `${completedStoryFields}/3 recruiter-facing story fields completed`
    },
    {
      id: "goal",
      title: "Set a career goal mode",
      completed: Boolean(String(user.careerGoal || "").trim()),
      detail: user.careerGoal ? `Career goal set to ${user.careerGoal}` : "Career goal not selected"
    },
    {
      id: "availability",
      title: "Set availability status",
      completed: Boolean(String(user.availabilityStatus || "").trim()),
      detail: user.availabilityStatus ? `Availability set to ${user.availabilityStatus}` : "Availability not specified"
    },
    {
      id: "links",
      title: "Add portfolio proof links",
      completed: credibilityLinkCount >= 2,
      detail: `${credibilityLinkCount}/3 credibility links added`
    },
    {
      id: "visible-projects",
      title: "Show at least 2 public projects",
      completed: visibleRepositories.length >= 2,
      detail: `${visibleRepositories.length} visible public ${pluralize(visibleRepositories.length, "project")}`
    },
    {
      id: "pinned",
      title: "Pin at least 1 standout project",
      completed: pinnedCount >= 1,
      detail: `${pinnedCount} pinned ${pluralize(pinnedCount, "project")}`
    },
    {
      id: "demo",
      title: "Add at least 1 live demo",
      completed: visibleDemoCount >= 1,
      detail: `${visibleDemoCount} visible ${pluralize(visibleDemoCount, "demo")} linked`
    }
  ];

  const completedCount = tasks.filter((task) => task.completed).length;
  const percentage = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;
  const status =
    percentage >= 85 ? "Recruiter-ready" : percentage >= 65 ? "Strong" : percentage >= 40 ? "Growing" : "Getting started";

  return {
    percentage,
    completedCount,
    totalCount: tasks.length,
    status,
    nextFocus: tasks.filter((task) => !task.completed).slice(0, 4),
    tasks
  };
};

const buildImprovementCenter = ({
  user,
  repositories = [],
  visibleRepositories = [],
  analyzedRepositories = [],
  topSkills = [],
  repoQualityAverage = 0
}) => {
  const items = [];
  const strengths = [];
  const totalRepositories = repositories.length;
  const hiddenRepositoryCount = repositories.filter((repo) => repo.showOnProfile === false).length;
  const excludedFromAnalysisCount = repositories.filter((repo) => repo.includeInAnalysis === false).length;
  const pinnedCount = visibleRepositories.filter((repo) => repo.isPinned).length;
  const readmeCount = repositories.filter((repo) => repo.hasReadme).length;
  const readmeCoverage = totalRepositories ? Math.round((readmeCount / totalRepositories) * 100) : 0;
  const visibleDemoCount = visibleRepositories.filter((repo) => repo.demoUrl || repo.homepageUrl).length;
  const visibleDemoCoverage = visibleRepositories.length
    ? Math.round((visibleDemoCount / visibleRepositories.length) * 100)
    : 0;
  const profileStoryFields = [user.headline, user.preferredRole, user.bio].filter((value) => String(value || "").trim()).length;
  const credibilityLinkCount = [user.portfolioUrl, user.linkedinUrl, user.resumeUrl].filter((value) =>
    String(value || "").trim()
  ).length;
  const recentActivityCutoff = Date.now() - RECENT_ACTIVITY_WINDOW_DAYS * DAY_IN_MS;
  const recentlyActiveRepositories = repositories.filter((repo) => {
    if (!repo.lastCommitAt) {
      return false;
    }

    return new Date(repo.lastCommitAt).getTime() >= recentActivityCutoff;
  }).length;

  if (!totalRepositories) {
    items.push(
      buildImprovementItem({
        id: "sync-repositories",
        title: "Sync GitHub repositories",
        category: "Portfolio",
        priority: "high",
        detail: "Your profile cannot show real skill evidence until repositories are synced.",
        action: "Connect GitHub and sync your best public repositories so DevMetrics can detect languages, frameworks, and project quality.",
        impact: "This unlocks recruiter-facing skill signals, featured projects, and score accuracy.",
        progressLabel: "0 repositories synced"
      })
    );
  } else {
    if (!analyzedRepositories.length) {
      items.push(
        buildImprovementItem({
          id: "include-analysis-repos",
          title: "Include repositories in scoring",
          category: "Scoring",
          priority: "high",
          detail: "Your synced repositories are currently excluded from score and skill analysis.",
          action: "Enable include in scoring for the repositories that best represent the work you want evaluated.",
          impact: "Without analyzed repositories, your skills, developer score, and readiness metrics stay flat.",
          progressLabel: `0/${totalRepositories} repos included in scoring`
        })
      );
    } else if (excludedFromAnalysisCount > 0 && analyzedRepositories.length < Math.min(2, totalRepositories)) {
      items.push(
        buildImprovementItem({
          id: "expand-analysis-coverage",
          title: "Expand analysis coverage",
          category: "Scoring",
          priority: "medium",
          detail: "Only a small part of your synced work currently contributes to skill detection and scoring.",
          action: "Include one or two more representative repositories in scoring, especially projects with clear stack signals.",
          impact: "Better analysis coverage produces more trustworthy skill evidence and a fuller developer score.",
          progressLabel: `${analyzedRepositories.length}/${totalRepositories} repos included in scoring`
        })
      );
    }

    if (!visibleRepositories.length) {
      items.push(
        buildImprovementItem({
          id: "show-public-projects",
          title: "Show projects on your public profile",
          category: "Curation",
          priority: "high",
          detail: "All synced repositories are currently hidden from your public profile.",
          action: "Turn on profile visibility for at least 2 strong repositories so recruiters can inspect your work.",
          impact: "Without visible projects, your public profile looks empty even if GitHub analysis exists.",
          progressLabel: `${hiddenRepositoryCount} ${pluralize(hiddenRepositoryCount, "repo")} hidden`
        })
      );
    }

    if (visibleRepositories.length) {
      const recommendedPinnedCount = Math.min(3, visibleRepositories.length);

      if (!pinnedCount) {
        items.push(
          buildImprovementItem({
            id: "pin-best-projects",
            title: "Pin your strongest projects",
            category: "Curation",
            priority: "high",
            detail: "Recruiters currently have to infer which repositories matter most.",
            action: "Pin up to 3 repositories that best represent your target role, strongest architecture work, and cleanest execution.",
            impact: "Pinned projects create a fast, intentional portfolio instead of a raw repo dump.",
            progressLabel: `0/${recommendedPinnedCount} recommended repos pinned`
          })
        );
      } else if (pinnedCount < recommendedPinnedCount) {
        items.push(
          buildImprovementItem({
            id: "complete-pinned-projects",
            title: "Finish curating pinned repositories",
            category: "Curation",
            priority: "medium",
            detail: "You have started curating your public profile, but the showcase is still incomplete.",
            action: "Pin 1 or 2 more standout repositories so your public portfolio looks deliberate and balanced.",
            impact: "A fuller pinned set helps recruiters evaluate range faster.",
            progressLabel: `${pinnedCount}/${recommendedPinnedCount} recommended repos pinned`
          })
        );
      }

      if (!visibleDemoCount) {
        items.push(
          buildImprovementItem({
            id: "add-live-demo",
            title: "Add at least one live demo",
            category: "Proof",
            priority: "high",
            detail: "None of your visible repositories currently link to a deployed project or live demo.",
            action: "Add homepage links on GitHub or README demo URLs for your best user-facing project.",
            impact: "Live proof reduces recruiter doubt and makes your work easier to evaluate quickly.",
            progressLabel: "0 visible demos linked"
          })
        );
      } else if (visibleRepositories.length > 1 && visibleDemoCoverage < 50) {
        items.push(
          buildImprovementItem({
            id: "expand-demo-coverage",
            title: "Expand live demo coverage",
            category: "Proof",
            priority: "medium",
            detail: "Only a small portion of your visible repositories point to something a recruiter can open.",
            action: "Add demo links to more of your public projects, especially the ones you pin.",
            impact: "Demo coverage turns code evidence into tangible product evidence.",
            progressLabel: `${visibleDemoCount}/${visibleRepositories.length} visible repos include a demo`
          })
        );
      }
    }

    if (readmeCoverage < 60) {
      items.push(
        buildImprovementItem({
          id: "improve-readme-coverage",
          title: "Raise README coverage",
          category: "Documentation",
          priority: readmeCoverage < 40 ? "high" : "medium",
          detail: "A large share of your repositories still lacks strong documentation signals.",
          action: "Add clear READMEs to your most visible repositories with setup, features, stack, and screenshots or demo links.",
          impact: "Documentation quality strongly affects recruiter confidence and repository quality scoring.",
          progressLabel: `${readmeCoverage}% README coverage`
        })
      );
    }

    if (visibleRepositories.length && repoQualityAverage < 70) {
      items.push(
        buildImprovementItem({
          id: "raise-repo-quality",
          title: "Improve repository quality signals",
          category: "Quality",
          priority: "medium",
          detail: "Your visible repositories still have room to improve across quality indicators.",
          action: "Strengthen descriptions, README depth, licensing, contributor signals, and project freshness in your showcase repositories.",
          impact: "Higher repository quality lifts recruiter readiness and makes your portfolio feel production-ready.",
          progressLabel: `${repoQualityAverage}% average visible repo quality`
        })
      );
    }

    if ((user.stats?.consistencyScore || 0) < 65 || recentlyActiveRepositories < Math.min(2, totalRepositories)) {
      items.push(
        buildImprovementItem({
          id: "increase-consistency",
          title: "Build more recent activity",
          category: "Consistency",
          priority: "medium",
          detail: "Your recent GitHub activity is still light for a recruiter-facing profile.",
          action: "Keep one or two core repositories active with meaningful commits, documentation updates, or maintenance work over the next few weeks.",
          impact: "Fresh activity improves consistency, momentum, and confidence that your skills are current.",
          progressLabel: `${recentlyActiveRepositories} ${pluralize(recentlyActiveRepositories, "repo")} active in the last ${RECENT_ACTIVITY_WINDOW_DAYS} days`
        })
      );
    }
  }

  if (profileStoryFields < 3) {
    items.push(
      buildImprovementItem({
        id: "complete-profile-story",
        title: "Tighten your recruiter-facing profile story",
        category: "Profile",
        priority: "high",
        detail: "Your headline, preferred role, and bio are not fully telling recruiters what you want next.",
        action: "Add a focused headline, a clear preferred role, and a short bio that describes the kind of work you want to be hired for.",
        impact: "This helps recruiters understand fit in seconds instead of reverse-engineering your intent from repositories.",
        progressLabel: `${profileStoryFields}/3 core profile story fields completed`
      })
    );
  }

  if (!String(user.careerGoal || "").trim()) {
    items.push(
      buildImprovementItem({
        id: "set-career-goal",
        title: "Choose a career goal mode",
        category: "Strategy",
        priority: "medium",
        detail: "Your profile is still optimizing for a generic developer path instead of the exact role you want next.",
        action: "Select a target track like frontend, backend, full-stack, data, devops, or mobile so the app can tailor your guidance.",
        impact: "Goal-specific guidance makes your profile curation and weekly progress much more focused.",
        progressLabel: "No career goal selected"
      })
    );
  }

  if (credibilityLinkCount < 2) {
    items.push(
      buildImprovementItem({
        id: "add-credibility-links",
        title: "Add more credibility links",
        category: "Profile",
        priority: credibilityLinkCount === 0 ? "high" : "medium",
        detail: "Recruiters still have limited ways to validate your portfolio outside the GitHub snapshot.",
        action: "Add a portfolio URL, LinkedIn profile, or resume link so your profile feels complete and easier to share.",
        impact: "External proof links make outreach and follow-up smoother.",
        progressLabel: `${credibilityLinkCount}/3 credibility links added`
      })
    );
  }

  if (totalRepositories > 0 && topSkills.length < 3) {
    items.push(
      buildImprovementItem({
        id: "broaden-skill-evidence",
        title: "Broaden visible skill evidence",
        category: "Skills",
        priority: "low",
        detail: "The current profile only exposes a narrow slice of your technical strengths.",
        action: "Sync or surface more representative repositories that show the technologies you want to be hired for.",
        impact: "A wider evidence base makes your profile feel more credible and role-specific.",
        progressLabel: `${topSkills.length} strong visible ${pluralize(topSkills.length, "skill signal")}`
      })
    );
  }

  if (topSkills[0]) {
    strengths.push(`${topSkills[0].name} is already visible as your strongest skill signal at ${topSkills[0].level}%.`);
  }
  if (pinnedCount > 0) {
    strengths.push(`${pinnedCount} ${pluralize(pinnedCount, "repository", "repositories")} already pinned on your public profile.`);
  }
  if (visibleDemoCount > 0) {
    strengths.push(`${visibleDemoCount} visible ${pluralize(visibleDemoCount, "project")} already links to a live demo.`);
  }
  if (visibleRepositories.length && repoQualityAverage >= 75) {
    strengths.push(`Your visible repositories already average ${repoQualityAverage}% on quality signals.`);
  }
  if ((user.stats?.consistencyScore || 0) >= 70) {
    strengths.push(`Recent activity is in a healthy range with a ${user.stats.consistencyScore}% consistency score.`);
  }
  if (!strengths.length) {
    strengths.push("Your profile foundation is connected. A few focused updates will make it much stronger for recruiters.");
  }

  return {
    openActionCount: items.length,
    strengths: strengths.slice(0, 4),
    items: items.sort((left, right) => {
      const priorityDelta = PRIORITY_ORDER[right.priority] - PRIORITY_ORDER[left.priority];
      if (priorityDelta) {
        return priorityDelta;
      }

      return left.title.localeCompare(right.title);
    })
  };
};

export const buildProfileSummary = async ({ userId = null, username = null, publicOnly = false }) => {
  const query = userId ? { _id: userId } : { username };
  if (publicOnly) {
    query["visibility.profilePublic"] = true;
  }

  const user = await User.findOne(query).select("-githubAccessToken").lean();
  if (!user) {
    return null;
  }

  const [topSkills, repositories] = await Promise.all([
    SkillEvidence.find({ userId: user._id }).sort({ level: -1, confidence: -1 }).limit(20).lean(),
    Repository.find({ userId: user._id })
      .select(
        "name fullName description primaryLanguage qualityScore activityScore repoUrl homepageUrl demoUrl stars forks topics isPinned showOnProfile includeInAnalysis detectedSkills lastCommitAt hasReadme pinnedAt"
      )
      .lean()
  ]);
  const analyzedRepositories = repositories.filter((repo) => repo.includeInAnalysis !== false);
  const visibleRepositories = repositories.filter((repo) => repo.showOnProfile !== false).sort(sortVisibleRepositories);
  const featuredRepositories = visibleRepositories.slice(0, 6);
  const visibleRepositoryIds = new Set(visibleRepositories.map((repo) => String(repo._id)));
  const careerGoalGuidance = buildCareerGoalGuidance({
    user,
    repositories,
    visibleRepositories,
    analyzedRepositories,
    topSkills: user.skillProfile?.topSkills || []
  });
  const filteredTopSkills = topSkills
    .map((skill) => {
      const visibleEvidence = (skill.evidence || []).filter((item) =>
        visibleRepositoryIds.has(String(item.repositoryId || ""))
      );
      const visibleRepositoryCount = new Set(visibleEvidence.map((item) => String(item.repositoryId || ""))).size;

      return {
        ...skill,
        repoCount: visibleRepositoryCount,
        evidenceCount: visibleEvidence.length,
        evidence: visibleEvidence
      };
    })
    .filter((skill) => skill.evidenceCount > 0)
    .slice(0, 8);

  const repoQualityAverage = visibleRepositories.length
    ? Math.round(
        visibleRepositories.reduce((total, repo) => total + (repo.qualityScore || 0), 0) /
          visibleRepositories.length
      )
    : 0;
  const activityAverage = visibleRepositories.length
    ? Math.round(
        visibleRepositories.reduce((total, repo) => total + (repo.activityScore || 0), 0) /
          visibleRepositories.length
      )
    : 0;

  return {
    user,
    metrics: {
      developerScore: user.stats?.developerScore || 0,
      consistencyScore: user.stats?.consistencyScore || 0,
      momentum: user.stats?.momentum || 0,
      recruiterReadiness: user.skillProfile?.recruiterReadiness || 0,
      profileStrength: user.skillProfile?.profileStrength || 0,
      overallSkillScore: user.skillProfile?.overallSkillScore || 0,
      skillStatus: user.skillProfile?.skillStatus || "Foundational",
      primaryRole: user.skillProfile?.primaryRole || "Developer"
    },
    scoreBreakdown: {
      developerScore: user.stats?.developerScore || 0,
      overallSkillScore: user.skillProfile?.overallSkillScore || 0,
      consistencyScore: user.stats?.consistencyScore || 0,
      recruiterReadiness: user.skillProfile?.recruiterReadiness || 0,
      profileStrength: user.skillProfile?.profileStrength || 0,
      repoQualityAverage,
      activityAverage,
      momentum: user.stats?.momentum || 0
    },
    topSkills: filteredTopSkills.map(mapSkillSummary),
    featuredRepositories: featuredRepositories.map(mapRepositorySummary),
    ...(publicOnly
      ? {}
      : {
          profileCompletion: buildProfileCompletion({
            user,
            repositories,
            visibleRepositories,
            analyzedRepositories
          }),
          careerGoalGuidance,
          improvementCenter: buildImprovementCenter({
            user,
            repositories,
            visibleRepositories,
            analyzedRepositories,
            topSkills: filteredTopSkills,
            repoQualityAverage
          })
        })
  };
};
