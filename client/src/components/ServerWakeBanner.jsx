import { useEffect, useRef, useState } from "react";

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const SHOW_BANNER_DELAY_MS = 3000;
const REQUEST_TIMEOUT_MS = 65000;
const MAX_WAIT_ATTEMPTS = 3;
const RETRY_DELAY_MS = 3000;

export default function ServerWakeBanner({ onServerReady }) {
  // status: "idle" | "waking" | "ready" | "error"
  const [status, setStatus] = useState("idle");
  const [elapsed, setElapsed] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const startedAtRef = useRef(0);
  const onReadyRef = useRef(onServerReady);

  useEffect(() => {
    onReadyRef.current = onServerReady;
  }, [onServerReady]);

  useEffect(() => {
    if (!API_BASE) return undefined;

    let cancelled = false;
    let activeController = null;
    let showTimer = null;
    let elapsedTimer = null;
    let hideTimer = null;
    let retryTimer = null;
    let bannerShown = false;

    startedAtRef.current = Date.now();
    setDismissed(false);
    setElapsed(0);
    setStatus("idle");

    // Reveal the notice only if /api/health takes longer than 3 seconds
    showTimer = setTimeout(() => {
      if (cancelled) return;
      bannerShown = true;
      setStatus("waking");
      setElapsed(Math.floor((Date.now() - startedAtRef.current) / 1000));
      elapsedTimer = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startedAtRef.current) / 1000));
      }, 1000);
    }, SHOW_BANNER_DELAY_MS);

    const pingHealth = async (attempt = 1) => {
      if (cancelled) return;
      activeController = new AbortController();
      const timeoutId = setTimeout(
        () => activeController?.abort(),
        REQUEST_TIMEOUT_MS
      );

      try {
        const res = await fetch(`${API_BASE}/health`, {
          method: "GET",
          cache: "no-store",
          signal: activeController.signal,
        });
        clearTimeout(timeoutId);

        if (cancelled) return;

        if (res.ok) {
          clearTimeout(showTimer);
          clearInterval(elapsedTimer);

          if (bannerShown) {
            onReadyRef.current?.();
            setStatus("ready");
            hideTimer = setTimeout(() => {
              if (!cancelled) setStatus("idle");
            }, 2500);
          } else {
            setStatus("idle");
          }
          return;
        }

        // Retry transient gateway errors while Render wakes up
        if (
          [502, 503, 504].includes(res.status) &&
          attempt < MAX_WAIT_ATTEMPTS
        ) {
          retryTimer = setTimeout(
            () => pingHealth(attempt + 1),
            RETRY_DELAY_MS
          );
          return;
        }

        throw new Error(`Health check returned ${res.status}`);
      } catch {
        clearTimeout(timeoutId);
        if (cancelled) return;

        if (attempt < MAX_WAIT_ATTEMPTS) {
          retryTimer = setTimeout(
            () => pingHealth(attempt + 1),
            RETRY_DELAY_MS
          );
        } else {
          clearTimeout(showTimer);
          clearInterval(elapsedTimer);
          setStatus("error");
        }
      }
    };

    pingHealth(1);

    return () => {
      cancelled = true;
      activeController?.abort();
      clearTimeout(showTimer);
      clearInterval(elapsedTimer);
      clearTimeout(hideTimer);
      clearTimeout(retryTimer);
    };
  }, [retryTick]);

  if (dismissed || status === "idle") return null;

  if (status === "ready") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed top-4 left-1/2 z-50 w-[92%] max-w-xl -translate-x-1/2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 shadow-lg"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <p className="font-medium">
              Server is awake and connected — you’re good to go!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="rounded px-1.5 py-0.5 text-emerald-700 hover:bg-emerald-100"
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div
        role="alert"
        className="fixed top-4 left-1/2 z-50 w-[92%] max-w-xl -translate-x-1/2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900 shadow-lg"
      >
        <div className="flex items-center justify-between gap-3">
          <p>
            Could not reach the backend server right now. It may still be
            restarting.
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setRetryTick((n) => n + 1)}
              className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-medium text-white hover:bg-rose-700"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="rounded px-1.5 py-0.5 text-rose-700 hover:bg-rose-100"
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 left-1/2 z-50 w-[92%] max-w-xl -translate-x-1/2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 shadow-lg"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="mt-1 inline-block h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
          <div>
            <p className="font-medium">
              Waking up cloud backend ({elapsed}s)...
            </p>
            <p className="mt-0.5 text-xs text-amber-800">
              Free hosting pauses after 15 minutes of inactivity, so the first
              load typically takes about a minute. Subsequent clicks should be
              much faster.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="rounded px-1.5 py-0.5 text-amber-800 hover:bg-amber-100"
          aria-label="Dismiss message"
        >
          ×
        </button>
      </div>
    </div>
  );
}
