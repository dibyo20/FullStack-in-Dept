import { useEffect, useState } from "react";

const BackendCard = ({ onBackendsChange }) => {
  const [servers, setServers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const checkHealth = async () => {
      try {
        const response = await fetch("/api/backends");
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        if (!Array.isArray(data.backends)) {
          throw new Error("Backend status response is invalid");
        }

        if (isMounted) {
          setServers(data.backends);
          setError("");
          onBackendsChange(data.backends.length);
        }
      } catch (healthError) {
        if (isMounted) {
          setError(healthError.message);
        }
      }
    };

    const initialCheck = setTimeout(checkHealth, 0);
    const interval = setInterval(checkHealth, 5000);
    return () => {
      isMounted = false;
      clearTimeout(initialCheck);
      clearInterval(interval);
    };
  }, [onBackendsChange]);

  return (
    <section className="glass-panel mb-6 p-5 sm:p-6" aria-labelledby="backend-title">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2">INFRASTRUCTURE</p>
          <h2 className="section-title" id="backend-title">
            Backend servers
          </h2>
        </div>
        <span className="flex items-center gap-2 text-xs text-slate-500">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
          Health checks every 5 seconds
        </span>
      </div>

      {error && (
        <p className="error-banner mb-4" role="alert">
          <span className="font-semibold">Unable to load backend status</span>
          <span>{error}</span>
        </p>
      )}

      {servers.length === 0 && !error ? (
        <p className="py-8 text-center text-sm text-slate-500">
          Loading configured backend servers...
        </p>
      ) : (
        <div className="grid gap-3 md:grid-cols-3">
          {servers.map((server) => {
            const isDown = server.status === "down";
            return (
              <article
                className="backend-card"
                key={`${server.name}-${server.port}`}
                aria-label={`${server.name} status: ${server.status}`}
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="server-icon">
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <rect x="4" y="4" width="16" height="6" rx="2" />
                      <rect x="4" y="14" width="16" height="6" rx="2" />
                      <path d="M8 7h.01M8 17h.01" />
                    </svg>
                  </span>
                  <span
                    className={`status-pill ${isDown ? "status-down" : "status-up"}`}
                  >
                    <span className="status-dot" />
                    {server.status}
                  </span>
                </div>
                <h3 className="text-sm font-medium text-slate-100">{server.name}</h3>
                <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs">
                  <span className="text-slate-500">Port</span>
                  <span className="font-mono text-slate-300">{server.port}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Health endpoint</span>
                  <span className="font-mono text-slate-400">/api/health</span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default BackendCard;