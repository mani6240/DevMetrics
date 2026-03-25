import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicOnlyRoute from "./components/auth/PublicOnlyRoute";
import AppShell from "./components/layout/AppShell";
import AuthCallbackPage from "./pages/AuthCallbackPage";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import ProfilePage from "./pages/ProfilePage";
import RepositoriesPage from "./pages/RepositoriesPage";
import RepositoryDetailPage from "./pages/RepositoryDetailPage";
import SkillTimelinePage from "./pages/SkillTimelinePage";
import QualityAnalysisPage from "./pages/QualityAnalysisPage";
import LeaderboardPage from "./pages/LeaderboardPage";
import RecruiterDashboardPage from "./pages/RecruiterDashboardPage";
import RecruiterDeveloperViewPage from "./pages/RecruiterDeveloperViewPage";
import RecruiterPipelinePage from "./pages/RecruiterPipelinePage";
import InboxPage from "./pages/InboxPage";
import NotificationsPage from "./pages/NotificationsPage";
import MessagesPage from "./pages/MessagesPage";
import PublicProfilePage from "./pages/PublicProfilePage";
import SettingsPage from "./pages/SettingsPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/u/:username" element={<PublicProfilePage />} />
      <Route path="/auth/callback" element={<AuthCallbackPage />} />
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<ProtectedRoute roles={["developer"]} />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/repositories" element={<RepositoriesPage />} />
          <Route path="/repositories/:repoId" element={<RepositoryDetailPage />} />
          <Route path="/skill-timeline" element={<SkillTimelinePage />} />
          <Route path="/quality-analysis" element={<QualityAnalysisPage />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/leaderboard/:developerId" element={<RecruiterDeveloperViewPage />} />
          <Route path="/inbox" element={<InboxPage />} />
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute roles={["recruiter"]} />}>
        <Route element={<AppShell />}>
          <Route path="/recruiter" element={<RecruiterDashboardPage />} />
          <Route path="/recruiter/pipeline" element={<RecruiterPipelinePage />} />
          <Route path="/recruiter/developers/:developerId" element={<RecruiterDeveloperViewPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
