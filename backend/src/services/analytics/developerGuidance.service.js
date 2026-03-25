const DAY_IN_MS = 24 * 60 * 60 * 1000;

const CAREER_GOAL_CONFIG = {
  frontend: {
    label: "Frontend Engineer",
    description: "Build visible product experiences with strong UI engineering, TypeScript depth, and live demos.",
    targetSkills: ["React", "Next.js", "Vue", "Angular", "TypeScript", "JavaScript", "Tailwind CSS", "Vite"]
  },
  backend: {
    label: "Backend Engineer",
    description: "Show production-focused APIs, data modeling, architecture clarity, and service reliability.",
    targetSkills: ["Node.js", "Express", "NestJS", "Python", "Django", "FastAPI", "Java", "Spring Boot", "MongoDB", "PostgreSQL"]
  },
  "full-stack": {
    label: "Full-Stack Engineer",
    description: "Demonstrate both user-facing product work and the backend systems that power it.",
    targetSkills: ["React", "Next.js", "TypeScript", "Node.js", "Express", "NestJS", "MongoDB", "PostgreSQL"]
  },
  data: {
    label: "Data Engineer / Analyst",
    description: "Show Python-heavy data work, analytical depth, and clear output or insight delivery.",
    targetSkills: ["Python", "Pandas", "NumPy", "FastAPI", "PostgreSQL", "MongoDB"]
  },
  devops: {
    label: "DevOps / Platform Engineer",
    description: "Highlight delivery workflows, infrastructure thinking, and operational tooling evidence.",
    targetSkills: ["Docker", "Kubernetes", "Terraform", "AWS", "Azure", "GCP", "GitHub Actions"]
  },
  mobile: {
    label: "Mobile Engineer",
    description: "Build mobile-first product evidence with polished demos, screenshots, and app-specific architecture.",
    targetSkills: ["React Native", "Flutter", "Swift", "Kotlin", "Android", "iOS"]
  }
};

const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, value));

const average = (values = []) => {
  if (!values.length) {
    return 0;
  }

  return values.reduce((total, value) => total + value, 0) / values.length;
};

const normalizeSkillName = (value = "") => value.trim().toLowerCase();

const titleCase = (value = "") =>
  value
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");

const pickTopUniqueStrings = (items = [], limit = 4) => [...new Set(items.filter(Boolean))].slice(0, limit);

const buildSkillMap = ({ topSkills = [], analyzedRepositories = [] }) => {
  const skillMap = new Map();

  topSkills.forEach((skill) => {
    const key = normalizeSkillName(skill.name);
    if (!key) {
      return;
    }

    skillMap.set(key, {
      name: skill.name,
      level: Number(skill.level || 0)
    });
  });

  analyzedRepositories.forEach((repo) => {
    (repo.detectedSkills || []).forEach((skill) => {
      const key = normalizeSkillName(skill.name);
      if (!key || skillMap.has(key)) {
        return;
      }

      skillMap.set(key, {
        name: skill.name,
        level: Math.max(35, Number(skill.confidence || 0))
      });
    });
  });

  return skillMap;
};

const getCareerGoalStatus = (alignmentScore) => {
  if (alignmentScore >= 80) {
    return "Strong alignment";
  }
  if (alignmentScore >= 60) {
    return "On track";
  }
  if (alignmentScore >= 35) {
    return "Emerging";
  }
  return "Early stage";
};

