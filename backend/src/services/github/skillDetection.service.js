const KNOWN_SKILL_TOPICS = {
  react: { name: "React", category: "framework", weight: 10 },
  nextjs: { name: "Next.js", category: "framework", weight: 10 },
  next: { name: "Next.js", category: "framework", weight: 10 },
  vue: { name: "Vue", category: "framework", weight: 10 },
  angular: { name: "Angular", category: "framework", weight: 10 },
  svelte: { name: "Svelte", category: "framework", weight: 10 },
  express: { name: "Express", category: "framework", weight: 9 },
  nestjs: { name: "NestJS", category: "framework", weight: 9 },
  spring: { name: "Spring Boot", category: "framework", weight: 10 },
  java: { name: "Java", category: "language", weight: 8 },
  javascript: { name: "JavaScript", category: "language", weight: 8 },
  typescript: { name: "TypeScript", category: "language", weight: 8 },
  python: { name: "Python", category: "language", weight: 8 },
  mongodb: { name: "MongoDB", category: "database", weight: 8 },
  postgres: { name: "PostgreSQL", category: "database", weight: 8 }
};

const PACKAGE_DEPENDENCY_SKILLS = {
  react: { name: "React", category: "framework", weight: 28 },
  "react-dom": { name: "React", category: "framework", weight: 12 },
  next: { name: "Next.js", category: "framework", weight: 28 },
  vue: { name: "Vue", category: "framework", weight: 28 },
  nuxt: { name: "Nuxt", category: "framework", weight: 26 },
  "@angular/core": { name: "Angular", category: "framework", weight: 28 },
  svelte: { name: "Svelte", category: "framework", weight: 28 },
  express: { name: "Express", category: "framework", weight: 24 },
  "@nestjs/core": { name: "NestJS", category: "framework", weight: 24 },
  mongoose: { name: "Mongoose", category: "library", weight: 16 },
  mongodb: { name: "MongoDB", category: "database", weight: 16 },
  prisma: { name: "Prisma", category: "tool", weight: 14 },
  postgres: { name: "PostgreSQL", category: "database", weight: 14 },
  pg: { name: "PostgreSQL", category: "database", weight: 12 },
  mysql: { name: "MySQL", category: "database", weight: 12 },
  tailwindcss: { name: "Tailwind CSS", category: "tool", weight: 14 },
  jest: { name: "Jest", category: "tool", weight: 10 },
  vitest: { name: "Vitest", category: "tool", weight: 10 },
  vite: { name: "Vite", category: "tool", weight: 10 },
  typescript: { name: "TypeScript", category: "language", weight: 16 }
};

const PYTHON_SKILLS = {
  django: { name: "Django", category: "framework", weight: 24 },
  flask: { name: "Flask", category: "framework", weight: 22 },
  fastapi: { name: "FastAPI", category: "framework", weight: 24 },
  pandas: { name: "Pandas", category: "library", weight: 16 },
  numpy: { name: "NumPy", category: "library", weight: 16 },
  pymongo: { name: "MongoDB", category: "database", weight: 14 },
  pytest: { name: "Pytest", category: "tool", weight: 10 }
};

const COMMON_SKILL_FILES = [
  "package.json",
  "pom.xml",
  "build.gradle",
  "build.gradle.kts",
  "requirements.txt",
  "pyproject.toml",
  "composer.json",
  "tsconfig.json",
  "next.config.js",
  "next.config.mjs",
  "next.config.ts",
  "angular.json",
  "vite.config.js",
  "vite.config.ts",
  "Dockerfile",
  "docker-compose.yml",
  "docker-compose.yaml"
];

const MONOREPO_DIR_NAMES = ["frontend", "backend", "client", "server", "web", "api"];

const FRONTEND_SKILLS = new Set(["React", "Next.js", "Vue", "Angular", "Svelte", "JavaScript", "TypeScript", "Tailwind CSS"]);
const BACKEND_SKILLS = new Set(["Node.js", "Express", "NestJS", "Java", "Spring Boot", "Python", "Django", "Flask", "FastAPI", "MongoDB", "PostgreSQL", "MySQL"]);
const DATA_SKILLS = new Set(["Python", "Pandas", "NumPy"]);

const normalizeSkillName = (name) => name.trim().toLowerCase();

const addSkillSignal = (skillMap, { name, category, source, detail, weight }) => {
  if (!name || !category || !source || !weight) {
    return;
  }

  const normalizedName = normalizeSkillName(name);
  const existing = skillMap.get(normalizedName) || {
    name,
    normalizedName,
    category,
    weight: 0,
    sources: new Set(),
    evidence: []
  };

  existing.weight += weight;
  existing.sources.add(source);
  existing.evidence.push({
    source,
    detail,
    weight
  });

  skillMap.set(normalizedName, existing);
};

