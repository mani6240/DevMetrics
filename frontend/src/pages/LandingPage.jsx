import { Link } from "react-router-dom";
import Button from "../components/common/Button";
import Card from "../components/common/Card";

export default function LandingPage() {
  return (
    <div className="min-h-screen px-4 py-8 lg:px-10">
      <header className="mx-auto flex max-w-7xl items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-accent-300">DevMetrics</p>
          <h1 className="text-xl font-semibold text-white">Developer Skill Analytics Platform</h1>
        </div>
        <div className="flex gap-3">
          <Link to="/login">
            <Button variant="secondary">Sign In</Button>
          </Link>
          <Link to="/register">
            <Button variant="secondary">Register</Button>
          </Link>
          <Link to="/dashboard">
            <Button>Open Demo</Button>
          </Link>
        </div>
      </header>

      <section className="mx-auto mt-16 grid max-w-7xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="inline-flex rounded-full border border-accent-500/30 bg-accent-500/10 px-4 py-2 text-sm text-accent-300">
            GitHub analytics for developers and recruiters
          </p>
          <h2 className="mt-6 max-w-3xl text-5xl font-semibold leading-tight text-white">
            Turn GitHub activity into developer performance intelligence.
          </h2>
          <p className="mt-6 max-w-2xl text-lg text-slate-300">
            Measure coding consistency, project quality, language growth, and recruiter visibility in a premium SaaS dashboard.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/register">
              <Button className="px-6 py-3">Get Started</Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary" className="px-6 py-3">Connect GitHub</Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="ghost" className="px-6 py-3">View Product Preview</Button>
            </Link>
          </div>
        </div>
        <Card className="bg-gradient-to-br from-slate-900 to-slate-950">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-white/5 p-4">
              <p className="text-sm text-slate-400">Developer Score</p>
              <h3 className="mt-2 text-4xl font-semibold text-white">84</h3>
            </div>
            <div className="rounded-2xl bg-white/5 p-4">
              <p className="text-sm text-slate-400">Repo Quality Avg</p>
              <h3 className="mt-2 text-4xl font-semibold text-white">81</h3>
            </div>
            <div className="rounded-2xl bg-white/5 p-4">
              <p className="text-sm text-slate-400">Monthly Rank</p>
              <h3 className="mt-2 text-4xl font-semibold text-white">#14</h3>
            </div>
            <div className="rounded-2xl bg-white/5 p-4">
              <p className="text-sm text-slate-400">Streak</p>
              <h3 className="mt-2 text-4xl font-semibold text-white">19d</h3>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
