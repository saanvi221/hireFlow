import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  AlertCircle,
  Briefcase,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";
import api from "../api/axios";
import { WORK_TYPE_STYLES } from "../utils/uiHelpers";

const INITIAL_JOB = {
  title: "",
  companyId: "",
  workType: "Remote",
  location: "",
  stipendOrSalary: "",
  skills: "",
  description: "",
};

const RecruiterJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState(INITIAL_JOB);
  const [submitting, setSubmitting] = useState(false);

  const verifiedCompanies = companies.filter((c) => c.isVerified);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [jobsRes, companiesRes] = await Promise.all([
        api.get("/jobs/my"),
        api.get("/companies/my"),
      ]);
      const fetchedCompanies = companiesRes.data.data.companies || [];
      setJobs(jobsRes.data.data.jobs || []);
      setCompanies(fetchedCompanies);

      const firstVerified = fetchedCompanies.find((c) => c.isVerified);
      if (firstVerified) {
        setForm((prev) => ({ ...prev, companyId: prev.companyId || firstVerified._id }));
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load recruiter jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    if (!form.companyId) {
      toast.error("Please select a verified company");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/jobs", form);
      const created = { ...data.data.job, applicantCount: 0 };
      setJobs((prev) => [created, ...prev]);
      toast.success("Job posted successfully!");
      const defaultCompany = verifiedCompanies[0]?._id || "";
      setForm({ ...INITIAL_JOB, companyId: defaultCompany });
      setModalOpen(false);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to post job");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === "Open" ? "Closed" : "Open";
    try {
      const { data } = await api.patch(`/jobs/${job._id}`, { status: nextStatus });
      setJobs((prev) =>
        prev.map((item) =>
          item._id === job._id ? { ...data.data.job, applicantCount: item.applicantCount } : item
        )
      );
      toast.success(`Job marked as ${nextStatus}`);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update job status");
    }
  };

  const handleDeleteJob = async (jobId) => {
    try {
      await api.delete(`/jobs/${jobId}`);
      setJobs((prev) => prev.filter((item) => item._id !== jobId));
      toast.success("Job deleted");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to delete job");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Posted Jobs</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage open roles, toggle availability, and review incoming applicants.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Post New Job
        </button>
      </div>

      {!loading && verifiedCompanies.length === 0 && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
          <span>
            You need at least one <strong>Verified</strong> company before posting jobs. Check{" "}
            <Link to="/recruiter/company" className="font-semibold underline">
              My Companies
            </Link>
            .
          </span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
            />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <Briefcase className="mx-auto h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">No jobs posted yet</h3>
          <p className="mt-1 text-sm text-slate-500">
            Click &quot;Post New Job&quot; to publish your first opportunity under a verified company.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:flex-row lg:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">{job.title}</h2>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      WORK_TYPE_STYLES[job.workType] || "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {job.workType}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      job.status === "Open"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {job.status}
                  </span>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                  <span className="font-medium text-slate-800">
                    {job.companyId?.name || "Company"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {job.location}
                  </span>
                  <span className="text-xs font-medium text-slate-600">{job.stipendOrSalary}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to={`/recruiter/jobs/${job._id}/applicants`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                >
                  <Users className="h-4 w-4" />
                  View Applicants ({job.applicantCount ?? 0})
                </Link>

                <button
                  type="button"
                  onClick={() => handleToggleStatus(job)}
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  {job.status === "Open" ? "Close Job" : "Reopen Job"}
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteJob(job._id)}
                  aria-label={`Delete ${job.title}`}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Post New Job</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={submitting}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-sm font-medium text-slate-700">Company *</label>
                <select
                  required
                  value={form.companyId}
                  onChange={(e) => setForm({ ...form, companyId: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="">Select verified company...</option>
                  {companies.map((c) => (
                    <option key={c._id} value={c._id} disabled={!c.isVerified}>
                      {c.name} {c.isVerified ? "(Verified)" : "(Pending Verification — Disabled)"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Job Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Software Engineer Intern"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Work Type *</label>
                  <select
                    value={form.workType}
                    onChange={(e) => setForm({ ...form, workType: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Onsite">Onsite</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">Location *</label>
                  <input
                    type="text"
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g. Seattle, WA or Remote"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Stipend / Salary *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.stipendOrSalary}
                    onChange={(e) => setForm({ ...form, stipendOrSalary: e.target.value })}
                    placeholder="$7,500 / month"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Skills (comma separated)
                  </label>
                  <input
                    type="text"
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                    placeholder="React, Node.js, MongoDB"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe responsibilities and requirements..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || verifiedCompanies.length === 0}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Publish Job
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecruiterJobs;
