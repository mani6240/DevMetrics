import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function PublicOnlyRoute() {
  const { isAuthenticated, isBootstrapping, user } = useAuth();

  if (isBootstrapping) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-300">
        Loading DevMetrics...
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={user?.role === "recruiter" ? "/recruiter" : "/dashboard"} replace />;
  }

  return <Outlet />;
}
