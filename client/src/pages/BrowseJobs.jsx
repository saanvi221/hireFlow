import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Search,
  MapPin,
  Bookmark,
  CheckCircle2,
  Sparkles,
  Briefcase,
  Building2,
  ShieldCheck,
  ArrowUpRight,
  X,
  Zap,
  Globe,
  Check,
  SlidersHorizontal,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import ApplyModal from "../components/ApplyModal";

const WORK_TYPES = ["All", "Remote", "Hybrid", "Onsite"];
const POPULAR_SKILLS = ["React", "Node.js", "MongoDB", "AWS", "Tailwind CSS", "Python"];

const computeSkillMatch = (jobSkills = [], candidateSkills = []) => {
  if (!jobSkills.length || !candidateSkills.length) return null;
  const candidateSet = new Set(
    candidateSkills.map((s) => String(s).trim().toLowerCase()).filter(Boolean)
  );
  const matched = jobSkills.filter((skill) =>
    candidateSet.has(String(skill).trim().toLowerCase())
  );
  return {
    percent: Math.round((matched.length / jobSkills.length) * 100),
    matchedCount: matched.length,
    totalCount: jobSkills.length,
    matchedSet: new Set(matched.map((m) => m.toLowerCase())),
  };
};

export default function BrowseJobs() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isCandidate = user?.role === "candidate";

  const [activeTab, setActiveTab] = useState("all");
  const [jobs, setJobs] = useState([]);
  const [savedJobList, setSavedJobList] = useState([]);
  const [savedJobIds, setSavedJobIds] = useState(new Set());
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [candidateSkills, setCandidateSkills] = useState([]);
  const [defaultResumeUrl, setDefaultResumeUrl] = useState("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [workType, setWorkType] = useState("All");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [drawerJob, setDrawerJob] = useState(null);
  const [togglingBookmarkId, setTogglingBookmarkId] = useState(null);

  // Close drawer with Escape key
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setDrawerJob(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Load candidate profile & applied jobs
  useEffect(() => {
    if (!isCandidate) {
      setCandidateSkills([]);
      setDefaultResumeUrl("");
      setSavedJobIds(new Set());
      setSavedJobList([]);
      setAppliedJobIds(new Set());
      setActiveTab("all");
      return;
    }

    const loadCandidateMeta = async () => {
      try {
        const [profileRes, appsRes] = await Promise.all([
          api.get("/users/profile"),
          api.get("/applications/my"),
        ]);

        const profile = profileRes.data?.data || profileRes.data || {};
        setCandidateSkills(Array.isArray(profile.skills) ? profile.skills : []);
        setDefaultResumeUrl(profile.defaultResumeUrl || "");

        const savedIds = (profile.savedJobs || []).map((id) =>
          typeof id === "object" ? id._id : id
        );
        setSavedJobIds(new Set(savedIds));

        const appsPayload = appsRes.data?.data ?? appsRes.data;
        const appsList = Array.isArray(appsPayload)
          ? appsPayload
          : appsPayload?.applications || [];
        const appliedIds = appsList
          .map((a) => a.jobId?._id || a.jobId)
          .filter(Boolean);
        setAppliedJobIds(new Set(appliedIds));
      } catch {
        // Non-blocking fallback
      }
    };

    loadCandidateMeta();
  }, [isCandidate]);

  // Load jobs
  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        if (activeTab === "saved" && isCandidate) {
          const res = await api.get("/users/saved-jobs");
          const list = Array.isArray(res.data?.data) ? res.data.data : [];
          setSavedJobList(list);
          setSavedJobIds(new Set(list.map((j) => j._id)));
          setTotalPages(1);
        } else {
          const params = { page, limit: 9, sort };
          if (debouncedSearch) params.search = debouncedSearch;
          if (workType !== "All") params.workType = workType;

          const res = await api.get("/jobs", { params });
          const payload = res.data?.data ?? res.data;
          const list = Array.isArray(payload) ? payload : payload?.jobs || [];
          const pages =
            payload?.pagination?.totalPages ||
            payload?.totalPages ||
            res.data?.pagination?.totalPages ||
            1;

          setJobs(list);
          setTotalPages(pages);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load jobs");
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [activeTab, isCandidate, debouncedSearch, workType, sort, page]);

  const handleToggleBookmark = async (e, jobId) => {
    e?.stopPropagation();
    if (!user) {
      toast("Log in as a candidate to save jobs");
      navigate("/login");
      return;
    }
    if (!isCandidate) {
      toast.error("Only candidates can bookmark jobs");
      return;
    }

    setTogglingBookmarkId(jobId);
    try {
      const res = await api.post(`/users/saved-jobs/${jobId}`);
      const isNowSaved = res.data?.data?.saved;

      setSavedJobIds((prev) => {
        const next = new Set(prev);
        if (isNowSaved) next.add(jobId);
        else next.delete(jobId);
        return next;
      });

      if (!isNowSaved && activeTab === "saved") {
        setSavedJobList((prev) => prev.filter((j) => j._id !== jobId));
      }

      toast.success(isNowSaved ? "Job saved!" : "Removed from saved jobs");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update bookmark");
    } finally {
      setTogglingBookmarkId(null);
    }
  };

  const handleApplyClick = (e, job) => {
    e?.stopPropagation();
    if (!user) {
      toast("Please log in to apply");
      navigate("/login");
      return;
    }
    if (!isCandidate) {
      toast.error("Switch to a Candidate account to apply for jobs");
      return;
    }
    setSelectedJob(job);
  };

  const displayedJobs = activeTab === "saved" ? savedJobList : jobs;
  const drawerMatch =
    drawerJob && isCandidate
      ? computeSkillMatch(drawerJob.skills, candidateSkills)
      : null;

  return (
    <div className="pb-12">
      {/* Dark SaaS Hero Banner */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="bg-hero-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-indigo-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-72 w-96 rounded-full bg-violet-600/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-14 lg:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-semibold text-indigo-200 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
                Live Skill Matching · Verified Tech Employers
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.1]">
                Land your next{" "}
                <span className="bg-gradient-to-r from-indigo-400 via-sky-300 to-violet-300 bg-clip-text text-transparent">
                  engineering internship
                </span>{" "}
                faster.
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Browse admin-verified roles, see your real-time skill alignment
                before applying, and submit with your saved resume in one click.
              </p>
            </div>

            {/* Compact Live Trust Metrics */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:w-auto">
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-md">
                <p className="text-xl font-bold text-white sm:text-2xl">
                  {displayedJobs.length}+
                </p>
                <p className="text-[11px] font-medium text-slate-400">
                  Open Roles
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-md">
                <p className="flex items-center gap-1 text-xl font-bold text-emerald-400 sm:text-2xl">
                  100%
                </p>
                <p className="text-[11px] font-medium text-slate-400">
                  Verified Orgs
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-md">
                <p className="flex items-center gap-1 text-xl font-bold text-indigo-300 sm:text-2xl">
                  <Zap className="h-5 w-5" />
                  1-Click
                </p>
                <p className="text-[11px] font-medium text-slate-400">
                  Resume Apply
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto -mt-8 max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        {/* Floating Search & Filter Card */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xl shadow-slate-900/5 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            {activeTab === "all" ? (
              <>
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search roles, skills (React, Node.js, AWS), or cities..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                    {WORK_TYPES.map((type) => (
                      <button
                        key={type}
                        onClick={() => {
                          setWorkType(type);
                          setPage(1);
                        }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          workType === type
                            ? "bg-slate-900 text-white shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <select
                      value={sort}
                      onChange={(e) => {
                        setSort(e.target.value);
                        setPage(1);
                      }}
                      className="rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                    >
                      <option value="newest">Newest First</option>
                      <option value="oldest">Oldest First</option>
                    </select>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-1 items-center gap-2 text-sm font-medium text-slate-700">
                <Bookmark className="h-4 w-4 fill-indigo-600 text-indigo-600" />
                Showing your bookmarked opportunities
              </div>
            )}

            {/* Candidate Tab Switcher */}
            {isCandidate && (
              <div className="inline-flex self-start rounded-xl border border-slate-200 bg-slate-50 p-1 lg:self-auto">
                <button
                  onClick={() => setActiveTab("all")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    activeTab === "all"
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  All Roles
                </button>
                <button
                  onClick={() => setActiveTab("saved")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    activeTab === "saved"
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  Saved ({savedJobIds.size})
                </button>
              </div>
            )}
          </div>

          {/* Quick Popular Skill Chips */}
          {activeTab === "all" && (
            <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
              <span className="text-xs font-medium text-slate-400">
                Trending skills:
              </span>
              {POPULAR_SKILLS.map((skill) => {
                const isActive = search.toLowerCase() === skill.toLowerCase();
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => setSearch(isActive ? "" : skill)}
                    className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                      isActive
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Profile Completion Callout */}
        {isCandidate && candidateSkills.length === 0 && (
          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-violet-50 px-5 py-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                <Sparkles className="h-4 w-4" />
              </span>
              <p className="text-sm text-slate-700">
                Add your skills in your Profile to unlock live{" "}
                <strong className="text-slate-900">Skill Match %</strong> scores
                and <strong className="text-slate-900">1-Click Apply</strong>.
              </p>
            </div>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Complete Profile
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* Results Meta Line */}
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-slate-500">
            {loading
              ? "Loading roles..."
              : `Showing ${displayedJobs.length} ${
                  displayedJobs.length === 1 ? "opportunity" : "opportunities"
                }`}
            {debouncedSearch && activeTab === "all" && (
              <span>
                {" "}
                for <strong className="text-slate-800">"{debouncedSearch}"</strong>
              </span>
            )}
          </p>
          <p className="hidden text-xs text-slate-400 sm:block">
            Click any card to inspect full role &amp; skill breakdown
          </p>
        </div>

        {/* Job Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-xl bg-slate-200" />
                  <div className="space-y-2">
                    <div className="h-4 w-28 rounded bg-slate-200" />
                    <div className="h-3 w-20 rounded bg-slate-100" />
                  </div>
                </div>
                <div className="mt-5 h-5 w-44 rounded bg-slate-200" />
                <div className="mt-3 space-y-2">
                  <div className="h-3 w-full rounded bg-slate-100" />
                  <div className="h-3 w-4/5 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : displayedJobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Briefcase className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              {activeTab === "saved"
                ? "No saved roles yet"
                : "No roles match your filters"}
            </h3>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
              {activeTab === "saved"
                ? "Bookmark roles that catch your eye so you can compare and apply later."
                : "Try clearing your search keyword or switching Work Type back to All."}
            </p>
            {(search || workType !== "All") && activeTab === "all" && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setWorkType("All");
                }}
                className="mt-5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {displayedJobs.map((job) => {
              const company = job.companyId || {};
              const isApplied = appliedJobIds.has(job._id);
              const isSaved = savedJobIds.has(job._id);
              const match = isCandidate
                ? computeSkillMatch(job.skills, candidateSkills)
                : null;

              const matchColor =
                match?.percent >= 75
                  ? {
                      pill: "bg-emerald-50 text-emerald-700 ring-emerald-200",
                      bar: "bg-emerald-500",
                    }
                  : match?.percent >= 40
                  ? {
                      pill: "bg-indigo-50 text-indigo-700 ring-indigo-200",
                      bar: "bg-indigo-500",
                    }
                  : {
                      pill: "bg-slate-100 text-slate-600 ring-slate-200",
                      bar: "bg-slate-400",
                    };

              return (
                <article
                  key={job._id}
                  onClick={() => setDrawerJob(job)}
                  className="group relative flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-indigo-300/80 hover:shadow-xl hover:shadow-indigo-500/10"
                >
                  <div className="space-y-4">
                    {/* Header: Company Logo + Bookmark */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {company.logoUrl ? (
                          <img
                            src={company.logoUrl}
                            alt={company.name}
                            className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-1.5 shadow-sm"
                          />
                        ) : (
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
                            <Building2 className="h-5 w-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-bold text-slate-900">
                              {company.name || "Company"}
                            </span>
                            {company.isVerified && (
                              <ShieldCheck
                                className="h-4 w-4 shrink-0 text-emerald-500"
                                title="Verified Employer"
                              />
                            )}
                          </div>
                          <p className="flex items-center gap-1 truncate text-xs text-slate-500">
                            <MapPin className="h-3 w-3 shrink-0" />
                            {job.location}
                          </p>
                        </div>
                      </div>

                      {(!user || isCandidate) && (
                        <button
                          type="button"
                          onClick={(e) => handleToggleBookmark(e, job._id)}
                          disabled={togglingBookmarkId === job._id}
                          title={isSaved ? "Remove bookmark" : "Save job"}
                          className={`rounded-xl border p-2 transition ${
                            isSaved
                              ? "border-indigo-200 bg-indigo-50 text-indigo-600"
                              : "border-slate-200 bg-white text-slate-400 hover:border-indigo-200 hover:text-indigo-600"
                          }`}
                        >
                          <Bookmark
                            className={`h-4 w-4 ${
                              isSaved ? "fill-indigo-600" : ""
                            }`}
                          />
                        </button>
                      )}
                    </div>

                    {/* Job Title + Work Type + Stipend */}
                    <div className="space-y-2">
                      <h2 className="text-lg font-bold text-slate-900 transition-colors group-hover:text-indigo-600">
                        {job.title}
                      </h2>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-200/80">
                          {job.workType}
                        </span>
                        {job.stipendOrSalary && (
                          <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                            {job.stipendOrSalary}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Visual Skill Match Bar (Candidate Only) */}
                    {match && (
                      <div className="rounded-xl border border-slate-100 bg-slate-50/90 p-2.5">
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-600">
                            Skill Match ({match.matchedCount}/{match.totalCount})
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${matchColor.pill}`}
                          >
                            <Sparkles className="h-3 w-3" />
                            {match.percent}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${matchColor.bar}`}
                            style={{ width: `${match.percent}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Description Preview */}
                    <p className="line-clamp-2 text-sm leading-relaxed text-slate-600">
                      {job.description}
                    </p>

                    {/* Skill Chips */}
                    {Array.isArray(job.skills) && job.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {job.skills.slice(0, 5).map((skill) => {
                          const isMatched = match?.matchedSet?.has(
                            skill.toLowerCase()
                          );
                          return (
                            <span
                              key={skill}
                              className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-medium ring-1 ${
                                isMatched
                                  ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                                  : "bg-slate-50 text-slate-600 ring-slate-200/80"
                              }`}
                            >
                              {isMatched && <Check className="h-3 w-3" />}
                              {skill}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDrawerJob(job);
                      }}
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Details
                    </button>

                    {isApplied ? (
                      <button
                        type="button"
                        disabled
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex flex-1 cursor-default items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-xs font-bold text-emerald-700"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Applied
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => handleApplyClick(e, job)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
                      >
                        Apply Now
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {activeTab === "all" && totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-4">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm font-medium text-slate-500">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Slide-Over Job Details Drawer */}
      {drawerJob && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-sm"
          onClick={() => setDrawerJob(null)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="animate-slide-in flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
              <div className="flex items-center gap-3.5">
                {drawerJob.companyId?.logoUrl ? (
                  <img
                    src={drawerJob.companyId.logoUrl}
                    alt={drawerJob.companyId.name}
                    className="h-12 w-12 rounded-xl border border-slate-200 bg-white object-contain p-1.5"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Building2 className="h-6 w-6" />
                  </div>
                )}
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    {drawerJob.title}
                  </h2>
                  <div className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-slate-600">
                    <span>{drawerJob.companyId?.name || "Company"}</span>
                    {drawerJob.companyId?.isVerified && (
                      <ShieldCheck className="h-4 w-4 text-emerald-500" />
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDrawerJob(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Scrollable Content */}
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
              {/* Quick Highlights */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Work Mode
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {drawerJob.workType}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Compensation
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {drawerJob.stipendOrSalary || "Competitive"}
                  </p>
                </div>
                <div className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:col-span-1">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Location
                  </p>
                  <p className="mt-1 truncate text-sm font-bold text-slate-900">
                    {drawerJob.location}
                  </p>
                </div>
              </div>

              {/* Candidate Skill Match Card */}
              {drawerMatch && (
                <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                      Your Profile Fit
                    </span>
                    <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-bold text-white">
                      {drawerMatch.percent}% Match
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">
                    You match{" "}
                    <strong>
                      {drawerMatch.matchedCount} of {drawerMatch.totalCount}
                    </strong>{" "}
                    required skills listed for this role.
                  </p>
                </div>
              )}

              {/* Full Role Description */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  About the Role
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-700">
                  {drawerJob.description}
                </p>
              </div>

              {/* Required Skills */}
              {Array.isArray(drawerJob.skills) && drawerJob.skills.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                    Required Skills
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {drawerJob.skills.map((skill) => {
                      const isMatched = drawerMatch?.matchedSet?.has(
                        skill.toLowerCase()
                      );
                      return (
                        <span
                          key={skill}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ring-1 ${
                            isMatched
                              ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                              : "bg-slate-50 text-slate-700 ring-slate-200"
                          }`}
                        >
                          {isMatched && <Check className="h-3.5 w-3.5" />}
                          {skill}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Company Info */}
              {drawerJob.companyId && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">
                      About {drawerJob.companyId.name}
                    </h3>
                    {drawerJob.companyId.website && (
                      <a
                        href={drawerJob.companyId.website}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        <Globe className="h-3.5 w-3.5" />
                        Website
                      </a>
                    )}
                  </div>
                  {drawerJob.companyId.description && (
                    <p className="text-xs leading-relaxed text-slate-600">
                      {drawerJob.companyId.description}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Sticky Drawer Action Bar */}
            <div className="flex items-center gap-3 border-t border-slate-200 bg-white px-6 py-4">
              {(!user || isCandidate) && (
                <button
                  type="button"
                  onClick={(e) => handleToggleBookmark(e, drawerJob._id)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                    savedJobIds.has(drawerJob._id)
                      ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Bookmark
                    className={`h-4 w-4 ${
                      savedJobIds.has(drawerJob._id) ? "fill-indigo-600" : ""
                    }`}
                  />
                  {savedJobIds.has(drawerJob._id) ? "Saved" : "Save"}
                </button>
              )}

              {appliedJobIds.has(drawerJob._id) ? (
                <button
                  type="button"
                  disabled
                  className="inline-flex flex-1 cursor-default items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-sm font-bold text-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Already Applied
                </button>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    const target = drawerJob;
                    setDrawerJob(null);
                    handleApplyClick(e, target);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-600/20 transition hover:brightness-110"
                >
                  Apply for This Role
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Apply Modal */}
      {selectedJob && (
        <ApplyModal
          job={selectedJob}
          defaultResumeUrl={defaultResumeUrl}
          onClose={() => setSelectedJob(null)}
          onSuccess={(appliedId) => {
            setAppliedJobIds((prev) => new Set(prev).add(appliedId));
          }}
        />
      )}
    </div>
  );
}
