/**
 * ATS (Applicant Tracking System) Evaluation Service
 * Evaluates resume based on:
 * - Skills match
 * - Experience level
 * - Keywords/job description matching
 * - Overall ATS compatibility score
 */

const TECH_SKILLS = {
  languages: [
    'javascript', 'typescript', 'python', 'java', 'c#', 'c++', 'go', 'rust', 'php', 'ruby',
    'swift', 'kotlin', 'scala', 'r', 'matlab', 'perl', 'groovy', 'lua', 'haskell', 'elixir'
  ],
  frontend: [
    'react', 'vue', 'angular', 'svelte', 'next.js', 'nuxt', 'gatsby', 'ember', 'backbone',
    'html', 'css', 'sass', 'tailwind', 'bootstrap', 'material-ui', 'webpack', 'vite',
    'babel', 'jest', 'mocha', 'cypress', 'playwright', 'jest'
  ],
  backend: [
    'node.js', 'express', 'django', 'flask', 'spring', 'spring boot', 'fastapi', 'gin',
    'rails', 'laravel', 'asp.net', 'java ee', 'jax-rs', 'graphql', 'rest', 'soap'
  ],
  databases: [
    'mongodb', 'postgres', 'postgresql', 'mysql', 'redis', 'elasticsearch', 'cassandra',
    'oracle', 'sql server', 'dynamodb', 'firebase', 'firestore', 'couchdb', 'neo4j'
  ],
  cloud: [
    'aws', 'azure', 'google cloud', 'gcp', 'heroku', 'vercel', 'netlify', 'docker',
    'kubernetes', 'terraform', 'jenkins', 'gitlab ci', 'github actions', 'circleci'
  ],
  tools: [
    'git', 'github', 'gitlab', 'bitbucket', 'jira', 'confluence', 'slack', 'figma',
    'postman', 'insomnia', 'docker', 'kubernetes', 'linux', 'unix', 'vim', 'vscode'
  ]
};

const EXPERIENCE_KEYWORDS = {
  entry: ['intern', 'junior', 'graduate', 'fresher', 'beginner', 'entry-level'],
  mid: ['senior', 'mid-level', 'professional', '3-5 years', '5-7 years'],
  senior: ['senior', 'lead', 'architect', 'principal', '7+ years', '10+ years', 'director']
};

const SOFT_SKILLS = [
  'communication', 'teamwork', 'leadership', 'problem-solving', 'critical thinking',
  'project management', 'agile', 'scrum', 'time management', 'adaptability',
  'collaboration', 'mentoring', 'presentation', 'documentation'
];

/**
 * Extract text patterns and analyze resume
 */
const analyzeResumeText = (text) => {
  const lowerText = text.toLowerCase();
  const lines = text.split('\n');
  
  return {
    text: lowerText,
    originalText: text,
    lines: lines,
    wordCount: text.split(/\s+/).length,
  };
};

/**
 * Calculate skills match score
 */
const calculateSkillsScore = (analysis) => {
  const { text } = analysis;
  const foundSkills = {
    languages: [],
    frontend: [],
    backend: [],
    databases: [],
    cloud: [],
    tools: [],
  };

  // Check each category
  for (const [category, skills] of Object.entries(TECH_SKILLS)) {
    for (const skill of skills) {
      if (text.includes(skill)) {
        foundSkills[category].push(skill);
      }
    }
  }

  const totalSkillsFound = Object.values(foundSkills).flat().length;
  const maxPossibleSkills = Object.values(TECH_SKILLS).flat().length;
  
  return {
    foundSkills,
    totalSkillsFound,
    score: Math.min(100, (totalSkillsFound / 15) * 100), // Normalized to 100
    breakdown: {
      languages: foundSkills.languages.length,
      frontend: foundSkills.frontend.length,
      backend: foundSkills.backend.length,
      databases: foundSkills.databases.length,
      cloud: foundSkills.cloud.length,
      tools: foundSkills.tools.length,
    }
  };
};

/**
 * Detect experience level
 */
const detectExperienceLevel = (analysis) => {
  const { text } = analysis;
  let level = 'unknown';
  let confidence = 0;

  // Check for explicit experience mentions
  const yearsMatch = text.match(/(\d+)\+?\s*(?:years?|yrs)/gi);
  if (yearsMatch) {
    const years = parseInt(yearsMatch[0]);
    if (years < 2) level = 'entry';
    else if (years < 7) level = 'mid';
    else level = 'senior';
    confidence = 80;
  }

  // Check for role keywords
  for (const keyword of EXPERIENCE_KEYWORDS.senior) {
    if (text.includes(keyword) && confidence < 60) {
      level = 'senior';
      confidence = Math.max(confidence, 60);
    }
  }

  for (const keyword of EXPERIENCE_KEYWORDS.entry) {
    if (text.includes(keyword) && confidence < 50) {
      if (level === 'unknown') {
        level = 'entry';
        confidence = Math.max(confidence, 50);
      }
    }
  }

  return { level, confidence };
};

/**
 * Extract soft skills
 */
