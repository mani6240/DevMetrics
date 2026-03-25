import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { createGithubConnectUrl } from "../services/authService";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import PrivacySettingsCard from "../components/layout/PrivacySettingsCard";
import RepositoryVisibilityManager from "../components/layout/RepositoryVisibilityManager";

export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectError, setConnectError] = useState("");
  const isGithubConnected = Boolean(user?.authProviders?.github);
  const isGoogleConnected = Boolean(user?.authProviders?.google);
  const hasLocalLogin = Boolean(user?.authProviders?.local);
  const isDeveloper = user?.role === "developer";
  const lastSyncLabel = user?.lastGithubSyncAt
    ? new Date(user.lastGithubSyncAt).toLocaleString()
    : "Not synced yet";

  const handleConnectGithub = async () => {
    setConnectError("");
    setIsConnecting(true);

    try {
      const url = await createGithubConnectUrl();
      window.location.assign(url);
    } catch (error) {
      setConnectError(error.response?.data?.message || "Unable to start GitHub connection.");
      setIsConnecting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 mt-2">Manage your account, privacy, and connected services</p>
      </div>

      {/* Privacy Settings */}
      {isDeveloper && (
        <div className="grid gap-6">
          <PrivacySettingsCard user={user} onUpdate={setUser} />
        </div>
      )}

      {/* Repository Management */}
      {isDeveloper && (
        <div className="grid gap-6">
          <RepositoryVisibilityManager />
        </div>
      )}

      {/* Connection Settings */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="text-lg font-semibold text-white">
            {isDeveloper ? "GitHub Connection" : "Recruiter Sign-In"}
          </h3>
          {isDeveloper ? (
            <>
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <p>Connection: {isGithubConnected ? "Connected" : "Not connected"}</p>
                <p>Repository sync: {isGithubConnected ? "Available" : "Unavailable until you connect GitHub"}</p>
                <p>Last sync: {lastSyncLabel}</p>
                <p>
                  Connect GitHub to import repositories, project signals, and skill evidence into DevMetrics.
                </p>
              </div>
              {connectError ? <p className="mt-4 text-sm text-rose-300">{connectError}</p> : null}
              <div className="mt-6">
                <Button
                  variant={isGithubConnected ? "secondary" : "primary"}
                  className="w-full py-3"
                  disabled={isConnecting}
                  onClick={handleConnectGithub}
                >
                  {isConnecting
                    ? "Opening GitHub..."
                    : isGithubConnected
                      ? "Reconnect GitHub"
                      : "Connect GitHub"}
                </Button>
              </div>
            </>
          ) : (
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              <p>Email and password: {hasLocalLogin ? "Enabled" : "Not enabled"}</p>
              <p>Google sign-in: {isGoogleConnected ? "Connected" : "Available"}</p>
              <p>Repository sync: Not required for recruiter accounts</p>
              <p>
                Recruiters sign in with email and password or Google. GitHub is only used by developer accounts for repository analytics.
              </p>
              <p>
                {!isGoogleConnected
                  ? "To link Google to this recruiter account, sign in once with Continue with Google using the same recruiter email."
                  : "Your recruiter account can already be accessed with Google using the same email."}
              </p>
            </div>
          )}
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-white">Account Security</h3>
          <div className="mt-4 space-y-3 text-sm text-slate-300">
            <p>Two-factor authentication: Not yet available</p>
            <p>Session management: Coming soon</p>
            <p>Connected apps: You can manage connected apps here</p>
          </div>
          <div className="mt-6">
            <Button variant="secondary" className="w-full py-3" disabled>
              Configure Security
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
