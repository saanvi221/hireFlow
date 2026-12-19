
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Briefcase,
  User,
  Building2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { getRoleHomePath } from "../utils/uiHelpers";
import LegalModal from "../components/LegalModal";

const ROLES = [
  {
    value: "candidate",
    title: "Candidate",
    desc: "Find roles, check Skill Match %, and apply in 1 click.",
    icon: User,
  },
  {
    value: "recruiter",
    title: "Recruiter",
    desc: "Register your company, post jobs, and schedule interviews.",
    icon: Building2,
  },
];

export default function Register() {
  const auth = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("candidate");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Terms and Privacy Policy states
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || password.length < 6) {
      toast.error(
        "Enter your name, email, and a password of at least 6 characters"
      );
      return;
    }

    // Require Terms & Conditions acceptance
    if (!acceptedTerms) {
      toast.error(
        "Please accept the Terms & Conditions and Privacy Policy to continue"
      );
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      };

      let newUser = null;

      if (typeof auth?.register === "function") {
        const result =
          auth.register.length >= 2
            ? await auth.register(
                payload.name,
                payload.email,
                payload.password,
                payload.role
              )
            : await auth.register(payload);

        newUser = result?.user || result?.data?.user || result;
      } else {
        const res = await api.post("/auth/register", payload);

        newUser = res.data?.data?.user || res.data?.user;

        if (typeof auth?.setUser === "function") {
          auth.setUser(newUser);
        } else if (typeof auth?.refreshUser === "function") {
          await auth.refreshUser();
        }
      }

      if (!newUser?.role) {
        const meRes = await api.get("/auth/me");
        newUser = meRes.data?.data?.user || meRes.data?.user;
      }

      toast.success("Account created successfully!");

      navigate(getRoleHomePath(newUser?.role || role), {
        replace: true,
      });
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          err.message ||
          "Registration failed"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="grid overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/5 lg:grid-cols-12">

        {/* Left Branded Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white lg:col-span-5 lg:flex">
          <div className="bg-hero-grid pointer-events-none absolute inset-0 opacity-50" />
          <div className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-indigo-600/35 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-12 h-64 w-64 rounded-full bg-violet-600/30 blur-3xl" />

          <div className="relative space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" />
              Get Started in Seconds
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white">
                Build your career or hire top engineering talent.
              </h1>

              <p className="text-sm leading-relaxed text-slate-300">
                Sign up with your real email address to receive live interview
                invites and application status notifications directly in your
                inbox.
              </p>
            </div>

            <ul className="space-y-3 pt-2 text-sm text-slate-200">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                Upload &amp; reuse your default PDF resume
              </li>

              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                Live Skill Match % on every internship listing
              </li>

              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                Real-time application pipeline &amp; email alerts
              </li>
            </ul>
          </div>

          <p className="relative text-xs text-slate-400">
            Already exploring?{" "}
            <Link
              to="/login"
              className="font-semibold text-indigo-300 underline hover:text-white"
            >
              Try 1-click Demo Accounts on Login
            </Link>
          </p>
        </div>

        {/* Right Signup Form */}
        <div className="p-6 sm:p-10 lg:col-span-7">
          <div className="mx-auto max-w-md space-y-6">

            <div className="space-y-1.5">
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/20 lg:hidden">
                <Briefcase className="h-5 w-5" />
              </div>

              <h2 className="text-2xl font-extrabold text-slate-900">
                Create your HireFlow account
              </h2>

              <p className="text-sm text-slate-500">
                Choose your workspace role to get started.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Role Cards */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {ROLES.map((item) => {
                  const Icon = item.icon;
                  const active = role === item.value;

                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setRole(item.value)}
                      className={`rounded-2xl border-2 p-3.5 text-left transition-all ${
                        active
                          ? "border-indigo-600 bg-indigo-50/60 shadow-sm"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                            active
                              ? "bg-indigo-600 text-white"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>

                        {active && (
                          <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                        )}
                      </div>

                      <p className="mt-2.5 text-sm font-bold text-slate-900">
                        {item.title}
                      </p>

                      <p className="mt-0.5 text-xs leading-snug text-slate-500">
                        {item.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Full Name */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Full Name
                </label>

                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Alex Rivera"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>
              </div>

              {/* Email */}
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

              {/* Password */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Password (min. 6 characters)
                </label>

                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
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

              {/* Terms & Conditions Checkbox */}
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />

                <span className="leading-relaxed">
                  I agree to HireFlow&apos;s{" "}
                  <button
                    type="button"
                    onClick={() => setLegalModalTab("terms")}
                    className="font-semibold text-indigo-600 underline hover:text-indigo-700"
                  >
                    Terms &amp; Conditions
                  </button>{" "}
                  and{" "}
                  <button
                    type="button"
                    onClick={() => setLegalModalTab("privacy")}
                    className="font-semibold text-indigo-600 underline hover:text-indigo-700"
                  >
                    Privacy &amp; Cookie Policy
                  </button>
                  .
                </span>
              </label>

              {/* Create Account Button */}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-600/20 transition hover:brightness-110 disabled:opacity-60"
              >
                {submitting ? "Creating account..." : "Create Account"}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Legal Modal */}
      {legalModalTab && (
        <LegalModal
          initialTab={legalModalTab}
          onClose={() => setLegalModalTab(null)}
        />
      )}
    </div>
  );
}