const extractSoftSkills = (analysis) => {
  const { text } = analysis;
  const foundSoftSkills = [];

  for (const skill of SOFT_SKILLS) {
    if (text.includes(skill)) {
      foundSoftSkills.push(skill);
    }
  }

  return {
    skills: foundSoftSkills,
    count: foundSoftSkills.length,
    score: Math.min(100, (foundSoftSkills.length / 5) * 100),
  };
};

/**
 * Calculate keyword match with job description
 */
const calculateKeywordMatch = (analysis, jobDescription = '') => {
  if (!jobDescription) {
    return { score: 0, matchedKeywords: [], keywords: [] };
  }

  const resumeText = analysis.text;
  const jobText = jobDescription.toLowerCase();
  
  // Extract key terms (3+ chars, common tech terms)
  const jobTerms = jobText
    .split(/[\s,;:\-()[\]{}]+/)
    .filter(term => term.length > 2)
    .filter(term => !['and', 'the', 'for', 'are', 'was', 'has', 'you', 'our', 'will'].includes(term));

  const matchedKeywords = jobTerms.filter(term => resumeText.includes(term));
  const matchScore = jobTerms.length > 0 ? (matchedKeywords.length / jobTerms.length) * 100 : 0;

  return {
    score: Math.min(100, matchScore),
    matchedKeywords: matchedKeywords.slice(0, 20), // Limit to top 20
    keywords: jobTerms.slice(0, 30), // Show top 30 job keywords
  };
};

/**
 * Calculate overall ATS compatibility score
 */
const calculateOverallScore = (skillsScore, softSkillsScore, keywordScore, analysis) => {
  // Determine formatting/structure bonus
  let formatBonus = 0;
  const wordCount = analysis.wordCount;
  
  if (wordCount > 200 && wordCount < 1500) {
    formatBonus += 10; // Good length
  }
  
  // Check for common sections
  const goodSections = ['experience', 'education', 'skills', 'projects'];
  for (const section of goodSections) {
    if (analysis.text.includes(section)) {
      formatBonus += 5;
    }
  }

  // Weighted calculation
  const adjustedKeywordScore = keywordScore > 0 ? keywordScore : 50; // Default if no job description
  
  const overall = (
    skillsScore.score * 0.40 +
    softSkillsScore.score * 0.20 +
    adjustedKeywordScore * 0.30 +
    formatBonus
  ) / 1.9; // Normalize

  return Math.min(100, Math.round(overall));
};

/**
 * Generate ATS report with recommendations
 */
const generateRecommendations = (report) => {
  const recommendations = [];

  if (report.skillsScore.totalSkillsFound < 5) {
    recommendations.push('Add more technical skills to improve visibility');
  }

  if (report.softSkillsScore.count < 3) {
    recommendations.push('Include soft skills like leadership, teamwork, and communication');
  }

  if (report.analysis.wordCount < 300) {
    recommendations.push('Expand resume content for better ATS scanning');
  }

  if (report.analysis.wordCount > 2000) {
    recommendations.push('Reduce resume length for better readability');
  }

  if (report.skillsScore.breakdown.languages === 0) {
    recommendations.push('Add programming languages to skills section');
  }

  if (report.overallScore < 50) {
    recommendations.push('Consider restructuring resume to match standard ATS format');
  }

  return recommendations;
};

/**
 * Main ATS evaluation function
 */
export const evaluateResumeATS = (parsedText, jobDescription = '') => {
  try {
    // Analyze resume text
    const analysis = analyzeResumeText(parsedText);

    // Calculate scores
    const skillsScore = calculateSkillsScore(analysis);
    const softSkillsScore = extractSoftSkills(analysis);
    const experienceLevel = detectExperienceLevel(analysis);
    const keywordMatch = calculateKeywordMatch(analysis, jobDescription);
    const overallScore = calculateOverallScore(skillsScore, softSkillsScore, keywordMatch.score, analysis);

    // Generate report
    const report = {
      overallScore,
      skillsScore: {
        score: skillsScore.score,
        breakdown: skillsScore.breakdown,
        topSkills: skillsScore.foundSkills,
        total: skillsScore.totalSkillsFound,
      },
      softSkillsScore: {
        score: softSkillsScore.score,
        skills: softSkillsScore.skills,
        total: softSkillsScore.count,
      },
      experienceLevel: {
        level: experienceLevel.level,
        confidence: experienceLevel.confidence,
      },
      keywordMatch: {
        score: keywordMatch.score,
        matchedKeywords: keywordMatch.matchedKeywords,
        jobKeywords: keywordMatch.keywords,
      },
      analysis: {
        wordCount: analysis.wordCount,
        characterCount: analysis.originalText.length,
      },
      recommendations: generateRecommendations({
        skillsScore,
        softSkillsScore,
        keywordMatch,
        overallScore,
        analysis,
      }),
      timestamp: new Date().toISOString(),
    };

    return report;
  } catch (error) {
    throw new Error(`ATS evaluation failed: ${error.message}`);
  }
};

export default { evaluateResumeATS };
