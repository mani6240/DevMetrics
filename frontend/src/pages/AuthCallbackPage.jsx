import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Card from "../components/common/Card";
import { useAuth } from "../hooks/useAuth";
import apiClient from "../services/apiClient";
import { setAuthFlash } from "../utils/authFlash";

export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { persistAuth } = useAuth();
  const [error, setError] = useState("");

  useEffect(() => {
    const completeAuth = async () => {
      const callbackError = searchParams.get("error");
      const mode = searchParams.get("mode");
      const provider = searchParams.get("provider") || "oauth";
      const linked = searchParams.get("linked") === "true";

      if (callbackError) {
        setError(callbackError);
        return;
      }

      const token = searchParams.get("token");
      const role = searchParams.get("role");

      if (!token) {
        setError(
          `Missing authentication token from ${
            provider === "google" ? "Google" : provider === "github" ? "GitHub" : "OAuth"
          } callback.`
        );
        return;
      }

      try {
        const { data } = await apiClient.get("/auth/me", {
          headers: { Authorization: `Bearer ${token}` }
        });
        persistAuth(token, data.data);
        const isNew = searchParams.get("isNew") === "true";
        setAuthFlash({
          title:
            linked || mode === "connect"
              ? `${provider === "github" ? "GitHub" : "Account"} connected`
              : mode === "register" || isNew
                ? `${provider === "google" ? "Google" : provider === "github" ? "GitHub" : "OAuth"} account linked`
                : `${provider === "google" ? "Google" : provider === "github" ? "GitHub" : "OAuth"} sign-in complete`,
          message:
            linked || mode === "connect"
              ? data.data.role === "developer"
                ? "Your GitHub account is linked and repository analytics are now available."
                : "Your account is linked and ready for future sign-ins."
              : mode === "register" || isNew
              ? `Your ${data.data.role} account is now active.`
              : `Welcome back, ${data.data.name || data.data.username}.`
        });
        navigate(
          linked || mode === "connect" ? "/settings" : role === "recruiter" ? "/recruiter" : "/dashboard",
          { replace: true }
        );
      } catch {
        setError("Failed to complete sign in. Please try again.");
      }
    };

    completeAuth();
  }, [navigate, persistAuth, searchParams]);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-lg">
        {error ? (
          <>
            <h1 className="text-2xl font-semibold text-white">Authentication failed</h1>
            <p className="mt-3 text-slate-400">{error}</p>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-semibold text-white">Finalizing your sign in</h1>
            <p className="mt-3 text-slate-400">
              DevMetrics is validating your sign-in session and loading your account.
            </p>
          </>
        )}
      </Card>
    </div>
  );
}
