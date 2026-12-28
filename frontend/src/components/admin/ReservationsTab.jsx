import { useCallback, useEffect, useState } from "react";
import { Check } from "lucide-react";
import { restaurantApi } from "../../services/restaurantApi.js";
import { RESERVATION_STATUS_LABELS } from "../../utils/siteConfig.js";
import { FormError } from "../common/FormParts.jsx";

export function ReservationsTab() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    restaurantApi.getReservations().then(setRows).catch((err) => setError(err.message));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(id, status) {
    try {
      await restaurantApi.updateReservationStatus(id, status);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card">
      <h2 style={{ margin: "0 0 1rem", fontSize: "1.25rem" }}>Table booking requests</h2>
      <FormError message={error} />
      {rows.length === 0 ? (
        <p style={{ margin: 0, color: "var(--muted-foreground)" }}>No table requests yet.</p>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Guest</th><th>Visit</th><th>Guests</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.name}</strong><div style={{ fontSize: "0.78rem", color: "var(--muted-foreground)" }}>{r.phone}</div></td>
                  <td>{r.reservation_date} · {r.reservation_time}</td>
                  <td>{r.guests}</td>
                  <td>
                    <span className={`badge ${r.status === "confirmed" ? "badge--success" : r.status === "declined" ? "badge--danger" : "badge--warn"}`}>
                      {RESERVATION_STATUS_LABELS[r.status] || r.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                      {r.status !== "confirmed" && <button type="button" className="btn btn--primary btn--sm" onClick={() => setStatus(r.id, "confirmed")}><Check size={14} /> Confirm</button>}
                      {r.status !== "declined" && <button type="button" className="btn btn--outline btn--sm" onClick={() => setStatus(r.id, "declined")}>Decline</button>}
                      {r.status !== "new" && <button type="button" className="btn btn--ghost btn--sm" onClick={() => setStatus(r.id, "new")}>Undo</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
