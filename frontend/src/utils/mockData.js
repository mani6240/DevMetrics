export const statCards = [
  { label: "Total Commits", value: "1,284", change: "+18%" },
  { label: "Repositories", value: "26", change: "+4%" },
  { label: "Developer Score", value: "84", change: "+6 pts" },
  { label: "Coding Streak", value: "19 days", change: "Stable" }
];

export const commitTrend = [
  { name: "Jan", commits: 44 },
  { name: "Feb", commits: 58 },
  { name: "Mar", commits: 67 },
  { name: "Apr", commits: 52 },
  { name: "May", commits: 74 },
  { name: "Jun", commits: 81 }
];

export const languageUsage = [
  { name: "JavaScript", value: 36 },
  { name: "TypeScript", value: 28 },
  { name: "Python", value: 18 },
  { name: "Java", value: 10 },
  { name: "CSS", value: 8 }
];

export const skillGrowth = [
  { month: "Jan", skill: 54, consistency: 48 },
  { month: "Feb", skill: 58, consistency: 52 },
  { month: "Mar", skill: 61, consistency: 57 },
  { month: "Apr", skill: 65, consistency: 59 },
  { month: "May", skill: 72, consistency: 66 },
  { month: "Jun", skill: 78, consistency: 71 }
];

export const repoQualityRows = [
  { name: "devmetrics-web", language: "React", stars: 48, forks: 12, quality: 88 },
  { name: "analytics-engine", language: "Node.js", stars: 31, forks: 8, quality: 84 },
  { name: "portfolio-api", language: "Express", stars: 22, forks: 4, quality: 76 }
];

export const leaderboardRows = [
  {
    username: "anika",
    name: "Anika Rao",
    score: 93,
    stack: "Frontend",
    consistency: 96,
    momentum: "+7",
    skillStatus: "Elite",
    readiness: "Interview ready",
    topSkills: ["React", "Design Systems", "Accessibility"],
    repos: 24
  },
  {
    username: "devjay",
    name: "Jay Mehta",
    score: 91,
    stack: "Full Stack",
    consistency: 90,
    momentum: "+5",
    skillStatus: "Advanced",
    readiness: "Strong pipeline",
    topSkills: ["Node.js", "TypeScript", "PostgreSQL"],
    repos: 19
  },
  {
    username: "samanthak",
    name: "Samantha K",
    score: 88,
    stack: "Backend",
    consistency: 86,
    momentum: "+3",
    skillStatus: "Advanced",
    readiness: "Needs polish",
    topSkills: ["Python", "APIs", "System Design"],
    repos: 17
  },
  {
    username: "you",
    name: "DevMetrics User",
    score: 84,
    stack: "Full Stack",
    consistency: 81,
    momentum: "+6",
    skillStatus: "Growing",
    readiness: "Portfolio improving",
    topSkills: ["React", "Node.js", "MongoDB"],
    repos: 12
  }
];

export const profileHighlights = {
  headline: "Full-stack developer building analytics products with React, Node.js, and GitHub-driven insights.",
  location: "Chennai, India",
  availability: "Open to internship and junior developer roles",
  recruiterReadiness: 87,
  profileStrength: 82,
  consistencyScore: 81,
  weeklyFocus: "Repository quality and stronger backend documentation",
  strengths: [
    { label: "Frontend systems", score: 90, note: "Reusable UI, dashboards, responsive flows" },
    { label: "API development", score: 84, note: "Express services, auth flows, data shaping" },
    { label: "Database modeling", score: 76, note: "Mongo collections, schemas, query design" }
  ],
  goals: [
    "Push 3 meaningful commits this week",
    "Document two repositories with setup steps",
    "Improve backend test coverage"
  ],
  featuredRepositories: [
    {
      name: "devmetrics-web",
      summary: "Developer analytics dashboard with authentication and recruiter views.",
      quality: 88,
      impact: "High recruiter interest"
    },
    {
      name: "analytics-engine",
      summary: "Metrics processing workflows and ranking logic for developer performance.",
      quality: 84,
      impact: "Strong backend signal"
    },
    {
      name: "portfolio-api",
      summary: "Profile and repository APIs focused on lightweight integrations.",
      quality: 76,
      impact: "Needs stronger docs"
    }
  ]
};

