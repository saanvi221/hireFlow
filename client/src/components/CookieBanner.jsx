
import { useEffect, useState } from "react";
import { Cookie, ShieldCheck } from "lucide-react";
import LegalModal from "./LegalModal";

const CONSENT_KEY = "hireflow_cookie_consent";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);

  useEffect(() => {
    const savedChoice = localStorage.getItem(CONSENT_KEY);

    if (!savedChoice) {
      setVisible(true);
    }
  }, []);

  const handleChoice = (choice) => {
    localStorage.setItem(
      CONSENT_KEY,
      JSON.stringify({
        choice,
        timestamp: new Date().toISOString(),
      })
    );

    setVisible(false);
  };

  if (!visible && !showPolicy) return null;

  return (
    <>
      {visible && (
        <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-2xl backdrop-blur-md sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Cookie className="h-5 w-5" />
              </span>

              <div className="space-y-1">
                <p className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  We use essential cookies for secure login
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                </p>

                <p className="text-xs leading-relaxed text-slate-600">
                  HireFlow uses strictly necessary authentication cookies
                  to maintain your secure login session.{" "}
                  <button
                    type="button"
                    onClick={() => setShowPolicy(true)}
                    className="font-semibold text-indigo-600 underline"
                  >
                    Read Cookie Policy
                  </button>
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => handleChoice("essential_only")}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:flex-none"
              >
                Essential Only
              </button>

              <button
                type="button"
                onClick={() => handleChoice("accepted")}
                className="flex-1 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 sm:flex-none"
              >
                Accept Cookies
              </button>
            </div>
          </div>
        </div>
      )}

      {showPolicy && (
        <LegalModal
          initialTab="privacy"
          onClose={() => setShowPolicy(false)}
        />
      )}
    </>
  );
}
