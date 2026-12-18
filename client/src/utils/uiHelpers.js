/**
 * Return the default landing route for each user role.
 */
export const getRoleHomePath = (role) => {
  if (role === "recruiter") return "/recruiter/jobs";
  if (role === "admin") return "/admin";
  return "/";
};

export const APPLICATION_STATUS_STYLES = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  "In Review": "bg-sky-50 text-sky-700 border-sky-200",
  Interview: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 border-rose-200",
};

export const WORK_TYPE_STYLES = {
  Remote: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Hybrid: "bg-violet-50 text-violet-700 border-violet-200",
  Onsite: "bg-sky-50 text-sky-700 border-sky-200",
};

export const ROLE_BADGE_STYLES = {
  candidate: "bg-sky-100 text-sky-700",
  recruiter: "bg-indigo-100 text-indigo-700",
  admin: "bg-purple-100 text-purple-700",
};

/**
 * Format an ISO timestamp into a concise readable date.
 */
export const formatDate = (isoDate) => {
  if (!isoDate) return "—";
  return new Date(isoDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

/**
 * Extract up to 2 uppercase initials for company avatar fallbacks.
 */
export const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "HF";
