import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  User,
  FileText,
  Upload,
  ExternalLink,
  Plus,
  X,
  Github,
  Linkedin,
  Save,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const SUGGESTED_SKILLS = [
  "React",
  "Node.js",
  "Express",
  "MongoDB",
  "JavaScript",
  "Tailwind CSS",
  "TypeScript",
  "Python",
  "Java",
  "SQL",
  "AWS",
  "Docker",
  "Git",
];

export default function CandidateProfile() {
  const auth = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [defaultResumeUrl, setDefaultResumeUrl] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [emailNotifications, setEmailNotifications] = useState(true);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/users/profile");
        const profile = res.data?.data || res.data || {};
        setName(profile.name || "");
        setEmail(profile.email || "");
        setBio(profile.bio || "");
        setSkills(Array.isArray(profile.skills) ? profile.skills : []);
        setGithubUrl(profile.githubUrl || "");
        setLinkedinUrl(profile.linkedinUrl || "");
        setDefaultResumeUrl(profile.defaultResumeUrl || "");
        setEmailNotifications(profile.emailNotifications ?? true);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const addSkill = (rawSkill) => {
    const cleaned = rawSkill.trim();
    if (!cleaned) return;

    const exists = skills.some(
      (s) => s.toLowerCase() === cleaned.toLowerCase()
    );
    if (exists) {
      toast("Skill already added");
      setSkillInput("");
      return;
    }

    setSkills((prev) => [...prev, cleaned]);
    setSkillInput("");
  };

  const removeSkill = (skillToRemove) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const handleSkillKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill(skillInput);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.error("Please select a PDF file only");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("PDF must be 5 MB or smaller");
      e.target.value = "";
      return;
    }
    setResumeFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("bio", bio.trim());
      formData.append("skills", JSON.stringify(skills));
      formData.append("githubUrl", githubUrl.trim());
      formData.append("linkedinUrl", linkedinUrl.trim());
      formData.append("emailNotifications", String(emailNotifications));
      if (resumeFile) {
        formData.append("resume", resumeFile);
      }

      const res = await api.put("/users/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const updated = res.data?.data || res.data;
      setDefaultResumeUrl(updated?.defaultResumeUrl || defaultResumeUrl);
      setEmailNotifications(updated?.emailNotifications ?? emailNotifications);
      setResumeFile(null);

      // Sync AuthContext if your provider exposes setUser or refreshUser
      if (typeof auth?.setUser === "function" && updated) {
        auth.setUser(updated);
      } else if (typeof auth?.refreshUser === "function") {
        await auth.refreshUser();
      }

      toast.success("Profile saved! Skill Match % updated across Browse Jobs.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 animate-pulse">
        <div className="h-8 w-56 bg-slate-200 rounded" />
        <div className="h-96 bg-slate-200 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Candidate Profile
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Add your skills to unlock live <strong>Skill Match %</strong> badges
            and save a default resume for 1-click applications.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200 self-start">
          <Sparkles className="w-3.5 h-3.5" />
          {skills.length} Skills Active
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6"
      >
        {/* Basic Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              disabled
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 text-slate-500 cursor-not-allowed"
            />
          </div>
        </div>

        {/* Bio */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Short Bio{" "}
            <span className="text-xs text-slate-400 font-normal">
              ({bio.length}/500)
            </span>
          </label>
          <textarea
            rows={3}
            maxLength={500}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell recruiters about your stack, projects, and internship goals..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Skills Manager */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-slate-700">
            Technical Skills (used for Job Skill Match %)
          </label>

          <div className="flex gap-2">
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleSkillKeyDown}
              placeholder="Type a skill (e.g., React, Node.js) and press Enter..."
              className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="button"
              onClick={() => addSkill(skillInput)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>

          {/* Active Skill Chips */}
          {skills.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="hover:text-rose-600 transition"
                    aria-label={`Remove ${skill}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              No skills added yet. Add skills below to see your match percentage
              on every job.
            </p>
          )}

          {/* Quick-Add Suggestions */}
          <div className="pt-1">
            <span className="text-xs text-slate-500 mr-2">Quick add:</span>
            <div className="inline-flex flex-wrap gap-1.5 mt-1">
              {SUGGESTED_SKILLS.filter(
                (sug) =>
                  !skills.some((s) => s.toLowerCase() === sug.toLowerCase())
              ).map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => addSkill(sug)}
                  className="px-2.5 py-1 rounded-md text-xs border border-slate-200 text-slate-600 hover:bg-slate-100 transition"
                >
                  + {sug}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              GitHub URL
            </label>
            <div className="relative">
              <Github className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/yourusername"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              LinkedIn URL
            </label>
            <div className="relative">
              <Linkedin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/yourusername"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Default Resume PDF */}
        <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-600" />
                Default Resume (PDF)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Saved once in Cloudinary and available for 1-click job
                applications.
              </p>
            </div>

            {defaultResumeUrl && (
              <a
                href={defaultResumeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-indigo-700 hover:bg-indigo-50 transition self-start"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                View Saved PDF
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-slate-300 rounded-lg bg-white hover:border-indigo-400 cursor-pointer transition text-sm text-slate-600">
            <Upload className="w-4 h-4 text-indigo-600" />
            <span>
              {resumeFile
                ? `Selected: ${resumeFile.name}`
                : defaultResumeUrl
                ? "Upload a new PDF to replace saved resume (max 5 MB)"
                : "Upload your default resume PDF (max 5 MB)"}
            </span>
            <input
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving Profile..." : "Save Profile"}
          </button>
        </div>
      </form>

      {/* Privacy & Account Controls */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">
          Notifications &amp; Privacy
        </h2>

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Application Status &amp; Interview Emails
            </p>
            <p className="text-xs text-slate-500">
              Receive automated email updates when recruiters schedule interviews or
              leave feedback.
            </p>
          </div>
          <input
            type="checkbox"
            checked={emailNotifications}
            onChange={(e) => setEmailNotifications(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
        </label>

        {/* Danger Zone */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/50 p-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold text-rose-800">Delete My Account</p>
            <p className="text-xs text-rose-700/80">
              Permanently removes your profile and all submitted applications. This
              cannot be undone.
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              const confirmed = window.confirm(
                "Are you sure? This will permanently delete your HireFlow account and applications."
              );
              if (!confirmed) return;
              try {
                const res = await api.delete("/users/me");
                toast.success(res.data?.message || "Account deleted");
                await auth.logout();
                navigate("/login", { replace: true });
              } catch (err) {
                toast.error(
                  err.response?.data?.message || "Could not delete account"
                );
              }
            }}
            className="shrink-0 rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-600 hover:text-white"
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}
