import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Briefcase,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  User,
  Building2,
  Zap,
  Send,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { getRoleHomePath } from "../utils/uiHelpers";

const DEMO_ACCOUNTS = [
  {
    roleLabel: "Demo Candidate",
    subtitle: "Alex Rivera · Skill Match & 1-Click Apply",
    email: "candidate@hireflow.com",
    password: "Demo@1234",
    icon: User,
    accent: "bg-sky-50 text-sky-700 border-sky-200 hover:border-sky-400",
    iconBg: "bg-sky-100 text-sky-700",
  },
  {
    roleLabel: "Demo Recruiter (Amazon)",
    subtitle: "Priya Sharma · Post Jobs & Schedule Interviews",
    email: "recruiter@amazon.com",
    password: "Demo@1234",
    icon: Building2,
    accent:
      "bg-indigo-50 text-indigo-700 border-indigo-200 hover:border-indigo-400",
    iconBg: "bg-indigo-100 text-indigo-700",
  },
  {
    roleLabel: "Demo Super Admin",
    subtitle: "Jordan Lee · Verify Orgs & Platform Analytics",
    email: "admin@hireflow.com",
    password: "Demo@1234",
    icon: ShieldCheck,
    accent:
      "bg-violet-50 text-violet-700 border-violet-200 hover:border-violet-400",
    iconBg: "bg-violet-100 text-violet-700",
  },
];

export default function Login() {
  const auth = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [demoLoadingEmail, setDemoLoadingEmail] = useState("");

  const performLogin = async (loginEmail, loginPassword, isDemo = false) => {
    if (isDemo) setDemoLoadingEmail(loginEmail);
    else setSubmitting(true);

    try {
      let loggedInUser = null;

      if (typeof auth?.login === "function") {
        const result =
          auth.login.length >= 2
            ? await auth.login(loginEmail, loginPassword)
            : await auth.login({ email: loginEmail, password: loginPassword });
        loggedInUser = result?.user || result?.data?.user || result;
      } else {
        const res = await api.post("/auth/login", {
          email: loginEmail,
          password: loginPassword,
        });
        loggedInUser = res.data?.data?.user || res.data?.user;
        if (typeof auth?.setUser === "function") auth.setUser(loggedInUser);
        else if (typeof auth?.refreshUser === "function")
          await auth.refreshUser();
      }

      if (!loggedInUser?.role) {
        const meRes = await api.get("/auth/me");
        loggedInUser = meRes.data?.data?.user || meRes.data?.user;
      }

      toast.success(`Welcome back, ${loggedInUser?.name || "User"}!`);
      navigate(getRoleHomePath(loggedInUser?.role), { replace: true });
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "Invalid email or password"
      );
    } finally {
      setSubmitting(false);
      setDemoLoadingEmail("");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Please enter your email and password");
      return;
    }
    performLogin(email.trim(), password, false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="grid overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/5 lg:grid-cols-12">
        {/* Left Branded Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white lg:col-span-5 lg:flex">
          <div className="bg-hero-grid pointer-events-none absolute inset-0 opacity-50" />
          <div className="pointer-events-none absolute -top-20 -left-16 h-64 w-64 rounded-full bg-indigo-600/35 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-12 h-64 w-64 rounded-full bg-violet-600/30 blur-3xl" />

          <div className="relative space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" />
              Modern Hiring Workspace
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white">
                One platform for candidates, recruiters, and admins.
              </h1>
              <p className="text-sm leading-relaxed text-slate-300">
                Experience real-time skill matching, Cloudinary resume hosting,
                interview scheduling, and automated candidate email alerts.
              </p>
            </div>

            <div className="space-y-3.5 pt-2">
              <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Admin-Verified Companies
                  </p>
                  <p className="text-xs text-slate-400">
                    Every employer goes through role-based verification before
                    jobs go live.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
                  <Zap className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Skill Match % &amp; 1-Click Apply
                  </p>
                  <p className="text-xs text-slate-400">
                    Compare your profile against role requirements and apply
                    with a saved PDF.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
                  <Send className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Live Interview Links &amp; Email Updates
                  </p>
                  <p className="text-xs text-slate-400">
                    Schedule meetings, share recruiter notes, and notify
                    candidates instantly.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="relative text-xs text-slate-400">
            Tip: Use any 1-Click Demo button on the right to explore all 3
            dashboards immediately.
          </p>
        </div>

        {/* Right Form & Demo Panel */}
        <div className="p-6 sm:p-10 lg:col-span-7">
          <div className="mx-auto max-w-md space-y-6">
            <div className="space-y-1.5">
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/20 lg:hidden">
                <Briefcase className="h-5 w-5" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                Sign in to HireFlow
              </h2>
              <p className="text-sm text-slate-500">
                Access your candidate, recruiter, or admin workspace.
              </p>
            </div>

            {/* 1-Click Demo Cards */}
            <div className="space-y-2.5 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  Instant Demo Access (1-Click)
                </span>
                <span className="text-[11px] text-slate-400">No setup</span>
              </div>

              <div className="space-y-2">
                {DEMO_ACCOUNTS.map((demo) => {
                  const Icon = demo.icon;
                  const isBusy = demoLoadingEmail === demo.email;
                  return (
                    <button
                      key={demo.email}
                      type="button"
                      disabled={submitting || Boolean(demoLoadingEmail)}
                      onClick={() =>
                        performLogin(demo.email, demo.password, true)
                      }
                      className={`group flex w-full items-center justify-between gap-3 rounded-xl border bg-white px-3.5 py-2.5 text-left transition-all hover:shadow-sm disabled:opacity-60 ${demo.accent}`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${demo.iconBg}`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">
                            {isBusy ? "Signing in..." : demo.roleLabel}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {demo.subtitle}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Divider */}
            <div className="relative flex items-center">
              <div className="flex-grow border-t border-slate-200" />
              <span className="mx-3 shrink text-xs font-medium text-slate-400">
                or sign in with email
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            {/* Email/Password Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || Boolean(demoLoadingEmail)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-600/20 transition hover:brightness-110 disabled:opacity-60"
              >
                {submitting ? "Signing in..." : "Sign In"}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500">
              New to HireFlow?{" "}
              <Link
                to="/register"
                className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
