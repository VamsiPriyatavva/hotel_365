import { formatRupees } from "../../utils/siteConfig.js";

export function BreakdownCard({ title, rows, total, map }) {
  return (
    <div className="card" style={{ display: "grid", gap: "0.75rem" }}>
      <h3 style={{ margin: 0, fontSize: "1.05rem" }}>{title}</h3>
      {rows.length === 0 ? (
        <p style={{ margin: 0, color: "var(--muted-foreground)", fontSize: "0.88rem" }}>
          No data yet.
        </p>
      ) : (
        rows.map((r) => {
          const pct = total > 0 ? Math.round((r.revenue / total) * 100) : 0;
          return (
            <div key={r.label} className="bar-row">
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem" }}>
                <strong>
                  {map[r.label] || r.label} ({r.count})
                </strong>
                <span>
                  {formatRupees(r.revenue)} · {pct}%
                </span>
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${Math.max(pct, 3)}%` }} />
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
