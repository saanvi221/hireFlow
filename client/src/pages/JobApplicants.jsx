import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  FileText,
  ExternalLink,
  Calendar,
  Video,
  MessageSquare,
  Save,
  Github,
  Linkedin,
  Users,
  CheckCircle2,
  Download,
} from "lucide-react";
import api from "../api/axios";

const STATUS_OPTIONS = [
  "Pending",
  "In Review",
  "Interview",
  "Accepted",
  "Rejected",
];

const STATUS_STYLES = {
  Pending: "bg-amber-50 text-amber-800 border-amber-200",
  "In Review": "bg-blue-50 text-blue-700 border-blue-200",
  Interview: "bg-purple-50 text-purple-700 border-purple-200",
  Accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 border-rose-200",
};

const toDateTimeLocal = (isoValue) => {
  if (!isoValue) return "";
  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const escapeCsvCell = (value) => {
  const str = String(value ?? "").replace(/\r?\n/g, " ");
  return `"${str.replace(/"/g, '""')}"`;
};

export default function JobApplicants() {
  const { id: jobId } = useParams();

  const [applications, setApplications] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    const fetchApplicants = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/applications/job/${jobId}`);
        const payload = res.data?.data ?? res.data;
        const list = Array.isArray(payload)
          ? payload
          : payload?.applications || [];

        setApplications(list);

        const initialDrafts = {};
        for (const app of list) {
          initialDrafts[app._id] = {
            status: app.status || "Pending",
            interviewLink: app.interviewLink || "",
            interviewDate: toDateTimeLocal(app.interviewDate),
            recruiterFeedback: app.recruiterFeedback || "",
          };
        }
        setDrafts(initialDrafts);
      } catch (err) {
        toast.error(
          err.response?.data?.message || "Failed to load job applicants"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplicants();
  }, [jobId]);

  const updateDraft = (appId, field, value) => {
    setDrafts((prev) => ({
      ...prev,
      [appId]: {
        ...(prev[appId] || {}),
        [field]: value,
      },
    }));
  };

  const handleExportCsv = () => {
    if (!applications.length) {
      toast("No applicants to export");
      return;
    }

    const headers = [
      "Candidate Name",
      "Email",
      "Status",
      "Skills",
      "Applied Date",
      "Interview Date",
      "Interview Link",
      "Recruiter Feedback",
      "Resume URL",
    ];

    const rows = applications.map((app) => {
      const candidate = app.applicantId || {};
      return [
        candidate.name || "",
        candidate.email || "",
        app.status || "",
        Array.isArray(candidate.skills) ? candidate.skills.join("; ") : "",
        app.createdAt ? new Date(app.createdAt).toLocaleDateString() : "",
        app.interviewDate ? new Date(app.interviewDate).toLocaleString() : "",
        app.interviewLink || "",
        app.recruiterFeedback || "",
        app.resumeUrl || "",
      ]
        .map(escapeCsvCell)
        .join(",");
    });

    const csvContent = [headers.map(escapeCsvCell).join(","), ...rows].join(
      "\n"
    );
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hireflow-applicants-${jobId.slice(-6)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success("Applicants exported to CSV!");
  };

  const handleSave = async (appId) => {
    const draft = drafts[appId];
    if (!draft) return;

    setSavingId(appId);
    try {
      const payload = {
        status: draft.status,
        interviewLink: draft.interviewLink.trim(),
        interviewDate: draft.interviewDate
          ? new Date(draft.interviewDate).toISOString()
          : null,
        recruiterFeedback: draft.recruiterFeedback.trim(),
      };

      const res = await api.patch(`/applications/${appId}/status`, payload);
      const updatedApp = res.data?.data?.application;

      setApplications((prev) =>
        prev.map((app) =>
          app._id === appId
            ? {
                ...app,
                status: updatedApp?.status ?? payload.status,
                interviewLink:
                  updatedApp?.interviewLink ?? payload.interviewLink,
                interviewDate:
                  updatedApp?.interviewDate ?? payload.interviewDate,
                recruiterFeedback:
                  updatedApp?.recruiterFeedback ?? payload.recruiterFeedback,
              }
            : app
        )
      );

      toast.success(res.data?.message || "Applicant status & details updated!");
      setExpandedId(null);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to update application"
      );
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/recruiter/jobs"
            className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My Jobs
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Job Applicants
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review resumes, schedule interviews with meeting links, and export
            your candidate shortlist.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm">
            <Users className="h-4 w-4 text-indigo-600" />
            {applications.length}{" "}
            {applications.length === 1 ? "Applicant" : "Applicants"}
          </span>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={loading || applications.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-36 rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="space-y-2 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Users className="mx-auto h-10 w-10 text-slate-400" />
          <p className="font-bold text-slate-800">No applicants yet</p>
          <p className="text-sm text-slate-500">
            Candidates who apply to this role will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const candidate = app.applicantId || {};
            const draft = drafts[app._id] || {
              status: app.status,
              interviewLink: app.interviewLink || "",
              interviewDate: toDateTimeLocal(app.interviewDate),
              recruiterFeedback: app.recruiterFeedback || "",
            };
            const isExpanded = expandedId === app._id;

            return (
              <div
                key={app._id}
                className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-lg font-bold text-slate-900">
                        {candidate.name || "Candidate"}
                      </h2>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          STATUS_STYLES[app.status] ||
                          "border-slate-200 bg-slate-100 text-slate-700"
                        }`}
                      >
                        {app.status}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600">
                      {candidate.email} · Applied{" "}
                      {app.createdAt
                        ? new Date(app.createdAt).toLocaleDateString()
                        : "—"}
                    </p>

                    {Array.isArray(candidate.skills) &&
                      candidate.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {candidate.skills.slice(0, 7).map((skill) => (
                            <span
                              key={skill}
                              className="rounded-lg border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {app.resumeUrl && (
                        <a
                          href={app.resumeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          View Resume PDF
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {candidate.githubUrl && (
                        <a
                          href={candidate.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                        >
                          <Github className="h-3.5 w-3.5" />
                          GitHub
                        </a>
                      )}
                      {candidate.linkedinUrl && (
                        <a
                          href={candidate.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                        >
                          <Linkedin className="h-3.5 w-3.5" />
                          LinkedIn
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <select
                      value={draft.status}
                      onChange={(e) => {
                        updateDraft(app._id, "status", e.target.value);
                        setExpandedId(app._id);
                      }}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : app._id)
                      }
                      className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                    >
                      {isExpanded ? "Close Panel" : "Schedule / Add Feedback"}
                    </button>
                  </div>
                </div>

                {!isExpanded &&
                  (app.interviewLink ||
                    app.interviewDate ||
                    app.recruiterFeedback) && (
                    <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
                      {(app.interviewDate || app.interviewLink) && (
                        <div className="flex flex-wrap items-center gap-4">
                          {app.interviewDate && (
                            <span className="inline-flex items-center gap-1.5 font-medium text-purple-800">
                              <Calendar className="h-3.5 w-3.5" />
                              {new Date(app.interviewDate).toLocaleString()}
                            </span>
                          )}
                          {app.interviewLink && (
                            <a
                              href={app.interviewLink}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
                            >
                              <Video className="h-3.5 w-3.5" />
                              Meeting Link
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      )}
                      {app.recruiterFeedback && (
                        <p className="flex items-start gap-1.5 text-slate-600">
                          <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>{app.recruiterFeedback}</span>
                        </p>
                      )}
                    </div>
                  )}

                {isExpanded && (
                  <div className="space-y-4 border-t border-slate-200 pt-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Interview Meeting Link (Google Meet / Zoom)
                        </label>
                        <div className="relative">
                          <Video className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            type="url"
                            value={draft.interviewLink}
                            onChange={(e) =>
                              updateDraft(
                                app._id,
                                "interviewLink",
                                e.target.value
                              )
                            }
                            placeholder="https://meet.google.com/xxx-xxxx-xxx"
                            className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Interview Date &amp; Time
                        </label>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            type="datetime-local"
                            value={draft.interviewDate}
                            onChange={(e) =>
                              updateDraft(
                                app._id,
                                "interviewDate",
                                e.target.value
                              )
                            }
                            className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Recruiter Feedback / Next Steps Note (visible to
                        candidate &amp; included in email)
                      </label>
                      <textarea
                        rows={2}
                        maxLength={1000}
                        value={draft.recruiterFeedback}
                        onChange={(e) =>
                          updateDraft(
                            app._id,
                            "recruiterFeedback",
                            e.target.value
                          )
                        }
                        placeholder="e.g., Great React portfolio! Please join 5 mins early for a live coding discussion."
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        Saves to MongoDB &amp; sends email notification via
                        Brevo
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setExpandedId(null)}
                          className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSave(app._id)}
                          disabled={savingId === app._id}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                        >
                          <Save className="h-4 w-4" />
                          {savingId === app._id
                            ? "Saving..."
                            : "Save & Notify Candidate"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
