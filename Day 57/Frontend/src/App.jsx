import { useState } from "react";
import BackendCard from "./components/BackendCard";
import RequestHistory from "./components/RequestHistory";

const App = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [backendCount, setBackendCount] = useState(0);

  const request = async () => {
    const response = await fetch("/api");
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    return response.json();
  };

  const sendRequest = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await request();
      setHistory((previous) => [
        {
          ...data,
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          success: true,
        },
        ...previous,
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const sendMultipleRequests = async () => {
    setLoading(true);
    setError("");
    try {
      const results = await Promise.all(
        Array.from({ length: 10 }, () => request()),
      );

      const formattedResults = results.map((data) => ({
        ...data,
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        success: true,
      }));

      setHistory((previous) => [...formattedResults, ...previous]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    setHistory([]);
    setError("");
  };

  const backendCounts = history.reduce((counts, item) => {
    counts[item.instance] = (counts[item.instance] || 0) + 1;
    return counts;
  }, {});
  const busiestBackend = Object.entries(backendCounts).sort(
    ([, firstCount], [, secondCount]) => secondCount - firstCount,
  )[0];

  return (
    <main className="dashboard-shell mx-auto min-h-screen w-full max-w-[1440px] px-5 pb-12 pt-6 sm:px-8 lg:px-12">
      <header className="mb-12 flex items-center justify-between gap-4">
        <a className="flex items-center gap-3" href="/" aria-label="Balancer home">
          <span className="brand-mark">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 7h6m4 0h6M4 17h6m4 0h6M7 4v6m10 4v6" />
              <circle cx="7" cy="7" r="2" />
              <circle cx="17" cy="17" r="2" />
            </svg>
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-white">
            Flow<span className="text-cyan-300">grid</span>
          </span>
        </a>
        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-slate-500 sm:inline">
            LOAD BALANCER
          </span>
          <span className="environment-tag">LOCAL ENVIRONMENT</span>
        </div>
      </header>

      <section className="mb-8 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-3">OVERVIEW / DASHBOARD</p>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Load balancer
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
            Monitor your backend nodes and test request distribution in real time.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-xs text-slate-300 sm:self-auto">
          <span className="live-dot" />
          Monitoring active
        </div>
      </section>

      <section aria-label="Request summary" className="mb-6 grid gap-4 sm:grid-cols-3">
        <article className="glass-panel metric-card">
          <div className="flex items-start justify-between">
            <p className="metric-label">Total requests</p>
            <span className="metric-icon text-cyan-300">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </div>
          <p className="metric-value">{history.length.toLocaleString()}</p>
          <p className="metric-note">Requests sent this session</p>
        </article>
        <article className="glass-panel metric-card">
          <div className="flex items-start justify-between">
            <p className="metric-label">Backend nodes</p>
            <span className="metric-icon text-violet-300">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="4" y="4" width="16" height="6" rx="2" />
                <rect x="4" y="14" width="16" height="6" rx="2" />
                <path d="M8 7h.01M8 17h.01M12 7h5M12 17h5" />
              </svg>
            </span>
          </div>
          <p className="metric-value">{String(backendCount).padStart(2, "0")}</p>
          <p className="metric-note">Configured backend instances</p>
        </article>
        <article className="glass-panel metric-card">
          <div className="flex items-start justify-between">
            <p className="metric-label">Most requests served</p>
            <span className="metric-icon text-emerald-300">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 18V6m0 12h16M8 15l3-4 3 2 5-6" />
              </svg>
            </span>
          </div>
          <p className="metric-value text-[25px]">
            {busiestBackend ? busiestBackend[0] : "—"}
          </p>
          <p className="metric-note">
            {busiestBackend
              ? `${busiestBackend[1]} request${busiestBackend[1] === 1 ? "" : "s"}`
              : "Waiting for your first request"}
          </p>
        </article>
      </section>

      <section className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]">
        <article className="glass-panel request-panel">
          <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="eyebrow mb-2">TRAFFIC CONTROL</p>
              <h2 className="section-title">Request testing</h2>
              <p className="mt-1.5 text-sm text-slate-400">
                Send traffic through the load balancer.
              </p>
            </div>
            <span className="endpoint-chip">
              <span className="text-emerald-300">GET</span>
              <span className="text-slate-400">/api/request</span>
            </span>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              className="button-primary"
              onClick={sendRequest}
              disabled={loading}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
              Send single request
            </button>
            <button
              className="button-secondary"
              onClick={sendMultipleRequests}
              disabled={loading}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01" />
              </svg>
              {loading ? "Sending requests..." : "Send 10 requests"}
            </button>
          </div>
          {error && (
            <p className="error-banner mt-5" role="alert">
              <span className="font-semibold">Request error</span>
              <span>{error}</span>
            </p>
          )}
          <div className="mt-7 flex items-center gap-2 border-t border-white/[0.07] pt-5 text-xs text-slate-500">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300/80" />
            Requests are routed by your configured NGINX load balancer.
          </div>
        </article>

        <article className="glass-panel distribution-panel">
          <div className="mb-6 flex items-start justify-between">
            <div>
              <p className="eyebrow mb-2">LIVE SESSION</p>
              <h2 className="section-title">Traffic distribution</h2>
            </div>
            <span className="text-xs text-slate-500">{history.length} total</span>
          </div>
          {Object.keys(backendCounts).length === 0 ? (
            <div className="distribution-empty">
              <span className="mb-3 block text-2xl text-slate-600">↗</span>
              <p className="text-sm text-slate-300">No traffic yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Send a request to see the distribution.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {Object.entries(backendCounts).map(([instance, count]) => {
                const percentage = Math.round((count / history.length) * 100);
                return (
                  <div key={instance}>
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">{instance}</span>
                      <span className="text-slate-400">
                        {count} <span className="text-slate-600">/</span>{" "}
                        {percentage}%
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>
      </section>

      <BackendCard onBackendsChange={setBackendCount} />
      <RequestHistory history={history} onClear={clearHistory} />

      <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-white/[0.06] pt-5 text-xs text-slate-600 sm:flex-row">
        <span>Flowgrid Load Balancer Dashboard</span>
        <span>Built for visibility. Designed for control.</span>
      </footer>
    </main>
  );
};

export default App;