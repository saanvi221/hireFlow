
import { useEffect } from "react";
import { X, ShieldCheck, FileText, Cookie } from "lucide-react";

export default function LegalModal({ initialTab = "terms", onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const isPrivacy = initialTab === "privacy";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              {isPrivacy ? (
                <Cookie className="h-5 w-5" />
              ) : (
                <FileText className="h-5 w-5" />
              )}
            </span>

            <div>
              <h2 id="legal-modal-title" className="text-lg font-extrabold text-slate-900">
                {isPrivacy
                  ? "Privacy & Cookie Policy"
                  : "Terms & Conditions"}
              </h2>
              <p className="text-xs text-slate-500">
                Last updated: December 2026
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 text-sm leading-relaxed text-slate-600">
          {isPrivacy ? (
            <>
              <section className="space-y-1.5">
                <h3 className="font-bold text-slate-900">
                  1. Essential Authentication Cookies
                </h3>
                <p>
                  HireFlow uses strictly necessary HttpOnly and Secure cookies
                  to maintain your JWT login session. These cookies cannot be
                  read by client-side JavaScript and are not used for
                  third-party advertising.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-bold text-slate-900">
                  2. Data & Resume Storage
                </h3>
                <p>
                  Account information, skills and applications are stored
                  using MongoDB Atlas. Passwords are stored as hashes.
                  Uploaded PDF resumes may be hosted through Cloudinary.
                  Access is subject to your account permissions and platform
                  functionality.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-bold text-slate-900">
                  3. Transactional Email Notifications
                </h3>
                <p>
                  Your email address may be used through our configured
                  email service to deliver application updates, recruiter
                  notifications and interview information.
                </p>
              </section>
            </>
          ) : (
            <>
              <section className="space-y-1.5">
                <h3 className="font-bold text-slate-900">
                  1. Account Responsibility
                </h3>
                <p>
                  You are responsible for keeping your login credentials
                  secure and providing accurate profile or company details.
                  Attempting to bypass role-based access controls, scrape
                  data or abuse API endpoints is prohibited.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-bold text-slate-900">
                  2. Candidate & Recruiter Conduct
                </h3>
                <p>
                  Candidates should upload authentic PDF resumes free of
                  malicious content. Recruiters should post legitimate roles
                  and handle applicant information confidentially.
                  Platform administrators may take action against policy
                  violations.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-bold text-slate-900">
                  3. Portfolio & Demo Disclaimer
                </h3>
                <p>
                  HireFlow is an educational and portfolio hiring platform.
                  Do not upload sensitive government identification or
                  confidential financial documents.
                </p>
              </section>
            </>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <ShieldCheck className="h-4 w-4" />
            Secure Session Information
          </span>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
