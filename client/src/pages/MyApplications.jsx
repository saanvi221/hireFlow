import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FileText,
  ExternalLink,
  MapPin,
  Briefcase,
  Building2,
  Video,
  Calendar,
  MessageSquare,
  Check,
  XCircle,
  Clock,
} from "lucide-react";
import api from "../api/axios";

const STATUS_STYLES = {
  Pending: "bg-amber-50 text-amber-800 border-amber-200",
  "In Review": "bg-blue-50 text-blue-700 border-blue-200",
  Interview: "bg-purple-50 text-purple-700 border-purple-200",
  Accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 border-rose-200",
};

const getStageIndex = (status) => {
  switch (status) {
    case "Pending":
      return 0;
    case "In Review":
      return 1;
    case "Interview":
      return 2;
    case "Accepted":
    case "Rejected":
      return 3;
    default:
      return 0;
  }
};

function ApplicationStepper({ status }) {
  const currentStep = getStageIndex(status);
  const isRejected = status === "Rejected";
  const isAccepted = status === "Accepted";

  const steps = [
    { label: "Applied" },
    { label: "In Review" },
    { label: "Interview" },
    {
      label: isAccepted
        ? "Accepted"
        : isRejected
        ? "Not Selected"
        : "Decision",
    },
  ];

  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3.5">
      <div className="flex items-center justify-between">
        {steps.map((step, idx) => {
          const isCompleted = idx < currentStep || (idx === 3 && isAccepted);
          const isCurrent = idx === currentStep && !isAccepted && !isRejected;
          const isFailedEnd = idx === 3 && isRejected;

          const circleClass = isFailedEnd
            ? "border-rose-500 bg-rose-500 text-white"
            : isCompleted
            ? "border-emerald-500 bg-emerald-500 text-white"
            : isCurrent
            ? "border-indigo-600 bg-indigo-600 text-white ring-4 ring-indigo-100"
            : "border-slate-300 bg-white text-slate-400";

          const lineActive = idx < currentStep;

          return (
            <div
              key={step.label}
              className={`flex items-center ${
                idx < steps.length - 1 ? "flex-1" : ""
              }`}
            >
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold transition-all ${circleClass}`}
                >
                  {isFailedEnd ? (
                    <XCircle className="h-4 w-4" />
                  ) : isCompleted ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : isCurrent ? (
                    <Clock className="h-3.5 w-3.5" />
                  ) : (
                    idx + 1
                  )}
                </div>
                <span
                  className={`mt-1.5 text-center text-[11px] font-semibold ${
                    isFailedEnd
                      ? "text-rose-600"
                      : isCompleted
                      ? "text-emerald-700"
                      : isCurrent
                      ? "text-indigo-700"
                      : "text-slate-400"
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {idx < steps.length - 1 && (
                <div className="mx-2 mb-5 h-0.5 flex-1 rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isRejected && idx === 2
                        ? "bg-rose-400"
                        : lineActive
                        ? "bg-emerald-500"
                        : "bg-transparent"
                    }`}
                    style={{ width: lineActive ? "100%" : "0%" }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyApplications = async () => {
      try {
        const res = await api.get("/applications/my");
        const payload = res.data?.data ?? res.data;
        const list = Array.isArray(payload)
          ? payload
          : payload?.applications || [];
        setApplications(list);
      } catch (err) {
        toast.error(
          err.response?.data?.message || "Failed to load your applications"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyApplications();
  }, []);

  const interviewCount = applications.filter(
    (a) => a.status === "Interview"
  ).length;
  const acceptedCount = applications.filter(
    (a) => a.status === "Accepted"
  ).length;

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            My Applications
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track live hiring stages, interview links, and recruiter feedback in
            one place.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:brightness-110"
        >
          Browse More Jobs
        </Link>
      </div>

      {/* Quick Pipeline Stats */}
      {!loading && applications.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Total Applied</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {applications.length}
            </p>
          </div>
          <div className="rounded-2xl border border-purple-200/80 bg-purple-50/40 p-4 shadow-sm">
            <p className="text-xs font-medium text-purple-700">Interviews</p>
            <p className="mt-1 text-2xl font-extrabold text-purple-900">
              {interviewCount}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 shadow-sm">
            <p className="text-xs font-medium text-emerald-700">Offers</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-900">
              {acceptedCount}
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Briefcase className="mx-auto h-10 w-10 text-slate-400" />
          <p className="font-bold text-slate-800">
            You haven&apos;t applied to any jobs yet
          </p>
          <p className="text-sm text-slate-500">
            Explore open roles and submit your resume in one click.
          </p>
          <Link
            to="/"
            className="inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Browse Jobs
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const job = app.jobId || {};
            const company = job.companyId || {};
            const hasInterviewInfo = Boolean(
              app.interviewLink || app.interviewDate
            );
            const hasFeedback = Boolean(app.recruiterFeedback);

            return (
              <div
                key={app._id}
                className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    {company.logoUrl ? (
                      <img
                        src={company.logoUrl}
                        alt={company.name}
                        className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-1.5"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-700">
                        <Building2 className="h-5 w-5" />
                      </div>
                    )}

                    <div className="space-y-1">
                      <h2 className="text-lg font-bold text-slate-900">
                        {job.title || "Job Role"}
                      </h2>
                      <p className="text-sm font-semibold text-slate-700">
                        {company.name || "Company"}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        {job.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {job.location}
                          </span>
                        )}
                        {job.workType && <span>{job.workType}</span>}
                        {job.stipendOrSalary && (
                          <span className="font-semibold text-slate-700">
                            {job.stipendOrSalary}
                          </span>
                        )}
                        <span>
                          Applied{" "}
                          {app.createdAt
                            ? new Date(app.createdAt).toLocaleDateString()
                            : "—"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                        STATUS_STYLES[app.status] ||
                        "border-slate-200 bg-slate-100 text-slate-700"
                      }`}
                    >
                      {app.status}
                    </span>

                    {app.resumeUrl && (
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Resume PDF
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>

                {/* 4-Stage Visual Progress Stepper */}
                <ApplicationStepper status={app.status} />

                {/* Highlighted Interview & Feedback Box */}
                {(hasInterviewInfo || hasFeedback) && (
                  <div className="space-y-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
                    {hasInterviewInfo && (
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-0.5">
                          <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                            Interview Scheduled
                          </p>
                          {app.interviewDate && (
                            <p className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-800">
                              <Calendar className="h-4 w-4 text-indigo-600" />
                              {new Date(app.interviewDate).toLocaleString(
                                undefined,
                                {
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                }
                              )}
                            </p>
                          )}
                        </div>

                        {app.interviewLink && (
                          <a
                            href={app.interviewLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                          >
                            <Video className="h-4 w-4" />
                            Join Interview
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    )}

                    {hasFeedback && (
                      <div
                        className={`flex items-start gap-2 text-sm text-slate-700 ${
                          hasInterviewInfo
                            ? "border-t border-indigo-100 pt-2.5"
                            : ""
                        }`}
                      >
                        <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                        <div>
                          <span className="block text-xs font-semibold text-slate-900">
                            Recruiter Feedback
                          </span>
                          <p className="mt-0.5 whitespace-pre-line text-sm text-slate-700">
                            {app.recruiterFeedback}
                          </p>
                        </div>
                      </div>
                    )}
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