const buildCareerGoalActions = ({
  goalKey,
  matchedSkillNames,
  visibleRepositories,
  analyzedRepositories,
  missingSignals,
  pinnedCount,
  visibleDemoCount,
  readmeMissingCount
}) => {
  const actions = [];
  const hasFrontendSignal = ["react", "next.js", "vue", "angular", "typescript", "javascript"].some((skill) =>
    matchedSkillNames.has(skill)
  );
  const hasBackendSignal = ["node.js", "express", "nestjs", "python", "django", "fastapi", "spring boot"].some((skill) =>
    matchedSkillNames.has(skill)
  );
  const hasDatabaseSignal = ["mongodb", "postgresql"].some((skill) => matchedSkillNames.has(skill));
  const hasDockerSignal = matchedSkillNames.has("docker");

  switch (goalKey) {
    case "frontend":
      if (!visibleDemoCount) {
        actions.push("Deploy at least one visible frontend project and attach its live demo link.");
      }
      if (!hasFrontendSignal) {
        actions.push("Include and pin a repository with a clear UI framework like React, Next.js, Vue, or Angular.");
      }
      if (!matchedSkillNames.has("typescript")) {
        actions.push("Add a TypeScript-based project if you want stronger modern frontend evidence.");
      }
      break;
    case "backend":
      if (!hasBackendSignal) {
        actions.push("Include a service or API repository with clear backend framework evidence.");
      }
      if (!hasDatabaseSignal) {
        actions.push("Show at least one project with real database integration such as PostgreSQL or MongoDB.");
      }
      if (readmeMissingCount > 0) {
        actions.push("Document API architecture and setup in your backend project READMEs.");
      }
      break;
    case "full-stack":
      if (!hasFrontendSignal) {
        actions.push("Add a user-facing client repository to strengthen the frontend half of your full-stack story.");
      }
      if (!hasBackendSignal) {
        actions.push("Add or include an API/backend repository so recruiters can see the systems side too.");
      }
      if (!visibleDemoCount) {
        actions.push("Deploy one end-to-end product demo that showcases both frontend and backend work together.");
      }
      break;
    case "data":
      if (!matchedSkillNames.has("python")) {
        actions.push("Add a Python-heavy project to establish stronger data evidence.");
      }
      if (!matchedSkillNames.has("pandas") && !matchedSkillNames.has("numpy")) {
        actions.push("Show analysis or transformation work with tools like Pandas or NumPy.");
      }
      if (!visibleDemoCount) {
        actions.push("Publish a dashboard, notebook output, or insight demo that makes your data work easy to review.");
      }
      break;
    case "devops":
      if (!hasDockerSignal) {
        actions.push("Include an infrastructure or deployment-focused repository with Docker or CI/CD evidence.");
      }
      if (readmeMissingCount > 0) {
        actions.push("Add runbook-style READMEs that explain provisioning, deployment, and operational flow.");
      }
      if (analyzedRepositories.length < 2) {
        actions.push("Include more platform or automation repositories in scoring so the goal has enough evidence.");
      }
      break;
    case "mobile":
      if (!visibleDemoCount) {
        actions.push("Add screenshots, a walkthrough video, or a public demo link for at least one mobile project.");
      }
      if (!matchedSkillNames.size) {
        actions.push("Include a mobile-specific repository so the app can detect the track you want to pursue.");
      }
      if (!pinnedCount && visibleRepositories.length) {
        actions.push("Pin your best mobile project so recruiters see it first.");
      }
      break;
    default:
      break;
  }

  if (!pinnedCount && visibleRepositories.length) {
    actions.push("Pin the repository that best supports your target role so your profile feels intentional.");
  }

  if (analyzedRepositories.length < Math.min(2, visibleRepositories.length || 2)) {
    actions.push("Include more representative repositories in scoring so your goal alignment is based on enough evidence.");
  }

  if (missingSignals.length) {
    actions.push(`Add visible evidence for ${missingSignals.slice(0, 2).join(" and ")} if those skills matter for your target track.`);
  }

  return pickTopUniqueStrings(actions, 4);
};

