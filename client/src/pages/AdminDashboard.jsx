import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Users,
  Building2,
  Briefcase,
  FileText,
  ArrowRight,
  Clock,
  CheckCircle2,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import api from "../api/axios";

const STATUS_COLORS = {
  Pending: "#f59e0b",
  "In Review": "#3b82f6",
  Interview: "#8b5cf6",
  Accepted: "#10b981",
  Rejected: "#ef4444",
};

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminAnalytics = async () => {
      try {
        const res = await api.get("/analytics/admin");
        const payload = res.data?.data || res.data || {};
        setAnalytics(payload);
      } catch (err) {
        toast.error(
          err.response?.data?.message || "Failed to load admin analytics"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAdminAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-200 rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 bg-slate-200 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-slate-200 rounded-xl" />
          <div className="h-80 bg-slate-200 rounded-xl" />
        </div>
      </div>
    );
  }

  const kpis = analytics?.kpis || analytics?.summary || analytics || {};
  const statusBreakdown = (analytics?.statusBreakdown || []).map((item) => ({
    status: item.status || item._id || "Unknown",
    count: Number(item.count || 0),
  }));
  const monthlyTrends = (analytics?.monthlyTrends || []).map((item) => ({
    month: item.month || item.label || "",
    count: Number(item.count || 0),
  }));

  const hasStatusData = statusBreakdown.some((item) => item.count > 0);
  const pendingCompanies = kpis.pendingCompanies ?? 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Super Admin Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Platform-wide hiring overview, company verifications, and
            application trends.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin/companies"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 text-sm font-medium transition"
          >
            <Clock className="w-4 h-4" />
            Pending Companies ({pendingCompanies})
          </Link>
          <Link
            to="/admin/applicants"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 text-sm font-medium transition"
          >
            All Applications
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Total Users
            </span>
            <Users className="w-5 h-5 text-indigo-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            {kpis.totalUsers ?? 0}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            {kpis.totalCandidates ?? 0} Candidates · {kpis.totalRecruiters ?? 0}{" "}
            Recruiters
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Companies
            </span>
            <Building2 className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            {kpis.totalCompanies ?? 0}
          </p>
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            {kpis.verifiedCompanies ?? 0} Verified · {pendingCompanies} Pending
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Total Jobs
            </span>
            <Briefcase className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            {kpis.totalJobs ?? 0}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Active &amp; archived listings
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Total Applications
            </span>
            <FileText className="w-5 h-5 text-purple-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            {kpis.totalApplications ?? 0}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Submitted across all companies
          </p>
        </div>
      </div>

      {/* Recharts Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Monthly Application Trends (Last 6 Months)
          </h2>
          {monthlyTrends.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500">
              No monthly application data yet.
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar
                    dataKey="count"
                    name="Applications"
                    fill="#4f46e5"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Application Status Breakdown
          </h2>
          {!hasStatusData ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500">
              No application status data yet.
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusBreakdown.filter((item) => item.count > 0)}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={3}
                  >
                    {statusBreakdown
                      .filter((item) => item.count > 0)
                      .map((entry) => (
                        <Cell
                          key={entry.status}
                          fill={STATUS_COLORS[entry.status] || "#64748b"}
                        />
                      ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
