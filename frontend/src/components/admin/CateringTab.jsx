import { useCallback, useEffect, useState } from "react";
import { restaurantApi } from "../../services/restaurantApi.js";
import { CATERING_STATUS_LABELS } from "../../utils/siteConfig.js";
import { FormError } from "../common/FormParts.jsx";

export function CateringTab() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    restaurantApi.getCatering().then(setRows).catch((err) => setError(err.message));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(row, status) {
    let notes = row.agreed_menu_notes;
    if (status === "menu_agreed") {
      const entered = window.prompt("Menu agreed with the customer:", notes || "");
      if (entered === null) return;
      notes = entered;
    }
    try {
      await restaurantApi.updateCateringStatus(row.id, status, notes);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card">
      <h2 style={{ margin: "0 0 1rem", fontSize: "1.25rem" }}>Catering enquiries</h2>
      <FormError message={error} />
      {rows.length === 0 ? (
        <p style={{ margin: 0, color: "var(--muted-foreground)" }}>No catering enquiries yet.</p>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Customer</th><th>Event</th><th>Guests</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.name}</strong><div style={{ fontSize: "0.78rem", color: "var(--muted-foreground)" }}>{r.phone}</div></td>
                  <td>{r.event_type} · {r.event_date}{r.agreed_menu_notes && <div style={{ fontSize: "0.78rem", color: "var(--success)" }}>Menu: {r.agreed_menu_notes}</div>}</td>
                  <td>{r.guests}</td>
                  <td>
                    <span className={`badge ${r.status === "menu_agreed" ? "badge--success" : r.status === "rejected" ? "badge--danger" : "badge--warn"}`}>
                      {CATERING_STATUS_LABELS[r.status] || r.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                      {r.status !== "menu_agreed" && <button type="button" className="btn btn--primary btn--sm" onClick={() => setStatus(r, "menu_agreed")}>Menu agreed</button>}
                      {r.status !== "rejected" && <button type="button" className="btn btn--outline btn--sm" onClick={() => setStatus(r, "rejected")}>Reject</button>}
                      {r.status === "rejected" && <button type="button" className="btn btn--ghost btn--sm" onClick={() => setStatus(r, "new")}>Undo rejection</button>}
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
