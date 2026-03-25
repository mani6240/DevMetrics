import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import DeveloperResultCard from "../components/recruiter/DeveloperResultCard";
import { useSavedRecruiterCandidates } from "../hooks/useRecruiterTalent";
import { removeRecruiterCandidate, saveRecruiterCandidate } from "../services/recruiterService";
import { downloadCsv } from "../utils/csv";

const STAGE_FILTERS = [
  { value: "all", label: "All stages" },
  { value: "saved", label: "Saved" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "archived", label: "Archived" }
];

export default function RecruiterPipelinePage() {
  const [stageFilter, setStageFilter] = useState("all");
  const [savingIds, setSavingIds] = useState({});
  const [isExporting, setIsExporting] = useState(false);
  const queryClient = useQueryClient();
  const { data: savedCandidates = [], isLoading, isError } = useSavedRecruiterCandidates();

  const visibleCandidates = useMemo(() => {
    if (stageFilter === "all") {
      return savedCandidates;
    }

    return savedCandidates.filter((candidate) => candidate.savedState?.stage === stageFilter);
  }, [savedCandidates, stageFilter]);

  const stageCounts = useMemo(
    () =>
      savedCandidates.reduce(
        (counts, candidate) => {
          const stage = candidate.savedState?.stage || "saved";
          counts.total += 1;
          counts[stage] = (counts[stage] || 0) + 1;
          return counts;
        },
        {
          total: 0,
          saved: 0,
          shortlisted: 0,
          interview: 0,
          offer: 0,
          archived: 0
        }
      ),
    [savedCandidates]
  );

  const refreshRecruiterData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["recruiter-search"] }),
      queryClient.invalidateQueries({ queryKey: ["recruiter-saved"] })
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

  const handleExportPipeline = () => {
    if (!visibleCandidates.length) {
      return;
    }

    setIsExporting(true);

    try {
      downloadCsv(
        "saved-pipeline.csv",
        [
          ["Name", "Username", "Stage", "Headline", "Availability", "Score", "Readiness", "Location", "Note"],
          ...visibleCandidates.map((developer) => [
            developer.name,
            developer.username,
            developer.savedState?.stage || "saved",
            developer.headline || developer.bio || "",
            developer.availabilityStatus || "",
            developer.metrics.developerScore || 0,
            developer.metrics.recruiterReadiness || 0,
            developer.location || "",
            developer.savedState?.note || ""
          ])
        ]
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-white">Saved Pipeline</h2>
            <p className="mt-2 text-slate-400">
              Manage saved developers, update stages, and revisit recruiter notes in one place.
            </p>
          </div>
          <div className="w-full max-w-xs">
            <label className="block">
              <span className="text-xs uppercase tracking-[0.2em] text-slate-500">Filter by stage</span>
              <select
                value={stageFilter}
                onChange={(event) => setStageFilter(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-slate-200 outline-none transition focus:border-accent-500"
              >
                {STAGE_FILTERS.map((stage) => (
                  <option key={stage.value} value={stage.value}>
                    {stage.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3 xl:grid-cols-6">
          {[
            ["Total", stageCounts.total],
            ["Saved", stageCounts.saved],
            ["Shortlisted", stageCounts.shortlisted],
            ["Interview", stageCounts.interview],
            ["Offer", stageCounts.offer],
            ["Archived", stageCounts.archived]
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</p>
              <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">Candidates</h3>
            <p className="text-sm text-slate-400">
              {visibleCandidates.length} developers in the current pipeline view.
            </p>
          </div>
          <Button variant="secondary" onClick={handleExportPipeline} disabled={isExporting || !visibleCandidates.length}>
            {isExporting ? "Exporting..." : "Export CSV"}
          </Button>
        </div>

        {isLoading ? <p className="mt-4 text-sm text-slate-400">Loading saved candidates...</p> : null}
        {isError ? <p className="mt-4 text-sm text-rose-300">Could not load saved candidates.</p> : null}
        {!isLoading && !isError && visibleCandidates.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">No developers found for the selected pipeline stage.</p>
        ) : null}

        <div className="mt-5 grid gap-4">
          {visibleCandidates.map((developer) => (
            <DeveloperResultCard
              key={developer.id}
              developer={developer}
              isSaving={Boolean(savingIds[developer.id])}
              onRemove={handleRemove}
              onSave={handleSave}
              showCompareAction={false}
              showSavedNote
            />
          ))}
        </div>
      </Card>
    </div>
  );
}