export const buildCareerGoalGuidance = ({
  user,
  repositories = [],
  visibleRepositories = [],
  analyzedRepositories = [],
  topSkills = []
}) => {
  const goalKey = String(user?.careerGoal || "").trim().toLowerCase();
  const goalConfig = CAREER_GOAL_CONFIG[goalKey];

  if (!goalConfig) {
    return {
      goal: "",
      label: "Career goal not set",
      description: "Choose a target track and DevMetrics will tailor suggestions to the kind of role you want next.",
      alignmentScore: 0,
      status: "Choose a goal",
      matchedSkills: [],
      missingSignals: [],
      strengths: ["Set a career goal to get track-specific guidance instead of generic portfolio suggestions."],
      nextActions: [
        "Pick the role you want next, such as frontend, backend, full-stack, or data.",
        "Then curate repositories and proof links that support that exact direction."
      ]
    };
  }

  const skillMap = buildSkillMap({ topSkills, analyzedRepositories });
  const matchedSkills = goalConfig.targetSkills
    .map((skillName) => {
      const match = skillMap.get(normalizeSkillName(skillName));
      return match ? { name: match.name, level: match.level } : null;
    })
    .filter(Boolean);
  const matchedSkillNames = new Set(matchedSkills.map((skill) => normalizeSkillName(skill.name)));
  const missingSignals = goalConfig.targetSkills.filter((skillName) => !skillMap.has(normalizeSkillName(skillName))).slice(0, 5);
  const matchRatio = goalConfig.targetSkills.length ? matchedSkills.length / goalConfig.targetSkills.length : 0;
  const averageMatchedLevel = matchedSkills.length ? average(matchedSkills.map((skill) => skill.level)) : 0;
  const alignmentScore = clamp(Math.round(matchRatio * 55 + averageMatchedLevel * 0.45));
  const visibleDemoCount = visibleRepositories.filter((repo) => repo.demoUrl || repo.homepageUrl).length;
  const pinnedCount = visibleRepositories.filter((repo) => repo.isPinned).length;
  const readmeMissingCount = analyzedRepositories.filter((repo) => !repo.hasReadme).length;
  const strengths = [];

  if (matchedSkills.length) {
    strengths.push(`You already show evidence for ${matchedSkills.slice(0, 3).map((skill) => skill.name).join(", ")}.`);
  }
  if (visibleDemoCount) {
    strengths.push(`${visibleDemoCount} visible project ${visibleDemoCount === 1 ? "already has" : "already have"} live proof.`);
  }
  if (pinnedCount) {
    strengths.push(`${pinnedCount} pinned ${pinnedCount === 1 ? "project is" : "projects are"} helping shape your public story.`);
  }
  if (user?.skillProfile?.primaryRole && normalizeSkillName(user.skillProfile.primaryRole) === normalizeSkillName(titleCase(goalKey))) {
    strengths.push(`Your detected primary role already aligns with ${goalConfig.label}.`);
  }
  if (!strengths.length) {
    strengths.push("Your current portfolio can support this direction, but it needs stronger role-specific evidence.");
  }

  return {
    goal: goalKey,
    label: goalConfig.label,
    description: goalConfig.description,
    alignmentScore,
    status: getCareerGoalStatus(alignmentScore),
    matchedSkills: matchedSkills.slice(0, 6),
    missingSignals,
    strengths: strengths.slice(0, 4),
    nextActions: buildCareerGoalActions({
      goalKey,
      matchedSkillNames,
      visibleRepositories,
      analyzedRepositories,
      missingSignals,
      pinnedCount,
      visibleDemoCount,
      readmeMissingCount
    }),
    repositoryCount: repositories.length,
    analyzedRepositoriesCount: analyzedRepositories.length
  };
};

