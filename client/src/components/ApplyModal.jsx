import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  X,
  Upload,
  FileText,
  ExternalLink,
  Zap,
  CheckCircle2,
} from "lucide-react";
import api from "../api/axios";

export default function ApplyModal({
  job,
  defaultResumeUrl = "",
  onClose,
  onSuccess,
}) {
  const hasSavedResume = Boolean(defaultResumeUrl);
  const [mode, setMode] = useState(hasSavedResume ? "saved" : "upload");
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (!job) return null;

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (selected.type !== "application/pdf") {
      toast.error("Only PDF files are allowed");
      e.target.value = "";
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      toast.error("File size must be 5 MB or less");
      e.target.value = "";
      return;
    }
    setFile(selected);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (mode === "upload" && !file) {
      toast.error("Please choose a PDF resume to upload");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("jobId", job._id);

      if (mode === "saved" && hasSavedResume) {
        formData.append("useDefaultResume", "true");
      } else {
        formData.append("resume", file);
      }

      await api.post("/applications", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success(`Applied to ${job.title}!`);
      onSuccess?.(job._id);
      onClose?.();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to submit application"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Apply for {job.title}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {job.companyId?.name || "Company"} · {job.location}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {hasSavedResume ? (
            <div className="space-y-3">
              {/* Option 1: 1-Click Saved Resume */}
              <div
                onClick={() => setMode("saved")}
                className={`p-4 rounded-xl border-2 cursor-pointer transition ${
                  mode === "saved"
                    ? "border-indigo-600 bg-indigo-50/50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <Zap className="w-5 h-5 text-indigo-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Use Saved Profile Resume (1-Click)
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Instantly submit with your saved default PDF resume.
                      </p>
                    </div>
                  </div>
                  {mode === "saved" && (
                    <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0" />
                  )}
                </div>

                <div className="mt-3 pl-7">
                  <a
                    href={defaultResumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:underline"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Preview Saved Resume PDF
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Option 2: Upload Custom PDF */}
              <div
                onClick={() => setMode("upload")}
                className={`p-4 rounded-xl border-2 cursor-pointer transition ${
                  mode === "upload"
                    ? "border-indigo-600 bg-indigo-50/50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Upload className="w-5 h-5 text-slate-600 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Upload a Different PDF
                      </p>
                      <p className="text-xs text-slate-500">
                        Attach a tailored resume just for this role.
                      </p>
                    </div>
                  </div>
                  {mode === "upload" && (
                    <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0" />
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center justify-between gap-2">
              <span>
                Tip: Save a default resume in your profile to unlock 1-click
                applications.
              </span>
              <Link
                to="/profile"
                onClick={onClose}
                className="font-semibold underline whitespace-nowrap"
              >
                Go to Profile
              </Link>
            </div>
          )}

          {/* File Picker (only shown in upload mode) */}
          {mode === "upload" && (
            <label className="flex flex-col items-center justify-center gap-2 px-4 py-6 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 hover:border-indigo-400 cursor-pointer transition text-center">
              <Upload className="w-6 h-6 text-indigo-600" />
              <span className="text-sm font-medium text-slate-700">
                {file ? file.name : "Click to choose your Resume PDF"}
              </span>
              <span className="text-xs text-slate-500">PDF only · Max 5 MB</span>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {submitting
                ? "Submitting..."
                : mode === "saved" && hasSavedResume
                ? "Submit 1-Click Application"
                : "Submit Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
