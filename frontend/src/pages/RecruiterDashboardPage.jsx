import { useQueries, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import AuthFlashBanner from "../components/auth/AuthFlashBanner";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import DeveloperResultCard from "../components/recruiter/DeveloperResultCard";
import {
  useOutreachTemplates,
  useRecruiterSavedSearches,
  useRecruiterSearch,
  useSavedRecruiterCandidates
} from "../hooks/useRecruiterTalent";
import { fetchPublicProfileSummary } from "../services/profileService";
import {
  createOutreachTemplate,
  createRecruiterSavedSearch,
  deleteOutreachTemplate,
  deleteRecruiterSavedSearch,
  removeRecruiterCandidate,
  saveRecruiterCandidate,
  updateOutreachTemplate
} from "../services/recruiterService";
import { downloadCsv } from "../utils/csv";
import { Link, useSearchParams } from "react-router-dom";

const DEFAULT_MIN_SCORE = 55;
const DEFAULT_MIN_READINESS = 40;

const createDefaultFilters = () => ({
  q: "",
  skill: "",
  role: "",
  location: "",
  availability: "",
  hasDemo: false,
  minScore: DEFAULT_MIN_SCORE,
  minReadiness: DEFAULT_MIN_READINESS
});

const formatMomentum = (value = 0) => `${value >= 0 ? "+" : ""}${value}`;

const parseNumericFilter = (value, fallback) => {
  if (value === null || value === "") {
    return fallback;
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return fallback;
  }

  return Math.min(100, Math.max(0, parsed));
};

const buildFiltersFromSearchParams = (searchParams) => ({
  q: searchParams.get("q") || "",
  skill: searchParams.get("skill") || "",
  role: searchParams.get("role") || "",
  location: searchParams.get("location") || "",
  availability: searchParams.get("availability") || "",
  hasDemo: searchParams.get("hasDemo") === "true",
  minScore: parseNumericFilter(searchParams.get("minScore"), DEFAULT_MIN_SCORE),
  minReadiness: parseNumericFilter(searchParams.get("minReadiness"), DEFAULT_MIN_READINESS)
});

const buildSearchParamsFromFilters = (filters) => {
  const searchParams = new URLSearchParams();

  if (filters.q) searchParams.set("q", filters.q);
  if (filters.skill) searchParams.set("skill", filters.skill);
  if (filters.role) searchParams.set("role", filters.role);
  if (filters.location) searchParams.set("location", filters.location);
  if (filters.availability) searchParams.set("availability", filters.availability);
  if (filters.hasDemo) searchParams.set("hasDemo", "true");
  if (filters.minScore !== DEFAULT_MIN_SCORE) searchParams.set("minScore", String(filters.minScore));
  if (filters.minReadiness !== DEFAULT_MIN_READINESS) {
    searchParams.set("minReadiness", String(filters.minReadiness));
  }

  return searchParams;
};

function CandidateComparePanel({ summaries, onClear }) {
  if (!summaries.length) {
    return null;
  }

  return (
    <Card>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-white">Candidate Compare</h2>
          <p className="mt-2 text-sm text-slate-400">
            Compare score, consistency, role focus, and live project proof side by side.
          </p>
        </div>
        <Button variant="secondary" onClick={onClear}>
          Clear Compare
        </Button>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-3">
        {summaries.map((summary) => {
          const metrics = summary?.metrics || {};
          const featuredRepositories = summary?.featuredRepositories || [];
          const topSkills = summary?.topSkills || [];

          return (
            <div key={summary.user.username} className="rounded-3xl border border-slate-800 bg-slate-950/60 p-4">
              <h3 className="text-lg font-semibold text-white">{summary.user.name || summary.user.username}</h3>
              <p className="mt-1 text-sm text-slate-400">@{summary.user.username}</p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-white/5 p-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Score</p>
                  <p className="mt-2 text-xl font-semibold text-accent-300">{metrics.developerScore ?? 0}</p>
                </div>
                <div className="rounded-2xl bg-white/5 p-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Consistency</p>
                  <p className="mt-2 text-xl font-semibold text-white">{metrics.consistencyScore ?? 0}%</p>
                </div>
                <div className="rounded-2xl bg-white/5 p-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Role</p>
                  <p className="mt-2 text-sm font-semibold text-white">{metrics.primaryRole || "Developer"}</p>
                </div>
                <div className="rounded-2xl bg-white/5 p-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Momentum</p>
                  <p className="mt-2 text-sm font-semibold text-emerald-300">{formatMomentum(metrics.momentum || 0)}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {topSkills.slice(0, 4).map((skill) => (
                  <span key={`${summary.user.username}-${skill.name}`} className="rounded-full bg-accent-500/10 px-3 py-1 text-xs text-accent-200">
                    {skill.name} {skill.level ? `${skill.level}%` : ""}
                  </span>
                ))}
              </div>

              <div className="mt-5 space-y-3 text-sm text-slate-300">
                {featuredRepositories.slice(0, 2).map((repo) => (
                  <div key={repo.id} className="rounded-2xl bg-white/5 p-3">
                    <p className="font-medium text-white">{repo.name}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Quality {repo.qualityScore}% | Activity {repo.activityScore}%
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {repo.demoUrl ? (
                        <a
                          href={repo.demoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-1 text-xs text-accent-200"
                        >
                          Open Demo
                        </a>
                      ) : null}
                      {repo.repoUrl ? (
                        <a
                          href={repo.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-200"
                        >
                          GitHub Repo
                        </a>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export default function RecruiterDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchParamString = searchParams.toString();
  const urlFilters = useMemo(
    () => buildFiltersFromSearchParams(searchParams),
    [searchParamString, searchParams]
  );
  const [draftFilters, setDraftFilters] = useState(urlFilters);
  const [appliedFilters, setAppliedFilters] = useState(urlFilters);
  const [selectedUsernames, setSelectedUsernames] = useState([]);
  const [savingIds, setSavingIds] = useState({});
  const [savedSearchName, setSavedSearchName] = useState("");
  const [isSavingSearch, setIsSavingSearch] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [templateForm, setTemplateForm] = useState({ id: "", title: "", subject: "", body: "" });
  const [isSubmittingTemplate, setIsSubmittingTemplate] = useState(false);
  const queryClient = useQueryClient();
  const hasPendingFilters = Object.keys(draftFilters).some(
    (key) => draftFilters[key] !== appliedFilters[key]
  );

  const { data: searchResults = [], isLoading, isError } = useRecruiterSearch(appliedFilters);
  const { data: savedCandidates = [], isLoading: isSavedLoading } = useSavedRecruiterCandidates();
  const { data: savedSearches = [] } = useRecruiterSavedSearches();
  const { data: outreachTemplates = [] } = useOutreachTemplates();

  useEffect(() => {
    setDraftFilters(urlFilters);
    setAppliedFilters(urlFilters);
  }, [urlFilters]);

  const comparisonQueries = useQueries({
    queries: selectedUsernames.map((username) => ({
      queryKey: ["public-profile-summary", username],
      queryFn: () => fetchPublicProfileSummary(username),
      retry: false
    }))
  });

  const comparedSummaries = comparisonQueries
    .map((query) => query.data)
    .filter(Boolean);

  const refreshRecruiterData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["recruiter-search"] }),
      queryClient.invalidateQueries({ queryKey: ["recruiter-saved"] }),
      queryClient.invalidateQueries({ queryKey: ["recruiter-saved-searches"] }),
      queryClient.invalidateQueries({ queryKey: ["recruiter-outreach-templates"] })
    ]);
  };

  const setSavingState = (developerId, isSaving) => {
    setSavingIds((current) => ({
      ...current,
      [developerId]: isSaving
    }));
  };

  const handleSave = async (developer, payload) => {
    setSavingState(developer.id, true);

    try {
      await saveRecruiterCandidate(developer.id, payload);
      await refreshRecruiterData();
    } finally {
      setSavingState(developer.id, false);
    }
  };

  const handleRemove = async (developer) => {
    setSavingState(developer.id, true);

    try {
      await removeRecruiterCandidate(developer.id);
      await refreshRecruiterData();
    } finally {
      setSavingState(developer.id, false);
    }
  };

  const handleCompareToggle = (username) => {
    setSelectedUsernames((current) => {
      if (current.includes(username)) {
        return current.filter((item) => item !== username);
      }

      if (current.length >= 3) {
        return current;
      }

      return [...current, username];
    });
  };

  const handleApplyFilters = (event) => {
    event.preventDefault();
    const nextFilters = { ...draftFilters };
    setAppliedFilters(nextFilters);
    setSearchParams(buildSearchParamsFromFilters(nextFilters));
  };

  const handleResetFilters = () => {
    const nextFilters = createDefaultFilters();
    setDraftFilters(nextFilters);
    setAppliedFilters(nextFilters);
    setSearchParams(buildSearchParamsFromFilters(nextFilters));
  };

  const updateDraftFilter = (key, value) => {
    setDraftFilters((current) => ({
      ...current,
      [key]: value
    }));
  };

  const handleSaveCurrentSearch = async () => {
    const name = savedSearchName.trim();

    if (!name) {
      return;
    }

    setIsSavingSearch(true);

    try {
      await createRecruiterSavedSearch({
        name,
        filters: appliedFilters
      });
      setSavedSearchName("");
      await refreshRecruiterData();
    } finally {
      setIsSavingSearch(false);
    }
  };

  const handleApplySavedSearch = (filters) => {
    const nextFilters = { ...createDefaultFilters(), ...filters };
    setDraftFilters(nextFilters);
    setAppliedFilters(nextFilters);
    setSearchParams(buildSearchParamsFromFilters(nextFilters));
  };

  const handleDeleteSavedSearch = async (savedSearchId) => {
    await deleteRecruiterSavedSearch(savedSearchId);
    await refreshRecruiterData();
  };

  const handleExportResults = () => {
    if (!searchResults.length) {
      return;
    }

    setIsExporting(true);

    try {
      downloadCsv(
        "recruiter-search-results.csv",
        [
          [
            "Name",
            "Username",
            "Headline",
            "Availability",
            "Preferred Role",
            "Location",
            "Developer Score",
            "Recruiter Readiness",
            "Live Demos",
            "Portfolio URL",
            "LinkedIn"
          ],
          ...searchResults.map((developer) => [
            developer.name,
            developer.username,
            developer.headline || developer.bio || "",
            developer.availabilityStatus || "",
            developer.preferredRole || developer.metrics.primaryRole || "",
            developer.location || "",
            developer.metrics.developerScore || 0,
            developer.metrics.recruiterReadiness || 0,
            developer.portfolio?.liveDemoCount || 0,
            developer.portfolioUrl || "",
            developer.linkedinUrl || ""
          ])
        ]
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleTemplateFormChange = (key, value) => {
    setTemplateForm((current) => ({
      ...current,
      [key]: value
    }));
  };

  const handleEditTemplate = (template) => {
    setTemplateForm({
      id: template.id,
      title: template.title,
      subject: template.subject || "",
      body: template.body
    });
  };

  const resetTemplateForm = () => {
    setTemplateForm({ id: "", title: "", subject: "", body: "" });
  };

  const handleSubmitTemplate = async () => {
    const payload = {
      title: templateForm.title.trim(),
      subject: templateForm.subject.trim(),
      body: templateForm.body.trim()
    };

    if (!payload.title || !payload.body) {
      return;
    }

    setIsSubmittingTemplate(true);

    try {
      if (templateForm.id) {
        await updateOutreachTemplate(templateForm.id, payload);
      } else {
        await createOutreachTemplate(payload);
      }
      resetTemplateForm();
      await refreshRecruiterData();
    } finally {
      setIsSubmittingTemplate(false);
    }
  };

  const handleDeleteTemplate = async (templateId) => {
    await deleteOutreachTemplate(templateId);
    if (templateForm.id === templateId) {
      resetTemplateForm();
    }
    await refreshRecruiterData();
  };

  return (
    <div className="space-y-6">
      <AuthFlashBanner />

      <Card>
        <h2 className="text-2xl font-semibold text-white">Recruiter Discovery</h2>
        <p className="mt-2 text-slate-400">
          Search developers by score, readiness, stack focus, and real project proof.
        </p>
        <p className="mt-2 text-sm text-slate-500">
          Results update only when you click <span className="text-slate-300">Apply Filters</span>.
        </p>

        <form className="mt-5 space-y-3" onSubmit={handleApplyFilters}>
          <div className="grid gap-3 lg:grid-cols-5">
            <input
              value={draftFilters.q}
              onChange={(event) => updateDraftFilter("q", event.target.value)}
              placeholder="Search name, username, company..."
              className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-accent-500"
            />
            <input
              value={draftFilters.skill}
              onChange={(event) => updateDraftFilter("skill", event.target.value)}
              placeholder="Skill like React, Node.js..."
              className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-accent-500"
            />
            <select
              value={draftFilters.role}
              onChange={(event) => updateDraftFilter("role", event.target.value)}
              className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-accent-500"
            >
              <option value="">Any role</option>
              <option value="Frontend">Frontend</option>
              <option value="Backend">Backend</option>
              <option value="Full Stack">Full Stack</option>
              <option value="Data">Data</option>
              <option value="Developer">Developer</option>
            </select>
            <input
              value={draftFilters.location}
              onChange={(event) => updateDraftFilter("location", event.target.value)}
              placeholder="Location"
              className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-accent-500"
            />
            <select
              value={draftFilters.availability}
              onChange={(event) => updateDraftFilter("availability", event.target.value)}
              className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-accent-500"
            >
              <option value="">Any availability</option>
              <option value="open">Open</option>
              <option value="interviewing">Interviewing</option>
              <option value="not-looking">Not looking</option>
            </select>
          </div>

          <div className="grid gap-3 lg:grid-cols-[1fr_1fr_auto]">
            <label className="space-y-2">
              <span className="text-xs uppercase tracking-[0.2em] text-slate-500">Minimum Score</span>
              <input
                type="range"
                min="0"
                max="100"
                value={draftFilters.minScore}
                onChange={(event) => updateDraftFilter("minScore", Number(event.target.value))}
                className="w-full accent-accent-500"
              />
              <p className="text-sm text-slate-300">{draftFilters.minScore}</p>
            </label>
            <label className="space-y-2">
              <span className="text-xs uppercase tracking-[0.2em] text-slate-500">Minimum Readiness</span>
              <input
                type="range"
                min="0"
                max="100"
                value={draftFilters.minReadiness}
                onChange={(event) => updateDraftFilter("minReadiness", Number(event.target.value))}
                className="w-full accent-accent-500"
              />
              <p className="text-sm text-slate-300">{draftFilters.minReadiness}</p>
            </label>
            <label className="flex items-end">
              <span className="flex w-full items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={draftFilters.hasDemo}
                  onChange={(event) => updateDraftFilter("hasDemo", event.target.checked)}
                  className="h-4 w-4 accent-accent-500"
                />
                Show only developers with live demos
              </span>
            </label>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Button className="sm:min-w-44" type="submit" disabled={!hasPendingFilters}>
              Apply Filters
            </Button>
            <Button variant="secondary" className="sm:min-w-44" type="button" onClick={handleResetFilters}>
              Reset Filters
            </Button>
          </div>
        </form>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">Saved Search Presets</h3>
              <p className="mt-2 text-sm text-slate-400">
                Save high-signal recruiter filters and reopen them instantly later.
              </p>
            </div>
            <Button variant="secondary" onClick={handleExportResults} disabled={isExporting || !searchResults.length}>
              {isExporting ? "Exporting..." : "Export CSV"}
            </Button>
          </div>

          <div className="mt-5 flex flex-col gap-3 md:flex-row">
            <input
              value={savedSearchName}
              onChange={(event) => setSavedSearchName(event.target.value)}
              placeholder="Preset name like React shortlist"
              className="flex-1 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-accent-500"
            />
            <Button onClick={handleSaveCurrentSearch} disabled={isSavingSearch || !savedSearchName.trim()}>
              {isSavingSearch ? "Saving..." : "Save Current Filters"}
            </Button>
          </div>

          <div className="mt-5 space-y-3">
            {savedSearches.length === 0 ? (
              <p className="text-sm text-slate-400">No saved presets yet.</p>
            ) : null}
            {savedSearches.map((savedSearch) => (
              <div key={savedSearch.id} className="rounded-3xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-medium text-white">{savedSearch.name}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-500">
                      Updated {new Date(savedSearch.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={() => handleApplySavedSearch(savedSearch.filters)}>
                      Apply
                    </Button>
                    <Button variant="ghost" onClick={() => handleDeleteSavedSearch(savedSearch.id)}>
                      Delete
                    </Button>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-300">
                  {savedSearch.filters.skill ? <span className="rounded-full bg-white/5 px-3 py-1">Skill {savedSearch.filters.skill}</span> : null}
                  {savedSearch.filters.role ? <span className="rounded-full bg-white/5 px-3 py-1">{savedSearch.filters.role}</span> : null}
                  {savedSearch.filters.location ? <span className="rounded-full bg-white/5 px-3 py-1">{savedSearch.filters.location}</span> : null}
                  {savedSearch.filters.availability ? (
                    <span className="rounded-full bg-white/5 px-3 py-1">Availability {savedSearch.filters.availability}</span>
                  ) : null}
                  {savedSearch.filters.hasDemo ? <span className="rounded-full bg-white/5 px-3 py-1">Live demos only</span> : null}
                  <span className="rounded-full bg-white/5 px-3 py-1">Min score {savedSearch.filters.minScore}</span>
                  <span className="rounded-full bg-white/5 px-3 py-1">Min readiness {savedSearch.filters.minReadiness}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div>
            <h3 className="text-lg font-semibold text-white">Outreach Templates</h3>
            <p className="mt-2 text-sm text-slate-400">
              Keep reusable recruiter messages ready for shortlist, interview, and follow-up outreach.
            </p>
          </div>

          <div className="mt-5 space-y-3">
            <input
              value={templateForm.title}
              onChange={(event) => handleTemplateFormChange("title", event.target.value)}
              placeholder="Template title"
              className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-accent-500"
            />
            <input
              value={templateForm.subject}
              onChange={(event) => handleTemplateFormChange("subject", event.target.value)}
              placeholder="Optional subject"
              className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-accent-500"
            />
            <textarea
              value={templateForm.body}
              onChange={(event) => handleTemplateFormChange("body", event.target.value)}
              rows={5}
              placeholder="Write a reusable recruiter message..."
              className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-accent-500"
            />
            <div className="flex flex-wrap gap-3">
              <Button onClick={handleSubmitTemplate} disabled={isSubmittingTemplate || !templateForm.title.trim() || !templateForm.body.trim()}>
                {isSubmittingTemplate ? "Saving..." : templateForm.id ? "Update Template" : "Create Template"}
              </Button>
              <Button variant="ghost" onClick={resetTemplateForm}>
                Clear
              </Button>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {outreachTemplates.length === 0 ? <p className="text-sm text-slate-400">No outreach templates yet.</p> : null}
            {outreachTemplates.map((template) => (
              <div key={template.id} className="rounded-3xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="font-medium text-white">{template.title}</p>
                    {template.subject ? <p className="mt-1 text-xs text-slate-400">Subject: {template.subject}</p> : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={() => handleEditTemplate(template)}>
                      Use / Edit
                    </Button>
                    <Button variant="ghost" onClick={() => handleDeleteTemplate(template.id)}>
                      Delete
                    </Button>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm text-slate-300">{template.body}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <CandidateComparePanel summaries={comparedSummaries} onClear={() => setSelectedUsernames([])} />

      <Card>
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">Search Results</h3>
            <p className="text-sm text-slate-400">
              {searchResults.length} developers matched your current filters.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 text-xs uppercase tracking-[0.24em] text-slate-500 md:items-end">
            <p>Compare up to 3 candidates</p>
            <p>
              {appliedFilters.hasDemo ? "Live demo filter on" : "All portfolio types"} {appliedFilters.availability ? `| ${appliedFilters.availability}` : ""}
            </p>
          </div>
        </div>

        {isLoading ? <p className="mt-4 text-sm text-slate-400">Loading recruiter search...</p> : null}
        {isError ? <p className="mt-4 text-sm text-rose-300">Could not load recruiter search results.</p> : null}
        {!isLoading && !isError && searchResults.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">No developers matched the current recruiter filters.</p>
        ) : null}

        <div className="mt-5 grid gap-4">
          {searchResults.map((developer) => (
            <DeveloperResultCard
              key={developer.id}
              developer={developer}
              isCompared={selectedUsernames.includes(developer.username)}
              isSaving={Boolean(savingIds[developer.id])}
              onCompareToggle={handleCompareToggle}
              onRemove={handleRemove}
              onSave={handleSave}
            />
          ))}
        </div>
      </Card>

      <Card>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">Saved Pipeline</h3>
            <p className="mt-2 text-sm text-slate-400">
              Review shortlisted candidates, saved notes, and stage movement in a dedicated pipeline view.
            </p>
          </div>
          <Link
            to="/recruiter/pipeline"
            className="inline-flex items-center justify-center rounded-2xl border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/5"
          >
            Open Pipeline
          </Link>
        </div>

        {isSavedLoading ? <p className="mt-4 text-sm text-slate-400">Loading saved candidates...</p> : null}
        {!isSavedLoading && (
          <div className="mt-5 grid gap-4 md:grid-cols-4">
            {[
              [
                "Saved",
                savedCandidates.filter((candidate) => (candidate.savedState?.stage || "saved") === "saved").length
              ],
              [
                "Shortlisted",
                savedCandidates.filter((candidate) => candidate.savedState?.stage === "shortlisted").length
              ],
              [
                "Interview",
                savedCandidates.filter((candidate) => candidate.savedState?.stage === "interview").length
              ],
              ["Total", savedCandidates.length]
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
