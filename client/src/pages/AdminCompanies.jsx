import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Building2,
  CheckCircle2,
  Clock,
  Globe,
  MapPin,
  ShieldCheck,
  ShieldX,
} from "lucide-react";
import api from "../api/axios";

export default function AdminCompanies() {
  const [companies, setCompanies] = useState([]);
  const [filter, setFilter] = useState("all"); // all | pending | verified
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchCompanies = async (activeFilter) => {
    setLoading(true);
    try {
      const params = {};
      if (activeFilter === "pending") params.isVerified = "false";
      if (activeFilter === "verified") params.isVerified = "true";

      const res = await api.get("/companies", { params });
      const payload = res.data?.data ?? res.data;
      const list = Array.isArray(payload)
        ? payload
        : payload?.companies || [];
      setCompanies(list);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load companies");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies(filter);
  }, [filter]);

  const handleToggleVerify = async (company) => {
    setUpdatingId(company._id);
    const nextStatus = !company.isVerified;
    try {
      await api.patch(`/companies/${company._id}/verify`, {
        isVerified: nextStatus,
      });
      toast.success(
        nextStatus
          ? `${company.name} approved and verified!`
          : `${company.name} set back to pending`
      );
      setCompanies((prev) =>
        prev
          .map((c) =>
            c._id === company._id ? { ...c, isVerified: nextStatus } : c
          )
          .filter((c) => {
            if (filter === "pending") return !c.isVerified;
            if (filter === "verified") return c.isVerified;
            return true;
          })
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Could not update verification status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Company Verifications
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Review recruiter company profiles and approve them to unlock job
            posting.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 self-start">
          {[
            { key: "all", label: "All" },
            { key: "pending", label: "Pending" },
            { key: "verified", label: "Verified" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition ${
                filter === tab.key
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-44 bg-slate-200 rounded-xl" />
          ))}
        </div>
      ) : companies.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Building2 className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="text-slate-700 font-medium">
            No companies found in this category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {companies.map((company) => (
            <div
              key={company._id}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {company.logoUrl ? (
                      <img
                        src={company.logoUrl}
                        alt={company.name}
                        className="w-12 h-12 rounded-lg object-cover border border-slate-200"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-lg border border-indigo-100">
                        {company.name?.charAt(0)?.toUpperCase() || "C"}
                      </div>
                    )}
                    <div>
                      <h2 className="font-semibold text-slate-900 text-lg">
                        {company.name}
                      </h2>
                      <p className="text-xs text-slate-500">
                        Recruiter: {company.ownerId?.name || "Unknown"} (
                        {company.ownerId?.email || "No email"})
                      </p>
                    </div>
                  </div>

                  {company.isVerified ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                      <Clock className="w-3.5 h-3.5" />
                      Pending
                    </span>
                  )}
                </div>

                {company.description && (
                  <p className="text-sm text-slate-600 line-clamp-2">
                    {company.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  {company.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {company.location}
                    </span>
                  )}
                  {company.website && (
                    <a
                      href={
                        company.website.startsWith("http")
                          ? company.website
                          : `https://${company.website}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      {company.website}
                    </a>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => handleToggleVerify(company)}
                  disabled={updatingId === company._id}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50 ${
                    company.isVerified
                      ? "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200"
                      : "bg-emerald-600 text-white hover:bg-emerald-700"
                  }`}
                >
                  {company.isVerified ? (
                    <>
                      <ShieldX className="w-4 h-4" />
                      {updatingId === company._id
                        ? "Updating..."
                        : "Revoke Verification"}
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      {updatingId === company._id
                        ? "Approving..."
                        : "Approve Company"}
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
