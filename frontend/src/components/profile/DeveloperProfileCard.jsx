import clsx from "clsx";
import { MapPin, Briefcase, Zap, TrendingUp, ExternalLink, Linkedin, FileText, Globe, Edit } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import Card from "../common/Card";

export default function DeveloperProfileCard({ summary, className, onEditProfilePicture, isOwnProfile }) {
  const { user } = useAuth();
  const profileUser = summary?.user || user;
  const metrics = summary?.metrics || {};
  const topSkills = summary?.topSkills || [];
  const displayName = profileUser?.name || profileUser?.username || "DevMetrics User";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const getAvailabilityColor = (status) => {
    switch (status) {
      case "open":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
      case "interviewing":
        return "bg-sky-500/20 text-sky-300 border-sky-500/30";
      case "not-looking":
        return "bg-slate-500/20 text-slate-300 border-slate-500/30";
      default:
        return "bg-slate-700/30 text-slate-300 border-slate-700";
    }
  };

  const getStrengthColor = (strength) => {
    if (strength >= 80) return "text-emerald-300";
    if (strength >= 60) return "text-sky-300";
    if (strength >= 40) return "text-amber-300";
    return "text-slate-300";
  };

  const getSkillLevelColor = (level) => {
    if (level >= 80) return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
    if (level >= 60) return "bg-sky-500/20 text-sky-300 border-sky-500/30";
    if (level >= 40) return "bg-amber-500/20 text-amber-300 border-amber-500/30";
    return "bg-slate-700/30 text-slate-300 border-slate-700";
  };

  const profileStrength = metrics.profileStrength ?? 0;

  return (
    <Card className={clsx("relative overflow-hidden", className)}>
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900/50 via-slate-900/30 to-accent-500/5" />

      <div className="relative space-y-6">
        {/* Header Section */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          {/* Avatar and Basic Info */}
          <div className="flex gap-4 lg:items-start">
            <div className="relative flex-shrink-0">
              {profileUser?.avatarUrl ? (
                <img
                  src={profileUser.avatarUrl}
                  alt={displayName}
                  className="h-32 w-32 rounded-3xl object-cover shadow-xl"
                />
              ) : (
                <div className="relative flex h-32 w-32 items-center justify-center rounded-3xl bg-gradient-to-br from-accent-500 to-accent-600 text-4xl font-bold text-white shadow-xl">
                  {initials}
                  <div className="absolute inset-0 rounded-3xl bg-gradient-to-t from-black/20 to-transparent" />
                </div>
              )}
              {isOwnProfile && (
                <button
                  onClick={onEditProfilePicture}
                  className="absolute bottom-0 right-0 rounded-full bg-accent-500 p-2 text-white shadow-lg transition hover:bg-accent-600"
                  title="Edit profile picture"
                >
                  <Edit size={16} />
                </button>
              )}
            </div>
            <div className="flex-1 pt-2">
              <div className="inline-block">
                <p className="text-xs font-semibold uppercase tracking-widest text-accent-400">Developer Profile</p>
              </div>
              <h2 className="mt-2 text-4xl font-bold text-white">{displayName}</h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
                {profileUser?.headline ||
                  profileUser?.bio ||
                  "GitHub-synced skill profile built from repository technologies, quality signals, and recent activity."}
              </p>

              {/* Quick Status Badges */}
              <div className="mt-4 flex flex-wrap gap-2">
                {profileUser?.availabilityStatus && (
                  <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${getAvailabilityColor(profileUser.availabilityStatus)}`}>
                    <Zap size={12} />
                    {profileUser.availabilityStatus === "open"
                      ? "Open to Work"
                      : profileUser.availabilityStatus === "interviewing"
                        ? "Interviewing"
                        : "Not Looking"}
                  </span>
                )}
                {profileUser?.careerGoal && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-1.5 text-xs font-medium text-accent-300">
                    <TrendingUp size={12} />
                    {profileUser.careerGoal.charAt(0).toUpperCase() + profileUser.careerGoal.slice(1)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Primary Role Card */}
          <div className="rounded-3xl border border-accent-500/30 bg-gradient-to-br from-accent-500/10 to-accent-400/5 px-6 py-4 backdrop-blur-sm lg:min-w-max">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Primary Role</p>
            <p className="mt-2 text-2xl font-bold text-accent-400">{metrics.primaryRole || "Developer"}</p>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Location */}
          <div className="group rounded-2xl border border-slate-700/50 bg-slate-800/30 p-4 transition hover:border-slate-600 hover:bg-slate-800/50">
            <div className="flex items-center gap-2">
              <MapPin size={16} className="text-slate-400" />
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Location</p>
            </div>
            <p className="mt-3 text-lg font-semibold text-white">{profileUser?.location || "—"}</p>
          </div>

          {/* Experience */}
          <div className="group rounded-2xl border border-slate-700/50 bg-slate-800/30 p-4 transition hover:border-slate-600 hover:bg-slate-800/50">
            <div className="flex items-center gap-2">
              <Briefcase size={16} className="text-slate-400" />
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Experience</p>
            </div>
            <p className="mt-3 text-lg font-semibold text-white">
              {profileUser?.yearsOfExperience ? `${profileUser.yearsOfExperience} ${profileUser.yearsOfExperience === 1 ? "year" : "years"}` : "—"}
            </p>
          </div>

          {/* Profile Strength */}
          <div className="rounded-2xl border border-slate-700/50 bg-slate-800/30 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap size={16} className="text-slate-400" />
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Profile Strength</p>
              </div>
              <p className={`text-sm font-bold ${getStrengthColor(profileStrength)}`}>{profileStrength}%</p>
            </div>
            <div className="mt-3 h-2 w-full rounded-full bg-slate-700">
              <div
                className={`h-full rounded-full transition-all ${
                  profileStrength >= 80
                    ? "bg-emerald-500"
                    : profileStrength >= 60
                      ? "bg-sky-500"
                      : profileStrength >= 40
                        ? "bg-amber-500"
                        : "bg-slate-500"
                }`}
                style={{ width: `${profileStrength}%` }}
              />
            </div>
          </div>

          {/* Skill Status */}
          <div className="group rounded-2xl border border-slate-700/50 bg-slate-800/30 p-4 transition hover:border-slate-600 hover:bg-slate-800/50">
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-slate-400" />
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Skill Status</p>
            </div>
            <p className="mt-3 text-lg font-semibold text-white">{metrics.skillStatus || "Foundational"}</p>
          </div>
        </div>

        {/* Top Skills */}
        {topSkills.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Top Skills</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {topSkills.slice(0, 6).map((skill) => (
                <div
                  key={skill.name}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${getSkillLevelColor(skill.level)}`}
                >
                  <span>{skill.name}</span>
                  <span className="text-xs font-bold opacity-75">{skill.level}%</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* External Links */}
        {(profileUser?.portfolioUrl || profileUser?.linkedinUrl || profileUser?.resumeUrl) && (
          <div className="border-t border-slate-700/50 pt-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">External Links</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {profileUser?.portfolioUrl && (
                <a
                  href={profileUser.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-accent-500/50 hover:bg-slate-800"
                >
                  <Globe size={16} />
                  Portfolio
                  <ExternalLink size={14} />
                </a>
              )}
              {profileUser?.linkedinUrl && (
                <a
                  href={profileUser.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-blue-500/50 hover:bg-slate-800"
                >
                  <Linkedin size={16} />
                  LinkedIn
                  <ExternalLink size={14} />
                </a>
              )}
              {profileUser?.resumeUrl && (
                <a
                  href={profileUser.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-emerald-500/50 hover:bg-slate-800"
                >
                  <FileText size={16} />
                  Resume
                  <ExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
