import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Briefcase, LogOut, Menu, X, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getRoleHomePath, ROLE_BADGE_STYLES } from "../utils/uiHelpers";

const getNavLinks = (role) => {
  if (role === "recruiter") {
    return [
      { to: "/recruiter/company", label: "My Companies" },
      { to: "/recruiter/jobs", label: "My Jobs" },
      { to: "/recruiter/analytics", label: "Analytics" },
    ];
  }
  if (role === "admin") {
    return [
      { to: "/admin", label: "Overview", end: true },
      { to: "/admin/companies", label: "Companies" },
      { to: "/admin/applicants", label: "All Applicants" },
    ];
  }
  if (role === "candidate") {
    return [
      { to: "/", label: "Browse Jobs", end: true },
      { to: "/my-applications", label: "My Applications" },
      { to: "/profile", label: "Profile" },
    ];
  }
  return [{ to: "/", label: "Browse Jobs", end: true }];
};

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "U";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = getNavLinks(user?.role);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `relative rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-150 ${
      isActive
        ? "bg-indigo-50/90 text-indigo-700 font-semibold shadow-sm ring-1 ring-indigo-200/70"
        : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand + Links */}
        <div className="flex items-center gap-8">
          <Link
            to={getRoleHomePath(user?.role)}
            className="group flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/25 transition-transform duration-200 group-hover:scale-105">
              <Briefcase className="h-4 w-4" />
            </span>
            <span className="flex items-center gap-1">
              Hire<span className="text-indigo-600">Flow</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1.5 md:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={linkClass}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Right User Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <div className="flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-slate-50/80 py-1 pl-1.5 pr-3 shadow-sm">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-xs font-bold text-white">
                  {getInitials(user.name)}
                </span>
                <span className="text-sm font-semibold text-slate-800">
                  {user.name}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${
                    ROLE_BADGE_STYLES[user.role] ||
                    "bg-slate-200 text-slate-700"
                  }`}
                >
                  {user.role}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:brightness-110"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg md:hidden">
          <nav className="flex flex-col gap-1.5">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={linkClass}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 border-t border-slate-100 pt-4">
            {user ? (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                    {getInitials(user.name)}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {user.name}
                    </p>
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${
                        ROLE_BADGE_STYLES[user.role] ||
                        "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {user.role}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-center text-sm font-semibold text-slate-700"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