const safeJsonParse = (value) => {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

const extractDependencyNames = (packageJson) => {
  const packageData = safeJsonParse(packageJson);
  if (!packageData) {
    return [];
  }

  const groups = [
    packageData.dependencies || {},
    packageData.devDependencies || {},
    packageData.peerDependencies || {},
    packageData.optionalDependencies || {}
  ];

  return [...new Set(groups.flatMap((group) => Object.keys(group)))];
};

const detectPackageJsonSkills = (content, path, skillMap) => {
  const dependencies = extractDependencyNames(content);
  if (!dependencies.length) {
    return;
  }

  addSkillSignal(skillMap, {
    name: "Node.js",
    category: "platform",
    source: "package-json",
    detail: `${path} present`,
    weight: 10
  });

  dependencies.forEach((dependency) => {
    const skill = PACKAGE_DEPENDENCY_SKILLS[dependency];
    if (!skill) {
      return;
    }

    addSkillSignal(skillMap, {
      ...skill,
      source: "package-json",
      detail: `${dependency} found in ${path}`
    });
  });
};

const detectPomSkills = (content, path, skillMap) => {
  addSkillSignal(skillMap, {
    name: "Java",
    category: "language",
    source: "pom-xml",
    detail: `${path} present`,
    weight: 18
  });
  addSkillSignal(skillMap, {
    name: "Maven",
    category: "tool",
    source: "pom-xml",
    detail: `${path} present`,
    weight: 16
  });

  if (/spring-boot/i.test(content) || /org\.springframework/i.test(content)) {
    addSkillSignal(skillMap, {
      name: "Spring Boot",
      category: "framework",
      source: "pom-xml",
      detail: `Spring dependency found in ${path}`,
      weight: 28
    });
  }

  if (/junit/i.test(content)) {
    addSkillSignal(skillMap, {
      name: "JUnit",
      category: "tool",
      source: "pom-xml",
      detail: `JUnit dependency found in ${path}`,
      weight: 12
    });
  }
};

const detectGradleSkills = (content, path, skillMap) => {
  addSkillSignal(skillMap, {
    name: "Java",
    category: "language",
    source: "gradle-build",
    detail: `${path} present`,
    weight: 16
  });
  addSkillSignal(skillMap, {
    name: "Gradle",
    category: "tool",
    source: "gradle-build",
    detail: `${path} present`,
    weight: 16
  });

  if (/spring-boot/i.test(content) || /org\.springframework/i.test(content)) {
    addSkillSignal(skillMap, {
      name: "Spring Boot",
      category: "framework",
      source: "gradle-build",
      detail: `Spring dependency found in ${path}`,
      weight: 28
    });
  }

  if (/junit/i.test(content)) {
    addSkillSignal(skillMap, {
      name: "JUnit",
      category: "tool",
      source: "gradle-build",
      detail: `JUnit dependency found in ${path}`,
      weight: 12
    });
  }
};

const extractPythonDependencies = (content) =>
  content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => line.split(/[<>=\[\s]/)[0].toLowerCase())
    .filter(Boolean);

const detectPythonSkills = (content, path, skillMap) => {
  addSkillSignal(skillMap, {
    name: "Python",
    category: "language",
    source: "python-manifest",
    detail: `${path} present`,
    weight: 16
  });

  extractPythonDependencies(content).forEach((dependency) => {
    const skill = PYTHON_SKILLS[dependency];
    if (!skill) {
      return;
    }

    addSkillSignal(skillMap, {
      ...skill,
      source: "python-manifest",
      detail: `${dependency} found in ${path}`
    });
  });
};

const detectConfigFileSkills = (path, skillMap) => {
  const lowerPath = path.toLowerCase();

  if (lowerPath.includes("tsconfig.json")) {
    addSkillSignal(skillMap, {
      name: "TypeScript",
      category: "language",
      source: "config-file",
      detail: `${path} present`,
      weight: 12
    });
  }

  if (lowerPath.includes("next.config")) {
    addSkillSignal(skillMap, {
      name: "Next.js",
      category: "framework",
      source: "config-file",
      detail: `${path} present`,
      weight: 18
    });
  }

  if (lowerPath.includes("angular.json")) {
    addSkillSignal(skillMap, {
      name: "Angular",
      category: "framework",
      source: "config-file",
      detail: `${path} present`,
      weight: 18
    });
  }

  if (lowerPath.includes("vite.config")) {
    addSkillSignal(skillMap, {
      name: "Vite",
      category: "tool",
      source: "config-file",
      detail: `${path} present`,
      weight: 12
    });
  }

  if (lowerPath.endsWith("dockerfile") || lowerPath.includes("docker-compose")) {
    addSkillSignal(skillMap, {
      name: "Docker",
      category: "tool",
      source: "config-file",
      detail: `${path} present`,
      weight: 12
    });
  }
};

const levelToStatus = (level) => {
  if (level >= 85) return "Expert";
  if (level >= 70) return "Advanced";
  if (level >= 50) return "Intermediate";
  return "Foundational";
};

const calculateSkillLevel = ({ totalWeight, repoCount, sourceCount }) =>
  Math.min(100, Math.round(Math.sqrt(totalWeight) * 8 + repoCount * 4 + sourceCount * 3));

const calculateSkillConfidence = ({ repoCount, sourceCount, evidenceCount }) =>
  Math.min(100, Math.round(35 + repoCount * 10 + sourceCount * 8 + Math.min(evidenceCount, 6) * 4));

const determinePrimaryRole = (skills) => {
  const totals = skills.reduce(
    (result, skill) => {
      if (FRONTEND_SKILLS.has(skill.name)) {
        result.frontend += skill.level;
      }
      if (BACKEND_SKILLS.has(skill.name)) {
        result.backend += skill.level;
      }
      if (DATA_SKILLS.has(skill.name)) {
        result.data += skill.level;
      }

      return result;
    },
    { frontend: 0, backend: 0, data: 0 }
  );

  if (totals.frontend >= 110 && totals.backend >= 110) {
    return "Full Stack";
  }
  if (totals.frontend > totals.backend * 1.15 && totals.frontend >= totals.data) {
    return "Frontend";
  }
  if (totals.backend > totals.frontend * 1.15 && totals.backend >= totals.data) {
    return "Backend";
  }
  if (totals.data > totals.frontend && totals.data > totals.backend) {
    return "Data";
  }

  return "Developer";
};

export const getManifestPathsFromContents = (rootContents = [], nestedDirectoryContents = {}) => {
  const rootFiles = rootContents.filter((item) => item.type === "file").map((item) => item.path);
  const nestedFiles = Object.values(nestedDirectoryContents)
    .flat()
    .filter((item) => item.type === "file")
    .map((item) => item.path);

  return [...new Set([...rootFiles, ...nestedFiles].filter((path) => COMMON_SKILL_FILES.some((file) => path.toLowerCase().endsWith(file.toLowerCase()))))];
};

export const getMonorepoDirectories = (rootContents = []) =>
  rootContents
    .filter((item) => item.type === "dir" && MONOREPO_DIR_NAMES.includes(item.name.toLowerCase()))
    .map((item) => item.path);

export const detectRepositorySkills = ({ repo, rootContents = [], manifestContents = {}, inspectedFiles = [] }) => {
  const skillMap = new Map();
  const rootNames = new Set(rootContents.map((item) => item.name.toLowerCase()));

  (repo.languages || []).forEach((language) => {
    const percentage = Number(language.percentage || 0);
    const weight = Math.max(8, Math.min(32, Math.round(percentage * 0.32)));

    addSkillSignal(skillMap, {
      name: language.name,
      category: "language",
      source: "github-languages",
      detail: `${language.name} is ${percentage}% of repository code`,
      weight
    });
  });

  if (repo.primaryLanguage && !(repo.languages || []).some((language) => language.name === repo.primaryLanguage)) {
    addSkillSignal(skillMap, {
      name: repo.primaryLanguage,
      category: "language",
      source: "primary-language",
      detail: `${repo.primaryLanguage} reported as primary language`,
      weight: 12
    });
  }

  (repo.topics || []).forEach((topic) => {
    const topicSkill = KNOWN_SKILL_TOPICS[topic.toLowerCase()];
    if (!topicSkill) {
      return;
    }

    addSkillSignal(skillMap, {
      ...topicSkill,
      source: "github-topic",
      detail: `GitHub topic '${topic}'`
    });
  });

  if (rootNames.has("package.json")) {
    addSkillSignal(skillMap, {
      name: "Node.js",
      category: "platform",
      source: "package-json",
      detail: "package.json found at repository root",
      weight: 8
    });
  }

  inspectedFiles.forEach((path) => detectConfigFileSkills(path, skillMap));

  Object.entries(manifestContents).forEach(([path, content]) => {
    const lowerPath = path.toLowerCase();

    if (lowerPath.endsWith("package.json")) {
      detectPackageJsonSkills(content, path, skillMap);
    } else if (lowerPath.endsWith("pom.xml")) {
      detectPomSkills(content, path, skillMap);
    } else if (lowerPath.endsWith("build.gradle") || lowerPath.endsWith("build.gradle.kts")) {
      detectGradleSkills(content, path, skillMap);
    } else if (lowerPath.endsWith("requirements.txt") || lowerPath.endsWith("pyproject.toml")) {
      detectPythonSkills(content, path, skillMap);
    }
  });

  const detectedSkills = [...skillMap.values()]
    .map((skill) => ({
      name: skill.name,
      normalizedName: skill.normalizedName,
      category: skill.category,
      weight: Math.round(skill.weight),
      confidence: Math.min(100, 35 + skill.sources.size * 15),
      sources: [...skill.sources].sort(),
      evidence: skill.evidence.slice(0, 6)
    }))
    .sort((left, right) => right.weight - left.weight);

  return {
    detectedSkills,
    hasReadme: rootContents.some((item) => /^readme(\.|$)/i.test(item.name)),
    inspectedFiles
  };
};

export const buildUserSkillEvidence = ({ repositories = [] }) => {
  const aggregate = new Map();

  repositories.forEach((repo) => {
    const recencyBoost = repo.lastCommitAt && Date.now() - new Date(repo.lastCommitAt).getTime() < 180 * 24 * 60 * 60 * 1000 ? 0.12 : 0;
    const repoStrengthFactor = 0.7 + (repo.qualityScore || 0) / 200 + recencyBoost;

    (repo.detectedSkills || []).forEach((skill) => {
      const adjustedWeight = Math.round(skill.weight * repoStrengthFactor);
      const existing = aggregate.get(skill.normalizedName) || {
        name: skill.name,
        normalizedName: skill.normalizedName,
        category: skill.category,
        totalWeight: 0,
        evidence: [],
        sourceSet: new Set(),
        repositoryIds: new Set(),
        lastObservedAt: null
      };

      existing.totalWeight += adjustedWeight;
      existing.repositoryIds.add(String(repo._id));
      skill.sources.forEach((source) => existing.sourceSet.add(source));

      skill.evidence.forEach((evidenceItem) => {
        existing.evidence.push({
          repositoryId: repo._id,
          repositoryName: repo.name,
          repositoryUrl: repo.repoUrl,
          source: evidenceItem.source,
          detail: evidenceItem.detail,
          weight: Math.round(evidenceItem.weight * repoStrengthFactor)
        });
      });

      if (!existing.lastObservedAt || new Date(repo.lastCommitAt || 0) > new Date(existing.lastObservedAt)) {
        existing.lastObservedAt = repo.lastCommitAt || existing.lastObservedAt;
      }

      aggregate.set(skill.normalizedName, existing);
    });
  });

  const skillRecords = [...aggregate.values()]
    .map((skill) => {
      const repoCount = skill.repositoryIds.size;
      const evidenceCount = skill.evidence.length;
      const sourceCount = skill.sourceSet.size;
      const level = calculateSkillLevel({
        totalWeight: skill.totalWeight,
        repoCount,
        sourceCount
      });

      return {
        name: skill.name,
        normalizedName: skill.normalizedName,
        category: skill.category,
        level,
        status: levelToStatus(level),
        confidence: calculateSkillConfidence({ repoCount, sourceCount, evidenceCount }),
        repoCount,
        evidenceCount,
        totalWeight: Math.round(skill.totalWeight),
        lastObservedAt: skill.lastObservedAt,
        evidence: skill.evidence
          .sort((left, right) => right.weight - left.weight)
          .slice(0, 10)
      };
    })
    .sort((left, right) => right.level - left.level || right.confidence - left.confidence);

  const topSkills = skillRecords.slice(0, 6).map((skill) => ({
    name: skill.name,
    category: skill.category,
    level: skill.level,
    status: skill.status,
    repoCount: skill.repoCount,
    confidence: skill.confidence,
    evidenceCount: skill.evidenceCount
  }));

  const overallSkillScore = topSkills.length
    ? Math.round(topSkills.reduce((total, skill) => total + skill.level, 0) / topSkills.length)
    : 0;

  return {
    skillRecords,
    summary: {
      overallSkillScore,
      primaryRole: determinePrimaryRole(skillRecords),
      skillStatus: levelToStatus(overallSkillScore),
      topSkills
    }
  };
};
