import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import CareerGoalCard from "../components/profile/CareerGoalCard";
import DeveloperProfileCard from "../components/profile/DeveloperProfileCard";
import ImprovementCenterCard from "../components/profile/ImprovementCenterCard";
import ProfileCompletionCard from "../components/profile/ProfileCompletionCard";
import ProfilePictureModal from "../components/profile/ProfilePictureModal";
import ResumeUploadModal from "../components/profile/ResumeUploadModal";
import ResumeATSEvaluator from "../components/profile/ResumeATSEvaluator";
import { useAuth } from "../hooks/useAuth";
import { useProfileSummary } from "../hooks/useProfileSummary";
import { useResume } from "../hooks/useResume";
import { getClientAppUrl } from "../utils/clientUrl";
import { updateCurrentUserProfile, updateCurrentUserVisibility, uploadProfilePicture, deleteProfilePicture } from "../services/userService";

const CAREER_GOAL_OPTIONS = [
  { value: "", label: "Not selected" },
  { value: "frontend", label: "Frontend" },
  { value: "backend", label: "Backend" },
  { value: "full-stack", label: "Full-Stack" },
  { value: "data", label: "Data" },
  { value: "devops", label: "DevOps" },
  { value: "mobile", label: "Mobile" }
];

const TabButton = ({ active, onClick, children }) => (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
        active
          ? "bg-accent-500 text-white"
          : "text-slate-400 hover:bg-slate-800"
      }`}
    >
      {children}
    </button>
  );

export default function ProfilePage() {
  const { updateCurrentUser } = useAuth();
  const queryClient = useQueryClient();
  const { data: summary, isLoading, isError } = useProfileSummary();
  const { uploadResume, getResume, deleteResume, evaluateWithJobDescription, loading: resumeLoading } = useResume();
  const [profileForm, setProfileForm] = useState({
    headline: "",
    availabilityStatus: "",
    careerGoal: "",
    preferredRole: "",
    yearsOfExperience: 0,
    location: "",
    portfolioUrl: "",
    linkedinUrl: "",
    resumeUrl: "",
    bio: ""
  });
  const [visibilityForm, setVisibilityForm] = useState({
    profilePublic: true,
    showRecruiterAccess: true,
    showLeaderboard: true
  });
  const [resume, setResume] = useState(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingVisibility, setIsSavingVisibility] = useState(false);
  const [isLoadingProfilePicture, setIsLoadingProfilePicture] = useState(false);
  const [isProfilePictureModalOpen, setIsProfilePictureModalOpen] = useState(false);
  const [profileSaveMessage, setProfileSaveMessage] = useState({ text: "", error: false });
  const [visibilitySaveMessage, setVisibilitySaveMessage] = useState({ text: "", error: false });
  const [isResumeUploadModalOpen, setIsResumeUploadModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [copyButtonLabel, setCopyButtonLabel] = useState("Copy Link");

  const metrics = summary?.metrics || {};
  const topSkills = summary?.topSkills || [];
  const featuredRepositories = summary?.featuredRepositories || [];
  const profileCompletion = summary?.profileCompletion || {};
  const careerGoalGuidance = summary?.careerGoalGuidance || {};
  const improvementCenter = summary?.improvementCenter || {};
  
  useEffect(() => {
    if (summary?.user) {
      setProfileForm({
        headline: summary.user.headline || "",
        availabilityStatus: summary.user.availabilityStatus || "",
        careerGoal: summary.user.careerGoal || "",
        preferredRole: summary.user.preferredRole || "",
        yearsOfExperience: summary.user.yearsOfExperience || 0,
        location: summary.user.location || "",
        portfolioUrl: summary.user.portfolioUrl || "",
        linkedinUrl: summary.user.linkedinUrl || "",
        resumeUrl: summary.user.resumeUrl || "",
        bio: summary.user.bio || ""
      });
      setVisibilityForm({
        profilePublic: summary.user.visibility?.profilePublic ?? true,
        showRecruiterAccess: summary.user.visibility?.showRecruiterAccess ?? true,
        showLeaderboard: summary.user.visibility?.showLeaderboard ?? true
      });
      loadResume();
    }
  }, [summary]);

  const loadResume = async () => {
    try {
      const resumeData = await getResume();
      setResume(resumeData);
    } catch (error) {
      console.error("Failed to load resume:", error);
    }
  };

  const handleResumeUpload = async (formData) => {
    try {
      const result = await uploadResume(formData);
      setResume(result.resume);
      await loadResume();
    } catch (error) {
      throw error;
    }
  };

  const handleResumeDelete = async () => {
    try {
      await deleteResume();
      setResume(null);
    } catch (error) {
      throw error;
    }
  };

  const handleResumeEvaluate = async (jobDescription) => {
    try {
      const result = await evaluateWithJobDescription(jobDescription);
      await loadResume();
      return result;
    } catch (error) {
      throw error;
    }
  };

  const handleProfilePictureUpload = async (formData) => {
    try {
      setIsLoadingProfilePicture(true);
      const result = await uploadProfilePicture(formData);
      await refreshProfile({ ...summary.user, avatarUrl: result.avatarUrl });
    } catch (error) {
      throw error;
    } finally {
      setIsLoadingProfilePicture(false);
    }
  };

  const handleProfilePictureDelete = async () => {
    try {
      setIsLoadingProfilePicture(true);
      await deleteProfilePicture();
      await refreshProfile({ ...summary.user, avatarUrl: "" });
    } catch (error) {
      throw error;
    } finally {
      setIsLoadingProfilePicture(false);
    }
  };
  
  const handleProfileFieldChange = (key, value) => {
    setProfileForm((current) => ({ ...current, [key]: value }));
  };

  const handleVisibilityChange = (key, value) => {
    setVisibilityForm((current) => ({ ...current, [key]: value }));
  };

  const refreshProfile = async (nextUser = null) => {
    if (nextUser) {
      updateCurrentUser(nextUser);
    }
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["profile-summary"] }),
      queryClient.invalidateQueries({ queryKey: ["public-profile-summary", summary.user.username] }),
      queryClient.invalidateQueries({ queryKey: ["leaderboard"] })
    ]);
  };

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    try {
      const updatedUser = await updateCurrentUserProfile({
        ...profileForm,
        yearsOfExperience: Number(profileForm.yearsOfExperience) || 0
      });
      await refreshProfile(updatedUser);
      setProfileSaveMessage({ text: "Profile saved successfully!", error: false });
    } catch (err) {
      setProfileSaveMessage({ text: err.response?.data?.message || "Failed to save profile.", error: true });
    } finally {
      setIsSavingProfile(false);
      setTimeout(() => setProfileSaveMessage({ text: "", error: false }), 4000);
    }
  };

  const handleSaveVisibility = async () => {
    setIsSavingVisibility(true);
    try {
      const updatedUser = await updateCurrentUserVisibility(visibilityForm);
      await refreshProfile(updatedUser);
      setVisibilitySaveMessage({ text: "Visibility settings updated!", error: false });
    } catch (err) {
      setVisibilitySaveMessage({ text: err.response?.data?.message || "Failed to save visibility.", error: true });
    } finally {
      setIsSavingVisibility(false);
      setTimeout(() => setVisibilitySaveMessage({ text: "", error: false }), 4000);
    }
  };

  const publicProfileUrl =
    summary?.user?.username && typeof window !== "undefined"
      ? new URL(`u/${summary.user.username}`, getClientAppUrl()).toString()
      : summary?.user?.username
        ? `/u/${summary.user.username}`
        : "";
  const isPublicProfileLive = summary?.user?.visibility?.profilePublic !== false;

  const handleCopyPublicLink = async () => {
    if (!isPublicProfileLive || !publicProfileUrl) return;
    try {
      await navigator.clipboard.writeText(publicProfileUrl);
      setCopyButtonLabel("Copied");
      setTimeout(() => setCopyButtonLabel("Copy Link"), 1800);
    } catch (error) {
      setCopyButtonLabel("Copy failed");
      setTimeout(() => setCopyButtonLabel("Copy Link"), 1800);
    }
  };

  const handleExportPdf = () => {
    if (!isPublicProfileLive || !publicProfileUrl || typeof window === "undefined") return;
    window.open(`${publicProfileUrl}?print=1`, "_blank", "noopener,noreferrer");
  };

  if (isLoading) return <p className="text-sm text-slate-400">Loading profile summary...</p>;
  if (isError || !summary) return <p className="text-sm text-rose-300">Could not load profile summary.</p>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-white">Your Profile</h1>
        <p className="mt-2 text-slate-400">Craft your professional developer identity. Showcase your skills, experience, and work to recruiters.</p>
      </div>
  
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-4">
        <TabButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')}>Overview</TabButton>
        <TabButton active={activeTab === 'editor'} onClick={() => setActiveTab('editor')}>Profile Editor</TabButton>
        <TabButton active={activeTab === 'skills'} onClick={() => setActiveTab('skills')}>Skills & Repos</TabButton>
        <TabButton active={activeTab === 'resume'} onClick={() => setActiveTab('resume')}>Resume</TabButton>
        <TabButton active={activeTab === 'settings'} onClick={() => setActiveTab('settings')}>Settings</TabButton>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <DeveloperProfileCard 
            summary={summary} 
            onEditProfilePicture={() => setIsProfilePictureModalOpen(true)}
            isOwnProfile={true}
          />
          <ProfileCompletionCard profileCompletion={profileCompletion} />
          <CareerGoalCard careerGoalGuidance={careerGoalGuidance} />
          <ImprovementCenterCard improvementCenter={improvementCenter} />
          <Card>
            <h3 className="text-lg font-semibold text-white">Recruiter Readiness</h3>
            <p className="mt-3 text-4xl font-semibold text-accent-300">{metrics.recruiterReadiness ?? 0}%</p>
            <p className="mt-2 text-sm text-slate-400">Calculated from real repository quality, documentation coverage, and top skill evidence.</p>
          </Card>
        </div>
      )}

      {activeTab !== 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {activeTab === 'editor' && (
              <Card>
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-2xl font-bold text-white">Recruiter-Facing Profile</h3>
                    <p className="mt-3 text-slate-400">
                      Add professional details recruiters expect: availability status, role preference, and external proof links to showcase your full potential.
                    </p>
                  </div>
                  <Button onClick={handleSaveProfile} disabled={isSavingProfile} className="flex-shrink-0 whitespace-nowrap">
                    {isSavingProfile ? "Saving..." : "Save Profile"}
                  </Button>
                </div>

                {profileSaveMessage.text && (
                  <div className={`my-4 rounded-lg p-3 text-sm ${profileSaveMessage.error ? 'bg-rose-500/10 text-rose-300' : 'bg-emerald-500/10 text-emerald-300'}`}>
                    {profileSaveMessage.text}
                  </div>
                )}

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <label className="block md:col-span-2">
                    <span className="text-xs uppercase tracking-[0.2em] text-slate-500">Headline</span>
                    <input
                      value={profileForm.headline}
                      onChange={(event) => handleProfileFieldChange("headline", event.target.value)}
                      className="mt-2 w-full rounded-md border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-200 outline-none transition focus:border-accent-500"
                      placeholder="Full-stack developer with a passion for building great products."
                    />
                  </label>
                  {/* Other form fields go here */}
                </div>
              </Card>
            )}

            {activeTab === 'skills' && (
              <div className="space-y-6">
                  <Card>
                  <h3 className="text-lg font-semibold text-white">Actual Skill Breakdown</h3>
                  <p className="text-sm text-slate-400">Derived from detected repo technologies and GitHub language data.</p>
                  <div className="mt-5 space-y-4">
                      {topSkills.map((skill) => (
                      <div key={skill.name} className="p-4 border border-slate-800 rounded-lg">
                          <div className="flex items-center justify-between">
                          <p className="font-medium text-white">{skill.name}</p>
                          <p className="text-lg font-semibold text-accent-300">{skill.level}%</p>
                          </div>
                          <div className="mt-2 h-2 rounded-full bg-slate-700 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-accent-500 to-emerald-400" style={{ width: `${skill.level}%` }} />
                          </div>
                      </div>
                      ))}
                  </div>
                  </Card>
                  <Card>
                  <h3 className="text-lg font-semibold text-white">Featured Repositories</h3>
                  <div className="mt-4 space-y-4">
                      {featuredRepositories.map((repo) => (
                      <div key={repo.id} className="p-4 border border-slate-800 rounded-lg">
                          <div className="flex items-start justify-between">
                          <div>
                              <p className="font-medium text-white">{repo.name}</p>
                              <p className="mt-1 text-sm text-slate-400">{repo.description || "No description provided."}</p>
                          </div>
                          <p className="text-sm font-semibold text-accent-300">{repo.qualityScore}%</p>
                          </div>
                      </div>
                      ))}
                  </div>
                  </Card>
              </div>
            )}

            {activeTab === 'resume' && (
              <div className="space-y-6">
                  <Card>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                      <h3 className="text-lg font-semibold text-white">Resume & ATS Evaluation</h3>
                      <p className="mt-1 text-sm text-slate-400">
                          {resume ? "✓ Resume uploaded - Get ATS evaluation insights" : "Upload your resume for ATS scoring"}
                      </p>
                      </div>
                      <Button onClick={() => setIsResumeUploadModalOpen(true)}>
                      {resume ? "Update Resume" : "Upload Resume"}
                      </Button>
                  </div>
                  </Card>
                  {resume && (
                  <ResumeATSEvaluator
                      onEvaluate={handleResumeEvaluate}
                      isLoading={resumeLoading}
                  />
                  )}
              </div>
            )}

            {activeTab === 'settings' && (
              <Card>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                      <h3 className="text-lg font-semibold text-white">Visibility Controls</h3>
                      <p className="mt-2 text-sm text-slate-400">
                      Decide where recruiters can discover you and how public your profile should be.
                      </p>
                  </div>
                  <Button variant="secondary" onClick={handleSaveVisibility} disabled={isSavingVisibility}>
                      {isSavingVisibility ? "Saving..." : "Save Visibility"}
                  </Button>
                  </div>
      
                  {visibilitySaveMessage.text && (
                  <div className={`mt-4 rounded-lg p-3 text-sm ${visibilitySaveMessage.error ? 'bg-rose-500/10 text-rose-300' : 'bg-emerald-500/10 text-emerald-300'}`}>
                      {visibilitySaveMessage.text}
                  </div>
                  )}
      
                  <div className="mt-5 space-y-3 text-sm text-slate-300">
                  <label className="flex items-center gap-3 p-4 border border-slate-800 rounded-lg">
                      <input
                      type="checkbox"
                      checked={visibilityForm.profilePublic}
                      onChange={(event) => handleVisibilityChange("profilePublic", event.target.checked)}
                      className="h-4 w-4 accent-accent-500"
                      />
                      Public profile
                  </label>
                  <label className="flex items-center gap-3 p-4 border border-slate-800 rounded-lg">
                      <input
                      type="checkbox"
                      checked={visibilityForm.showRecruiterAccess}
                      onChange={(event) => handleVisibilityChange("showRecruiterAccess", event.target.checked)}
                      className="h-4 w-4 accent-accent-500"
                      />
                      Show in recruiter discovery
                  </label>
                  <label className="flex items-center gap-3 p-4 border border-slate-800 rounded-lg">
                      <input
                      type="checkbox"
                      checked={visibilityForm.showLeaderboard}
                      onChange={(event) => handleVisibilityChange("showLeaderboard", event.target.checked)}
                      className="h-4 w-4 accent-accent-500"
                      />
                      Show in leaderboard
                  </label>
                  </div>
              </Card>
            )}
          </div>
          
          <div className="lg:col-span-1 space-y-6">
              <Card>
                  <div className="flex-1">
                      <p className="text-xs font-semibold uppercase tracking-widest text-accent-400">🔗 Public Profile</p>
                      <h3 className="mt-3 text-xl font-bold text-white">Share your profile</h3>
                      <p className="mt-3 text-slate-300">
                      Your public profile is perfect for recruiters and collaborators.
                      </p>
                  </div>
                  <div className="mt-6 space-y-4">
                      <div className="p-3 border border-slate-700 rounded-lg">
                      <p className="break-all font-mono text-sm text-slate-300">{publicProfileUrl || "URL unavailable"}</p>
                      </div>
                      <div className="flex flex-wrap gap-3">
                      <Button onClick={handleCopyPublicLink} disabled={!isPublicProfileLive}>
                          {copyButtonLabel}
                      </Button>
                      <Button variant="secondary" onClick={handleExportPdf} disabled={!isPublicProfileLive}>
                          Export PDF
                      </Button>
                      </div>
                  </div>
              </Card>
          </div>
        </div>
      )}
  
      <ProfilePictureModal
        isOpen={isProfilePictureModalOpen}
        onClose={() => setIsProfilePictureModalOpen(false)}
        onUpload={handleProfilePictureUpload}
        onDelete={handleProfilePictureDelete}
        isLoading={isLoadingProfilePicture}
        currentAvatarUrl={summary?.user?.avatarUrl}
      />
  
      <ResumeUploadModal
        isOpen={isResumeUploadModalOpen}
        onClose={() => setIsResumeUploadModalOpen(false)}
        onUpload={handleResumeUpload}
        onDelete={handleResumeDelete}
        isLoading={resumeLoading}
        hasResume={!!resume}
      />
    </div>
  );
}