export const developerProfiles = {
  anika: {
    username: "anika",
    name: "Anika Rao",
    role: "Frontend Engineer",
    score: 93,
    consistency: 96,
    momentum: "+7",
    skillStatus: "Elite",
    headline: "Builds polished React interfaces, strong design systems, and production-ready frontend architecture.",
    recruiterFit: "Excellent fit for frontend-heavy product teams and UI platform roles.",
    skills: [
      { name: "React", level: 95 },
      { name: "TypeScript", level: 90 },
      { name: "Accessibility", level: 88 },
      { name: "Design Systems", level: 93 },
      { name: "Performance", level: 84 }
    ],
    projects: [
      {
        name: "component-lab",
        summary: "Reusable UI component system with documentation and visual regression support.",
        repoUrl: "https://github.com/anika/component-lab",
        impact: "Shows frontend architecture maturity and maintainability."
      },
      {
        name: "commerce-insights",
        summary: "Analytics dashboard for commerce teams with responsive charts and drill-down workflows.",
        repoUrl: "https://github.com/anika/commerce-insights",
        impact: "Strong recruiter signal for data-rich UI work."
      }
    ],
    recruiterExpectations: [
      "Clear README with setup, architecture choices, and deployment link.",
      "Evidence of reusable component thinking, not isolated pages only.",
      "Meaningful commit history showing iteration, polish, and accessibility awareness."
    ]
  },
  devjay: {
    username: "devjay",
    name: "Jay Mehta",
    role: "Full Stack Developer",
    score: 91,
    consistency: 90,
    momentum: "+5",
    skillStatus: "Advanced",
    headline: "Delivers balanced frontend and backend work with strong API design and practical product thinking.",
    recruiterFit: "Well-suited for startup full-stack roles where shipping across the stack matters.",
    skills: [
      { name: "Node.js", level: 92 },
      { name: "TypeScript", level: 88 },
      { name: "PostgreSQL", level: 84 },
      { name: "React", level: 82 },
      { name: "System Design", level: 80 }
    ],
    projects: [
      {
        name: "team-flow",
        summary: "Project coordination platform with auth, activity logs, and reporting workflows.",
        repoUrl: "https://github.com/devjay/team-flow",
        impact: "Shows end-to-end ownership and product thinking."
      },
      {
        name: "metrics-pipeline",
        summary: "Backend service for ingesting GitHub activity and generating developer analytics.",
        repoUrl: "https://github.com/devjay/metrics-pipeline",
        impact: "Strong signal for backend reliability and analytics work."
      }
    ],
    recruiterExpectations: [
      "Projects should show both API quality and user-facing outcomes.",
      "Database choices, schema design, and auth flows should be easy to inspect.",
      "Recruiters expect one or two repos with clearer production deployment proof."
    ]
  },
  samanthak: {
    username: "samanthak",
    name: "Samantha K",
    role: "Backend Engineer",
    score: 88,
    consistency: 86,
    momentum: "+3",
    skillStatus: "Advanced",
    headline: "Focuses on API engineering, data modeling, and scalable backend workflows.",
    recruiterFit: "Good fit for backend/API roles, especially where data handling matters.",
    skills: [
      { name: "Python", level: 91 },
      { name: "APIs", level: 89 },
      { name: "System Design", level: 83 },
      { name: "MongoDB", level: 78 },
      { name: "Docker", level: 74 }
    ],
    projects: [
      {
        name: "event-core",
        summary: "Service-oriented backend for event processing and notification workflows.",
        repoUrl: "https://github.com/samanthak/event-core",
        impact: "Shows structure, scalability thinking, and backend ownership."
      },
      {
        name: "api-observatory",
        summary: "Monitoring-focused API service with logs, usage summaries, and incident notes.",
        repoUrl: "https://github.com/samanthak/api-observatory",
        impact: "Good operational signal for backend recruiters."
      }
    ],
    recruiterExpectations: [
      "Repository docs should explain flow, data lifecycle, and error handling.",
      "Testing and monitoring details are strong differentiators for backend candidates.",
      "Recent commits should show refinement, not only initial scaffolding."
    ]
  },
  you: {
    username: "you",
    name: "DevMetrics User",
    role: "Full Stack Developer",
    score: 84,
    consistency: 81,
    momentum: "+6",
    skillStatus: "Growing",
    headline: "Building analytics-focused web apps with React, Node.js, MongoDB, and GitHub integrations.",
    recruiterFit: "Promising junior profile with visible product direction and room to sharpen portfolio presentation.",
    skills: [
      { name: "React", level: 88 },
      { name: "Node.js", level: 82 },
      { name: "MongoDB", level: 76 },
      { name: "Express", level: 80 },
      { name: "GitHub API", level: 74 }
    ],
    projects: [
      {
        name: "devmetrics-web",
        summary: "Developer analytics platform with leaderboard, profile scoring, and recruiter-oriented signals.",
        repoUrl: "https://github.com/yourname/devmetrics-web",
        impact: "Shows product thinking and end-to-end ownership."
      },
      {
        name: "analytics-engine",
        summary: "Metric processing workflows for profile scoring and quality analysis.",
        repoUrl: "https://github.com/yourname/analytics-engine",
        impact: "Demonstrates backend reasoning and ranking logic."
      },
      {
        name: "portfolio-api",
        summary: "Backend service for profile and repository insights with authentication support.",
        repoUrl: "https://github.com/yourname/portfolio-api",
        impact: "Useful recruiter signal if documentation is improved."
      }
    ],
    recruiterExpectations: [
      "Each top repository should include setup steps, features, screenshots, and deployment links.",
      "Recruiters want concise proof of impact: what problem the project solves and what you built personally.",
      "A complete profile needs cleaner README quality, visible outcomes, and steady recent activity."
    ]
  }
};

export const recruiterResults = [
  {
    username: "anika",
    name: "Anika Rao",
    score: 93,
    bio: "Frontend engineer with strong React architecture and UI system design."
  },
  {
    username: "jay",
    name: "Jay Mehta",
    score: 89,
    bio: "Full-stack developer with consistent open-source activity and quality repositories."
  }
];

export const notifications = [
  {
    id: 1,
    title: "GitHub sync completed",
    message: "Your latest GitHub activity has been processed and dashboard metrics are updated.",
    read: false
  },
  {
    id: 2,
    title: "Leaderboard movement",
    message: "You moved up 3 places in the monthly full-stack leaderboard.",
    read: false
  },
  {
    id: 3,
    title: "Recruiter profile viewed",
    message: "A recruiter from a product company viewed your public profile analytics.",
    read: true
  }
];

export const heatmapData = Array.from({ length: 120 }).map((_, index) => {
  const date = new Date();
  date.setDate(date.getDate() - (119 - index));
  return {
    date: date.toISOString().split("T")[0],
    count: Math.floor(Math.random() * 5)
  };
});
