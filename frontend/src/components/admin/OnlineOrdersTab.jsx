import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { restaurantApi } from "../../services/restaurantApi.js";
import {
  ORDER_TYPE_LABELS,
  PAYMENT_LABELS,
  formatDateTime,
  formatRupees,
} from "../../utils/siteConfig.js";
import { FormError } from "../common/FormParts.jsx";

export function OnlineOrdersTab({ onViewBill }) {
  const [filter, setFilter] = useState("all");
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    restaurantApi
      .getOnlineOrders({ status: filter })
      .then(setOrders)
      .catch((err) => setError(err.message || "Online bills could not be loaded."));
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleComplete(order) {
    try {
      await restaurantApi.setOnlineOrderStatus(order.id, order.completed_at === null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function markPaid(order) {
    try {
      await restaurantApi.setOnlineOrderPayment(
        order.id,
        order.payment_status === "paid" ? "unpaid" : "paid",
        order.payment_method
      );
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
        <div className="segmented">
          {["all", "open", "completed"].map((s) => (
            <button key={s} type="button" className={filter === s ? "active" : ""} onClick={() => setFilter(s)}>
              {s === "all" ? "All" : s === "open" ? "Open" : "Completed"}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn--outline btn--sm" onClick={load}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>
      <FormError message={error} />
      <div className="card">
        {orders.length === 0 ? (
          <p style={{ margin: 0, color: "var(--muted-foreground)" }}>No online orders found.</p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>Bill</th><th>Customer</th><th>Type</th><th>Payment</th><th>Status</th><th>Total</th><th>Actions</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.bill_reference}</strong><div style={{ fontSize: "0.75rem", color: "var(--muted-foreground)" }}>{formatDateTime(o.created_at)}</div></td>
                    <td>{o.customer_name}<div style={{ fontSize: "0.78rem", color: "var(--muted-foreground)" }}>{o.customer_phone}</div></td>
                    <td>{ORDER_TYPE_LABELS[o.order_type]}</td>
                    <td><span className={`badge ${o.payment_status === "paid" ? "badge--success" : "badge--warn"}`}>{PAYMENT_LABELS[o.payment_method]} · {o.payment_status}</span></td>
                    <td><span className={`badge ${o.completed_at ? "badge--success" : ""}`}>{o.completed_at ? "Completed" : "Open"}</span></td>
                    <td><strong>{formatRupees(o.total_amount)}</strong></td>
                    <td>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                        <button type="button" className="btn btn--outline btn--sm" onClick={() => onViewBill(o)}>View</button>
                        <button type="button" className="btn btn--outline btn--sm" onClick={() => markPaid(o)}>
                          {o.payment_status === "paid" ? "Mark unpaid" : "Mark paid"}
                        </button>
                        <button type="button" className="btn btn--primary btn--sm" onClick={() => toggleComplete(o)}>
                          {o.completed_at ? "Reopen" : "Complete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
