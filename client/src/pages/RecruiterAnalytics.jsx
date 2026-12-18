import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  TrendingUp,
} from "lucide-react";
import api from "../api/axios";

const STATUS_COLORS = {
  Pending: "#f59e0b",
  "In Review": "#0ea5e9",
  Interview: "#6366f1",
  Accepted: "#10b981",
  Rejected: "#f43f5e",
};

const RecruiterAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await api.get("/analytics/recruiter");
        setAnalytics(data.data);
      } catch (error) {
        toast.error(error?.response?.data?.message || "Failed to load recruiter analytics");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      </div>
    );
  }

  const summary = analytics?.summary || {};
  const statusBreakdown = (analytics?.statusBreakdown || []).filter((item) => item.count > 0);
  const applicantsPerJob = analytics?.applicantsPerJob || [];

  const kpiCards = [
    { label: "Total Companies", value: summary.totalCompanies ?? 0, icon: Building2 },
    { label: "Total Jobs", value: summary.totalJobs ?? 0, icon: Briefcase },
    { label: "Open Jobs", value: summary.openJobs ?? 0, icon: CheckCircle2 },
    { label: "Total Applications", value: summary.totalApplications ?? 0, icon: FileText },
    { label: "Accepted", value: summary.acceptedCount ?? 0, icon: Award },
    { label: "Acceptance Rate", value: `${summary.acceptanceRate ?? 0}%`, icon: TrendingUp },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Recruiter Analytics</h1>
        <p className="mt-1 text-sm text-slate-500">
          Pipeline metrics and applicant distributions across your posted roles.
        </p>
      </div>

      {/* 6 Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900">{card.value}</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Applicants per Job BarChart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">Applicants per Job</h2>
          <p className="mt-0.5 text-xs text-slate-500">Total applications received per role</p>

          {applicantsPerJob.length === 0 ? (
            <div className="flex h-72 items-center justify-center text-sm text-slate-500">
              No posted jobs yet to display applicant metrics.
            </div>
          ) : (
            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={applicantsPerJob} margin={{ top: 10, right: 16, left: -12, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="jobTitle"
                    tick={{ fontSize: 11, fill: "#475569" }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={55}
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#475569" }} />
                  <Tooltip />
                  <Bar dataKey="applicants" name="Applicants" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Status Breakdown Donut PieChart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">Application Status Breakdown</h2>
          <p className="mt-0.5 text-xs text-slate-500">Distribution across hiring stages</p>

          {statusBreakdown.length === 0 ? (
            <div className="flex h-72 items-center justify-center text-sm text-slate-500">
              No applications received yet.
            </div>
          ) : (
            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusBreakdown}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                  >
                    {statusBreakdown.map((entry) => (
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
};

export default RecruiterAnalytics;
