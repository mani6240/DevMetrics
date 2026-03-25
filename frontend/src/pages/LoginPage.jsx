import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import { useAuth } from "../hooks/useAuth";
import { loginUser } from "../services/authService";
import { getClientAppUrl } from "../utils/clientUrl";
import { setAuthFlash } from "../utils/authFlash";
import { validateLoginForm } from "../utils/authValidation";

export default function LoginPage() {
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  const clientOrigin = getClientAppUrl();
  const { persistAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ emailOrUsername: "", password: "" });
  const [authRole, setAuthRole] = useState("developer");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const providerLabel = authRole === "developer" ? "GitHub" : "Google";
  const providerPath = authRole === "developer" ? "github" : "google";

  const handleChange = (event) => {
    setFieldErrors((current) => ({ ...current, [event.target.name]: "" }));
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const nextFieldErrors = validateLoginForm(form);
    setFieldErrors(nextFieldErrors);

    if (Object.keys(nextFieldErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const data = await loginUser(form);
      persistAuth(data.token, data.user);
      setAuthFlash({
        title: "Welcome back",
        message: `Signed in successfully as ${data.user.role}.`
      });
      const nextPath = location.state?.from?.pathname;
      navigate(nextPath || (data.user.role === "recruiter" ? "/recruiter" : "/dashboard"), {
        replace: true
      });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to sign in");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-lg">
        <p className="text-xs uppercase tracking-[0.3em] text-accent-300">Sign In</p>
        <h1 className="mt-3 text-3xl font-semibold text-white">Access your DevMetrics account</h1>
        <p className="mt-3 text-slate-400">
          Sign in with email and password. Developers can continue with GitHub, and recruiters can continue with Google.
        </p>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Email or Username</label>
            <input
              name="emailOrUsername"
              value={form.emailOrUsername}
              onChange={handleChange}
              className="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
              placeholder="Enter email or username"
            />
            {fieldErrors.emailOrUsername ? (
              <p className="mt-2 text-sm text-rose-300">{fieldErrors.emailOrUsername}</p>
            ) : null}
          </div>
          <div>
            <label className="mb-2 block text-sm text-slate-300">Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              className="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
              placeholder="Enter password"
            />
            {fieldErrors.password ? (
              <p className="mt-2 text-sm text-rose-300">{fieldErrors.password}</p>
            ) : null}
          </div>
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
          <Button className="w-full py-3" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="mt-6">
          <div className="mb-3 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setAuthRole("developer")}
              className={`rounded-2xl border px-4 py-3 text-sm ${
                authRole === "developer"
                  ? "border-accent-500/40 bg-accent-500/10 text-white"
                  : "border-slate-800 bg-slate-950/70 text-slate-300"
              }`}
            >
              Developer
            </button>
            <button
              type="button"
              onClick={() => setAuthRole("recruiter")}
              className={`rounded-2xl border px-4 py-3 text-sm ${
                authRole === "recruiter"
                  ? "border-accent-500/40 bg-accent-500/10 text-white"
                  : "border-slate-800 bg-slate-950/70 text-slate-300"
              }`}
            >
              Recruiter
            </button>
          </div>
          <a
            href={`${apiUrl}/auth/${providerPath}?mode=login&role=${authRole}&clientOrigin=${encodeURIComponent(clientOrigin)}`}
            className="block"
          >
            <Button variant="secondary" className="w-full py-3">
              Continue with {providerLabel}
            </Button>
          </a>
        </div>

        <p className="mt-4 text-center text-sm text-slate-400">
          Need an account?{" "}
          <Link to="/register" className="text-accent-300 hover:text-accent-200">
            Register
          </Link>
        </p>
      </Card>
    </div>
  );
}
