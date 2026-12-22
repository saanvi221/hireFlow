import { useCallback, useState } from "react";
import CookieBanner from "./components/CookieBanner";
import ServerWakeBanner from "./components/ServerWakeBanner";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import RoleRoute from "./components/RoleRoute";
import BrowseJobs from "./pages/BrowseJobs";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MyApplications from "./pages/MyApplications";
import CandidateProfile from "./pages/CandidateProfile";
import RecruiterCompanies from "./pages/RecruiterCompanies";
import RecruiterJobs from "./pages/RecruiterJobs";
import JobApplicants from "./pages/JobApplicants";
import RecruiterAnalytics from "./pages/RecruiterAnalytics";
import AdminDashboard from "./pages/AdminDashboard";
import AdminCompanies from "./pages/AdminCompanies";
import AdminApplicants from "./pages/AdminApplicants";

const App = () => {
  const [serverReadyKey, setServerReadyKey] = useState(0);

  const handleServerReady = useCallback(() => {
    setServerReadyKey((k) => k + 1);
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen bg-slate-50 text-slate-900">
          <Toaster
            position="top-center"
            gutter={10}
            containerStyle={{
              top: 76,
              left: 16,
              right: 16,
            }}
            toastOptions={{
              duration: 3500,
              className: "hireflow-toast",
              style: {
                maxWidth: "min(420px, calc(100vw - 32px))",
                padding: "12px 16px",
                borderRadius: "12px",
                background: "#ffffff",
                color: "#0f172a",
                border: "1px solid #e2e8f0",
                boxShadow:
                  "0 10px 25px -5px rgba(15, 23, 42, 0.12), 0 4px 10px -2px rgba(15, 23, 42, 0.06)",
                fontSize: "14px",
                fontWeight: 500,
                lineHeight: "1.45",
              },
              success: {
                iconTheme: {
                  primary: "#10b981",
                  secondary: "#ffffff",
                },
                style: {
                  border: "1px solid #a7f3d0",
                  background: "#ffffff",
                },
              },
              error: {
                duration: 4500,
                iconTheme: {
                  primary: "#ef4444",
                  secondary: "#ffffff",
                },
                style: {
                  border: "1px solid #fecaca",
                  background: "#ffffff",
                },
              },
            }}
          />

          <Navbar />
          {/* Render cold-start wake-up banner */}
          <ServerWakeBanner onServerReady={handleServerReady} />
          {/* Cookie consent banner */}
          <CookieBanner />
          <main>
            <Routes>
              {/* Public & Auth Routes */}
              <Route
                path="/"
                element={<BrowseJobs key={serverReadyKey} />}
              />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Candidate Routes */}
              <Route
                path="/my-applications"
                element={
                  <RoleRoute allowedRoles={["candidate"]}>
                    <MyApplications />
                  </RoleRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <RoleRoute allowedRoles={["candidate"]}>
                    <CandidateProfile />
                  </RoleRoute>
                }
              />

              {/* Recruiter Routes */}
              <Route
                path="/recruiter/company"
                element={
                  <RoleRoute allowedRoles={["recruiter"]}>
                    <RecruiterCompanies />
                  </RoleRoute>
                }
              />
              <Route
                path="/recruiter/jobs"
                element={
                  <RoleRoute allowedRoles={["recruiter"]}>
                    <RecruiterJobs />
                  </RoleRoute>
                }
              />
              <Route
                path="/recruiter/jobs/:id/applicants"
                element={
                  <RoleRoute allowedRoles={["recruiter"]}>
                    <JobApplicants />
                  </RoleRoute>
                }
              />
              <Route
                path="/recruiter/analytics"
                element={
                  <RoleRoute allowedRoles={["recruiter"]}>
                    <RecruiterAnalytics />
                  </RoleRoute>
                }
              />

              {/* Super Admin Routes */}
              <Route
                path="/admin"
                element={
                  <RoleRoute allowedRoles={["admin"]}>
                    <AdminDashboard />
                  </RoleRoute>
                }
              />
              <Route
                path="/admin/companies"
                element={
                  <RoleRoute allowedRoles={["admin"]}>
                    <AdminCompanies />
                  </RoleRoute>
                }
              />
              <Route
                path="/admin/applicants"
                element={
                  <RoleRoute allowedRoles={["admin"]}>
                    <AdminApplicants />
                  </RoleRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