export const buildWeeklyProgressReport = ({ user, repositories = [], snapshots = [] }) => {
  const analyzedRepositories = repositories.filter((repo) => repo.includeInAnalysis !== false);
  const cutoff = Date.now() - 7 * DAY_IN_MS;
  const latestSnapshot = snapshots.at(-1) || null;
  const comparisonSnapshot =
    [...snapshots]
      .reverse()
      .find((snapshot) => new Date(snapshot.date).getTime() <= cutoff) ||
    snapshots.at(-2) ||
    latestSnapshot;

  const currentDeveloperScore = Number(user?.stats?.developerScore || 0);
  const currentConsistencyScore = Number(user?.stats?.consistencyScore || 0);
  const currentSkillScore = Number(user?.skillProfile?.overallSkillScore || 0);
  const currentTopSkills = user?.skillProfile?.topSkills || [];
  const previousTopSkillNames = new Set(
    (comparisonSnapshot?.topSkills || []).map((skill) => normalizeSkillName(skill.name))
  );
  const newSkills = currentTopSkills
    .filter((skill) => skill?.name && !previousTopSkillNames.has(normalizeSkillName(skill.name)))
    .map((skill) => skill.name)
    .slice(0, 3);

  const developerScoreDelta = currentDeveloperScore - Number(comparisonSnapshot?.developerScore || currentDeveloperScore);
  const consistencyDelta = currentConsistencyScore - Number(comparisonSnapshot?.consistencyScore || currentConsistencyScore);
  const skillScoreDelta = currentSkillScore - Number(comparisonSnapshot?.skillScore || currentSkillScore);
  const commitsThisWeek = analyzedRepositories.reduce((total, repo) => {
    const repoWeeklyCommits = (repo.activityDays || []).reduce((repoTotal, day) => {
      if (!day?.date) {
        return repoTotal;
      }

      return new Date(day.date).getTime() >= cutoff ? repoTotal + Number(day.count || 0) : repoTotal;
    }, 0);

    return total + repoWeeklyCommits;
  }, 0);
  const activeReposThisWeek = analyzedRepositories.filter((repo) =>
    (repo.activityDays || []).some((day) => day?.date && new Date(day.date).getTime() >= cutoff && Number(day.count || 0) > 0)
  ).length;
  const readmeMissingCount = analyzedRepositories.filter((repo) => !repo.hasReadme).length;
  const visibleDemoCount = analyzedRepositories.filter((repo) => repo.demoUrl || repo.homepageUrl).length;

  let headline = "Your profile held steady this week";
  if (developerScoreDelta >= 4 || skillScoreDelta >= 4) {
    headline = "You gained visible momentum this week";
  } else if (commitsThisWeek > 0 || consistencyDelta > 0) {
    headline = "You kept moving forward this week";
  } else if (!commitsThisWeek) {
    headline = "Your profile needs a fresh push this week";
  }

  const summaryParts = [];
  if (developerScoreDelta) {
    summaryParts.push(`Developer score ${developerScoreDelta > 0 ? "rose" : "shifted"} by ${developerScoreDelta > 0 ? "+" : ""}${developerScoreDelta}.`);
  }
  if (consistencyDelta) {
    summaryParts.push(`Consistency moved ${consistencyDelta > 0 ? "up" : "down"} by ${consistencyDelta > 0 ? "+" : ""}${consistencyDelta}.`);
  }
  if (commitsThisWeek > 0) {
    summaryParts.push(`${commitsThisWeek} commit${commitsThisWeek === 1 ? "" : "s"} landed across ${activeReposThisWeek} active repos in the last 7 days.`);
  }
  if (newSkills.length) {
    summaryParts.push(`New visible skill evidence appeared for ${newSkills.join(", ")}.`);
  }

  const highlights = [];
  if (developerScoreDelta > 0) {
    highlights.push(`Developer score improved by +${developerScoreDelta}.`);
  }
  if (consistencyDelta > 0) {
    highlights.push(`Consistency improved by +${consistencyDelta}.`);
  }
  if (commitsThisWeek > 0) {
    highlights.push(`${commitsThisWeek} commits were recorded across ${activeReposThisWeek} repositories this week.`);
  }
  if (newSkills.length) {
    highlights.push(`New skill evidence: ${newSkills.join(", ")}.`);
  }
  if (!highlights.length) {
    highlights.push("Your baseline profile stayed stable. A small push this week can create visible movement.");
  }

  const watchouts = [];
  if (!commitsThisWeek) {
    watchouts.push("No included repository activity was detected in the last 7 days.");
  }
  if (readmeMissingCount > 0) {
    watchouts.push(`${readmeMissingCount} scored ${readmeMissingCount === 1 ? "repository is" : "repositories are"} still missing a README.`);
  }
  if (!visibleDemoCount && analyzedRepositories.length > 0) {
    watchouts.push("None of your scored repositories currently has live demo proof.");
  }
  if (!user?.careerGoal) {
    watchouts.push("Set a career goal to get role-specific weekly guidance.");
  }

  return {
    headline,
    summary: summaryParts.join(" ") || "Run another sync after fresh work lands to generate a richer weekly report.",
    periodLabel: "Last 7 days",
    commitsThisWeek,
    activeReposThisWeek,
    newSkills,
    metrics: [
      {
        label: "Developer Score",
        value: currentDeveloperScore,
        delta: developerScoreDelta
      },
      {
        label: "Skill Score",
        value: currentSkillScore,
        delta: skillScoreDelta
      },
      {
        label: "Consistency",
        value: currentConsistencyScore,
        delta: consistencyDelta
      }
    ],
    highlights: highlights.slice(0, 4),
    watchouts: watchouts.slice(0, 4),
    comparisonDate: comparisonSnapshot?.date || null
  };
};
