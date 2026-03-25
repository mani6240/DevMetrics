import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import { useAuth } from "../hooks/useAuth";
import { registerUser } from "../services/authService";
import { getClientAppUrl } from "../utils/clientUrl";
import { setAuthFlash } from "../utils/authFlash";
import { validateRegisterForm } from "../utils/authValidation";

const initialForm = {
  name: "",
  email: "",
  username: "",
  password: "",
  role: "developer",
  companyName: "",
  designation: ""
};

export default function RegisterPage() {
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  const clientOrigin = getClientAppUrl();
  const { persistAuth } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const providerLabel = form.role === "developer" ? "GitHub" : "Google";
  const providerPath = form.role === "developer" ? "github" : "google";

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleRoleChange = (role) => {
    setError("");
    setFieldErrors({});
    setForm((current) => ({ ...current, role }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const nextFieldErrors = validateRegisterForm(form);
    setFieldErrors(nextFieldErrors);

    if (Object.keys(nextFieldErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const data = await registerUser(form);
      persistAuth(data.token, data.user);
      setAuthFlash({
        title: "Account ready",
        message:
          data.user.role === "recruiter"
            ? "Your recruiter account is active. You can also use Google sign-in later with the same email."
            : "Your developer account is active. Connect GitHub anytime to sync repositories."
      });
      navigate(data.user.role === "recruiter" ? "/recruiter" : "/dashboard", {
        replace: true
      });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to create your account");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-2xl">
        <p className="text-xs uppercase tracking-[0.3em] text-accent-300">Register</p>
        <h1 className="mt-3 text-3xl font-semibold text-white">Create your DevMetrics account</h1>
        <p className="mt-3 text-slate-400">
          Use email and password for any account. Developers can also register with GitHub, while recruiters can continue with Google.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleRoleChange("developer")}
            className={`rounded-2xl border px-4 py-3 text-sm ${
              form.role === "developer"
                ? "border-accent-500/40 bg-accent-500/10 text-white"
                : "border-slate-800 bg-slate-950/70 text-slate-300"
            }`}
          >
            Developer
          </button>
          <button
            type="button"
            onClick={() => handleRoleChange("recruiter")}
            className={`rounded-2xl border px-4 py-3 text-sm ${
              form.role === "recruiter"
                ? "border-accent-500/40 bg-accent-500/10 text-white"
                : "border-slate-800 bg-slate-950/70 text-slate-300"
            }`}
          >
            Recruiter
          </button>
        </div>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-slate-300">Full Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
                placeholder="Enter your full name"
              />
              {fieldErrors.name ? <p className="mt-2 text-sm text-rose-300">{fieldErrors.name}</p> : null}
            </div>
            <div>
              <label className="mb-2 block text-sm text-slate-300">Email</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
                placeholder="Enter your email"
              />
              {fieldErrors.email ? <p className="mt-2 text-sm text-rose-300">{fieldErrors.email}</p> : null}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-slate-300">Username</label>
              <input
                name="username"
                value={form.username}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
                placeholder="Choose a username"
              />
              {fieldErrors.username ? (
                <p className="mt-2 text-sm text-rose-300">{fieldErrors.username}</p>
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
                placeholder="Create a password"
              />
              {fieldErrors.password ? (
                <p className="mt-2 text-sm text-rose-300">{fieldErrors.password}</p>
              ) : null}
            </div>
          </div>

          {form.role === "recruiter" ? (
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-slate-300">Company Name</label>
                <input
                  name="companyName"
                  value={form.companyName}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
                  placeholder="Enter your company"
                />
                {fieldErrors.companyName ? (
                  <p className="mt-2 text-sm text-rose-300">{fieldErrors.companyName}</p>
                ) : null}
              </div>
              <div>
                <label className="mb-2 block text-sm text-slate-300">Designation</label>
                <input
                  name="designation"
                  value={form.designation}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
                  placeholder="Recruiter, Talent Partner..."
                />
                {fieldErrors.designation ? (
                  <p className="mt-2 text-sm text-rose-300">{fieldErrors.designation}</p>
                ) : null}
              </div>
            </div>
          ) : null}

          {error ? <p className="text-sm text-rose-300">{error}</p> : null}

          <Button className="w-full py-3" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Create Account"}
          </Button>
        </form>

        <div className="mt-6">
          <a
            href={`${apiUrl}/auth/${providerPath}?mode=register&role=${form.role}&clientOrigin=${encodeURIComponent(clientOrigin)}`}
            className="block"
          >
            <Button variant="secondary" className="w-full py-3">
              {form.role === "developer" ? "Register with GitHub" : `Continue with ${providerLabel}`}
            </Button>
          </a>
        </div>

        <p className="mt-4 text-center text-sm text-slate-400">
          Already have an account?{" "}
          <Link to="/login" className="text-accent-300 hover:text-accent-200">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
