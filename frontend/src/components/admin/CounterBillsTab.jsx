import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { restaurantApi } from "../../services/restaurantApi.js";
import {
  ORDER_TYPE_LABELS,
  PAYMENT_LABELS,
  formatDateTime,
  formatRupees,
} from "../../utils/siteConfig.js";
import { Field, FormError } from "../common/FormParts.jsx";

export function CounterBillsTab({ onViewBill }) {
  const [bills, setBills] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [search, setSearch] = useState("");
  const [draftLines, setDraftLines] = useState({});
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [orderType, setOrderType] = useState("dine_in");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    restaurantApi.getCounterBills().then(setBills).catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    load();
    restaurantApi.getMenuItems().then(setMenuItems).catch(() => {});
  }, [load]);

  const filteredMenu = menuItems
    .filter((i) => !search.trim() || i.name.toLowerCase().includes(search.toLowerCase()))
    .slice(0, 12);

  const byId = Object.fromEntries(menuItems.map((i) => [i.id, i]));
  const draftTotal = Object.entries(draftLines).reduce(
    (sum, [id, qty]) => sum + (byId[id]?.price || 0) * qty,
    0
  );

  function bumpDish(id, delta) {
    setDraftLines((prev) => {
      const nextQty = (prev[id] || 0) + delta;
      const copy = { ...prev };
      if (nextQty <= 0) delete copy[id];
      else copy[id] = nextQty;
      return copy;
    });
  }

  async function saveBill(e) {
    e.preventDefault();
    setError("");
    const items = Object.entries(draftLines).map(([item_id, quantity]) => ({ item_id, quantity }));
    if (items.length === 0) return setError("Add dishes from the list to start the order.");
    setSaving(true);
    try {
      const created = await restaurantApi.createCounterBill({
        customer_name: customerName.trim() || "Walk-in",
        customer_phone: customerPhone.trim(),
        order_type: orderType,
        payment_method: paymentMethod,
        items,
      });
      setDraftLines({});
      setCustomerName("");
      setCustomerPhone("");
      load();
      onViewBill(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteBill(id) {
    if (!window.confirm("Delete this counter bill?")) return;
    try {
      await restaurantApi.deleteCounterBill(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <div className="card">
        <h2 style={{ margin: "0 0 1rem", fontSize: "1.25rem" }}>New counter bill</h2>
        <form onSubmit={saveBill} style={{ display: "grid", gap: "1rem" }}>
          <div className="form-grid-2">
            <Field id="cb-name" label="Customer / Table (optional)">
              <input id="cb-name" className="field" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Walk-in / Table 4" />
            </Field>
            <Field id="cb-phone" label="Phone (optional)">
              <input id="cb-phone" className="field" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
            </Field>
            <Field id="cb-type" label="Service type">
              <select id="cb-type" className="field" value={orderType} onChange={(e) => setOrderType(e.target.value)}>
                <option value="dine_in">Dine-in</option>
                <option value="takeaway">Takeaway</option>
              </select>
            </Field>
            <Field id="cb-pay" label="Payment">
              <select id="cb-pay" className="field" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="card">Card</option>
              </select>
            </Field>
          </div>
          <Field id="cb-search" label="Choose dishes">
            <input id="cb-search" className="field" placeholder="Type dish name to filter…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </Field>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
            {filteredMenu.map((item) => (
              <button key={item.id} type="button" className="btn btn--outline btn--sm" onClick={() => bumpDish(item.id, 1)}>
                <Plus size={13} /> {item.name} ({formatRupees(item.price)})
              </button>
            ))}
          </div>
          {Object.keys(draftLines).length > 0 && (
            <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.75rem", display: "grid", gap: "0.45rem" }}>
              {Object.entries(draftLines).map(([id, qty]) => {
                const item = byId[id];
                if (!item) return null;
                return (
                  <div key={id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
                    <span>{item.name} × {qty}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      <strong>{formatRupees(item.price * qty)}</strong>
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => bumpDish(id, -1)}>-</button>
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => bumpDish(id, 1)}>+</button>
                    </div>
                  </div>
                );
              })}
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.5rem", fontWeight: 900, fontSize: "1.1rem" }}>
                <span>This order</span>
                <span>{formatRupees(draftTotal)}</span>
              </div>
            </div>
          )}
          <FormError message={error} />
          <button type="submit" disabled={saving} className="btn btn--primary" style={{ justifySelf: "start" }}>
            {saving ? "Saving…" : "Save counter bill"}
          </button>
        </form>
      </div>

      <div className="card">
        <h3 style={{ margin: "0 0 0.85rem", fontSize: "1.15rem" }}>Counter bills</h3>
        {bills.length === 0 ? (
          <p style={{ margin: 0, color: "var(--muted-foreground)" }}>No counter bills yet.</p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>Bill</th><th>Time</th><th>Customer</th><th>Type</th><th>Payment</th><th>Total</th><th>Actions</th></tr></thead>
              <tbody>
                {bills.map((b) => (
                  <tr key={b.id}>
                    <td><strong>{b.bill_reference}</strong></td>
                    <td style={{ fontSize: "0.8rem", color: "var(--muted-foreground)" }}>{formatDateTime(b.created_at)}</td>
                    <td>{b.customer_name}</td>
                    <td>{ORDER_TYPE_LABELS[b.order_type]}</td>
                    <td>{PAYMENT_LABELS[b.payment_method]}</td>
                    <td><strong>{formatRupees(b.total_amount)}</strong></td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button type="button" className="btn btn--outline btn--sm" onClick={() => onViewBill(b)}>View</button>
                        <button type="button" className="btn btn--danger btn--sm" onClick={() => deleteBill(b.id)} aria-label={`Delete ${b.bill_reference}`}>
                          <Trash2 size={14} />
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
