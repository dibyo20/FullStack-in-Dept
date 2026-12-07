const RequestHistory = ({ history, onClear }) => {
  return (
    <section className="glass-panel overflow-hidden" aria-labelledby="history-title">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-5 sm:px-6">
        <div>
          <p className="eyebrow mb-2">ACTIVITY LOG</p>
          <div className="flex items-center gap-3">
            <h2 className="section-title" id="history-title">
              Request history
            </h2>
            <span className="count-chip">{history.length}</span>
          </div>
        </div>
        <button
          className="button-clear"
          onClick={onClear}
          disabled={history.length === 0}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" />
          </svg>
          Clear history
        </button>
      </div>

      {history.length === 0 ? (
        <div className="history-empty">
          <span className="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M5 5h14v14H5zM8 9h8M8 12h8M8 15h5" />
            </svg>
          </span>
          <p className="text-sm font-medium text-slate-300">No requests yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Your recent traffic will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="history-table w-full min-w-[620px] text-left">
            <thead>
              <tr>
                <th scope="col">Request ID</th>
                <th scope="col">Backend</th>
                <th scope="col">Port</th>
                <th scope="col">Status</th>
                <th scope="col">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.id}>
                  <td className="font-mono text-slate-500" title={item.id}>
                    {item.id.slice(0, 8)}
                  </td>
                  <td className="font-medium text-slate-200">{item.instance}</td>
                  <td className="font-mono text-slate-400">{item.port || "—"}</td>
                  <td>
                    <span
                      className={`table-status ${
                        item.success ? "table-status-success" : "table-status-failed"
                      }`}
                    >
                      <span className="status-dot" />
                      {item.success ? "Success" : "Failed"}
                    </span>
                  </td>
                  <td className="text-slate-500">
                    {new Date(item.timestamp).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default RequestHistory;