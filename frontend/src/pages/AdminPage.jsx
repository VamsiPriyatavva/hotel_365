import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  CalendarClock,
  Check,
  Eye,
  LogOut,
  PartyPopper,
  Plus,
  ReceiptText,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Upload,
  UtensilsCrossed,
} from "lucide-react";
import { BillViewModal } from "../components/BillViewModal.jsx";
import { Field, FormError, FormSuccess, VegBadge } from "../components/FormParts.jsx";
import { useAuth } from "../hooks/useAuth.jsx";
import { restaurantApi } from "../services/restaurantApi.js";
import {
  CATERING_STATUS_LABELS,
  ORDER_TYPE_LABELS,
  PAYMENT_LABELS,
  RESERVATION_STATUS_LABELS,
  formatDateTime,
  formatRupees,
} from "../utils/siteConfig.js";

const TABS = [
  { id: "analysis", label: "Sales analysis", icon: BarChart3 },
  { id: "online", label: "Online orders", icon: ShoppingBag },
  { id: "bills", label: "Counter bills", icon: ReceiptText },
  { id: "menu", label: "Dishes & prices", icon: UtensilsCrossed },
  { id: "reservations", label: "Table requests", icon: CalendarClock },
  { id: "catering", label: "Catering", icon: PartyPopper },
  { id: "owners", label: "Owners", icon: ShieldCheck },
];

export function AdminPage() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("analysis");
  const [viewBill, setViewBill] = useState(null);

  return (
    <section className="container section-pad">
      <div
        className="no-print"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <div>
          <p style={{ margin: 0, fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--primary)" }}>
            Owner&apos;s area
          </p>
          <h1 style={{ margin: "0.2rem 0 0", fontSize: "2rem", fontWeight: 900 }}>Admin</h1>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span style={{ fontSize: "0.86rem", color: "var(--muted-foreground)" }}>{user?.email}</span>
          <button type="button" onClick={logout} className="btn btn--outline btn--sm">
            <LogOut size={15} />
            Sign out
          </button>
        </div>
      </div>

      <div className="admin-tabs no-scrollbar no-print" role="tablist" aria-label="Admin sections">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              className={`admin-tab ${activeTab === t.id ? "active" : ""}`}
              onClick={() => setActiveTab(t.id)}
            >
              <Icon size={15} />
              {t.label}
            </button>
          );
        })}
      </div>

      {activeTab === "analysis" && <AnalysisTab onViewBill={setViewBill} />}
      {activeTab === "online" && <OnlineOrdersTab onViewBill={setViewBill} />}
      {activeTab === "bills" && <CounterBillsTab onViewBill={setViewBill} />}
      {activeTab === "menu" && <MenuAdminTab />}
      {activeTab === "reservations" && <ReservationsTab />}
      {activeTab === "catering" && <CateringTab />}
      {activeTab === "owners" && <OwnersTab currentUserId={user?.id} />}

      <BillViewModal bill={viewBill} onClose={() => setViewBill(null)} />
    </section>
  );
}

/* === 1. SALES ANALYSIS & BILL SEARCH === */
function AnalysisTab({ onViewBill }) {
  const [days, setDays] = useState(30);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [serviceType, setServiceType] = useState("all");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [billQuery, setBillQuery] = useState("");
  const [billResults, setBillResults] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    const params = {};
    if (fromDate || toDate) {
      if (fromDate) params.from = fromDate;
      if (toDate) params.to = toDate;
    } else if (days > 0) {
      params.days = days;
    }
    if (serviceType !== "all") params.service_type = serviceType;

    restaurantApi
      .getAnalytics(params)
      .then(setData)
      .catch((err) => setError(err.message || "The analysis could not be loaded."))
      .finally(() => setLoading(false));
  }, [days, fromDate, toDate, serviceType]);

  useEffect(() => {
    load();
  }, [load]);

  async function runBillSearch(e) {
    e.preventDefault();
    if (!billQuery.trim()) return;
    try {
      const res = await restaurantApi.searchBills(billQuery.trim());
      setBillResults(res.results);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <form onSubmit={runBillSearch} className="card" style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
        <div style={{ flex: "1 1 260px", position: "relative" }}>
          <Search size={16} style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)", color: "var(--muted-foreground)" }} />
          <input
            className="field"
            style={{ paddingLeft: "2.4rem" }}
            placeholder="Find an online or counter bill by number, name or phone"
            value={billQuery}
            onChange={(e) => setBillQuery(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn--primary">Search</button>
        {billResults && (
          <button type="button" className="btn btn--outline" onClick={() => { setBillResults(null); setBillQuery(""); }}>
            Clear
          </button>
        )}
      </form>

      {billResults && (
        <div className="card">
          <h3 style={{ margin: "0 0 0.75rem", fontSize: "1.1rem" }}>Bill search results ({billResults.length})</h3>
          {billResults.length === 0 ? (
            <p style={{ margin: 0, color: "var(--muted-foreground)" }}>No matching bill found across both series.</p>
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th>Bill</th><th>Source</th><th>Customer</th><th>Total</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {billResults.map((b) => (
                    <tr key={`${b.source}-${b.id}`}>
                      <td><strong>{b.bill_reference}</strong></td>
                      <td><span className="badge">{b.source}</span></td>
                      <td>{b.customer_name}</td>
                      <td><strong>{formatRupees(b.total_amount)}</strong></td>
                      <td>
                        <button type="button" className="btn btn--outline btn--sm" onClick={() => onViewBill(b)}>
                          <Eye size={14} /> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div className="card" style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center", justifyContent: "space-between" }}>
        <div className="segmented">
          {[
            { d: 7, l: "7 days" },
            { d: 30, l: "30 days" },
            { d: 90, l: "90 days" },
            { d: 0, l: "All dates" },
          ].map((p) => (
            <button
              key={p.d}
              type="button"
              className={!fromDate && !toDate && days === p.d ? "active" : ""}
              onClick={() => {
                setFromDate("");
                setToDate("");
                setDays(p.d);
              }}
            >
              {p.l}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
          <input type="date" className="field" style={{ width: "auto", padding: "0.45rem 0.65rem" }} value={fromDate} onChange={(e) => setFromDate(e.target.value)} aria-label="From date" />
          <input type="date" className="field" style={{ width: "auto", padding: "0.45rem 0.65rem" }} value={toDate} onChange={(e) => setToDate(e.target.value)} aria-label="To date" />
          <select className="field" style={{ width: "auto", padding: "0.45rem 0.65rem" }} value={serviceType} onChange={(e) => setServiceType(e.target.value)} aria-label="Service type">
            <option value="all">All services</option>
            <option value="dine_in">Dine-in</option>
            <option value="takeaway">Takeaway</option>
          </select>
          <button type="button" className="btn btn--outline btn--sm" onClick={load}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      <FormError message={error} />

      {loading ? (
        <p style={{ color: "var(--muted-foreground)" }}>Loading sales analysis…</p>
      ) : data ? (
        <>
          <div className="kpi-grid">
            <div className="kpi-card">
              <p className="kpi-card__label">Total revenue</p>
              <p className="kpi-card__value">{formatRupees(data.total_revenue)}</p>
            </div>
            <div className="kpi-card">
              <p className="kpi-card__label">Total orders</p>
              <p className="kpi-card__value">{data.total_orders}</p>
            </div>
            <div className="kpi-card">
              <p className="kpi-card__label">Online revenue</p>
              <p className="kpi-card__value">{formatRupees(data.online_revenue)}</p>
            </div>
            <div className="kpi-card">
              <p className="kpi-card__label">Offline sales</p>
              <p className="kpi-card__value">{formatRupees(data.offline_revenue)}</p>
            </div>
            <div className="kpi-card">
              <p className="kpi-card__label">Open online orders</p>
              <p className="kpi-card__value">{data.open_online_orders}</p>
            </div>
            <div className="kpi-card">
              <p className="kpi-card__label">Avg order value</p>
              <p className="kpi-card__value">{formatRupees(Math.round(data.average_order_value))}</p>
            </div>
          </div>

          <div className="form-grid-2">
            <BreakdownCard title="Dine-in and takeaway" rows={data.by_type} total={data.total_revenue} map={ORDER_TYPE_LABELS} />
            <BreakdownCard title="Payment methods" rows={data.by_payment} total={data.total_revenue} map={PAYMENT_LABELS} />
          </div>

          <div className="card">
            <h3 style={{ margin: "0 0 0.85rem", fontSize: "1.1rem" }}>Top selling dishes</h3>
            {data.top_dishes.length === 0 ? (
              <p style={{ margin: 0, color: "var(--muted-foreground)" }}>No orders in this period.</p>
            ) : (
              <div className="table-scroll">
                <table className="data-table">
                  <thead><tr><th>Dish</th><th>Qty</th><th style={{ textAlign: "right" }}>Revenue</th></tr></thead>
                  <tbody>
                    {data.top_dishes.map((d) => (
                      <tr key={d.name}>
                        <td><strong>{d.name}</strong></td>
                        <td>{d.quantity}</td>
                        <td style={{ textAlign: "right", fontWeight: 700 }}>{formatRupees(d.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}

function BreakdownCard({ title, rows, total, map }) {
  return (
    <div className="card" style={{ display: "grid", gap: "0.75rem" }}>
      <h3 style={{ margin: 0, fontSize: "1.05rem" }}>{title}</h3>
      {rows.length === 0 ? (
        <p style={{ margin: 0, color: "var(--muted-foreground)", fontSize: "0.88rem" }}>No data yet.</p>
      ) : (
        rows.map((r) => {
          const pct = total > 0 ? Math.round((r.revenue / total) * 100) : 0;
          return (
            <div key={r.label} className="bar-row">
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem" }}>
                <strong>{map[r.label] || r.label} ({r.count})</strong>
                <span>{formatRupees(r.revenue)} · {pct}%</span>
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

/* === 2. ONLINE ORDERS === */
function OnlineOrdersTab({ onViewBill }) {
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
              <thead>
                <tr><th>Bill</th><th>Customer</th><th>Type</th><th>Payment</th><th>Status</th><th>Total</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.bill_reference}</strong><div style={{ fontSize: "0.75rem", color: "var(--muted-foreground)" }}>{formatDateTime(o.created_at)}</div></td>
                    <td>{o.customer_name}<div style={{ fontSize: "0.78rem", color: "var(--muted-foreground)" }}>{o.customer_phone}</div></td>
                    <td>{ORDER_TYPE_LABELS[o.order_type]}</td>
                    <td>
                      <span className={`badge ${o.payment_status === "paid" ? "badge--success" : "badge--warn"}`}>
                        {PAYMENT_LABELS[o.payment_method]} · {o.payment_status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${o.completed_at ? "badge--success" : ""}`}>
                        {o.completed_at ? "Completed" : "Open"}
                      </span>
                    </td>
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

/* === 3. COUNTER BILLS === */
function CounterBillsTab({ onViewBill }) {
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
              <button
                key={item.id}
                type="button"
                className="btn btn--outline btn--sm"
                onClick={() => bumpDish(item.id, 1)}
              >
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

/* === 4. DISHES & PRICES === */
function MenuAdminTab() {
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [newDish, setNewDish] = useState({
    name: "",
    category: "",
    description: "",
    price: "",
    veg: true,
    image_url: "",
  });
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    restaurantApi.getCategories().then((cats) => {
      setCategories(cats);
      setNewDish((prev) => ({ ...prev, category: prev.category || cats[0]?.name || "" }));
    });
    restaurantApi.getMenuItems({ include_unavailable: true }).then(setItems);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      const uploaded = await restaurantApi.uploadDishPhoto(file);
      setNewDish((prev) => ({ ...prev, image_url: uploaded.url }));
      setMsg("Photo uploaded.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddDish(e) {
    e.preventDefault();
    setError("");
    setMsg("");
    try {
      await restaurantApi.createMenuItem({
        ...newDish,
        price: Number(newDish.price),
      });
      setNewDish((prev) => ({ ...prev, name: "", description: "", price: "", image_url: "" }));
      setMsg("Dish added.");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function updatePrice(item) {
    const next = window.prompt(`New price (₹) for ${item.name}`, String(item.price));
    if (next === null) return;
    const price = Number(next);
    if (!Number.isInteger(price) || price < 0) return setError("Enter a valid whole rupee price.");
    try {
      await restaurantApi.updateMenuItem(item.id, { price });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleAvailability(item) {
    try {
      await restaurantApi.updateMenuItem(item.id, { is_available: !item.is_available });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const visible = items.filter(
    (i) => !search.trim() || i.name.toLowerCase().includes(search.toLowerCase()) || i.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <form onSubmit={handleAddDish} className="card" style={{ display: "grid", gap: "0.9rem" }}>
        <h2 style={{ margin: 0, fontSize: "1.25rem" }}>Add a new dish</h2>
        <div className="form-grid-2">
          <Field id="dish-name" label="Dish name">
            <input id="dish-name" className="field" value={newDish.name} onChange={(e) => setNewDish({ ...newDish, name: e.target.value })} required />
          </Field>
          <Field id="dish-cat" label="Section">
            <select id="dish-cat" className="field" value={newDish.category} onChange={(e) => setNewDish({ ...newDish, category: e.target.value })}>
              {categories.map((c) => <option key={c.slug} value={c.name}>{c.name}</option>)}
            </select>
          </Field>
          <Field id="dish-price" label="Price (₹)">
            <input id="dish-price" type="number" min={0} className="field" value={newDish.price} onChange={(e) => setNewDish({ ...newDish, price: e.target.value })} required />
          </Field>
          <Field id="dish-veg" label="Type">
            <select id="dish-veg" className="field" value={newDish.veg ? "veg" : "nonveg"} onChange={(e) => setNewDish({ ...newDish, veg: e.target.value === "veg" })}>
              <option value="veg">Vegetarian</option>
              <option value="nonveg">Non-vegetarian</option>
            </select>
          </Field>
          <div className="span-2">
            <Field id="dish-desc" label="Description">
              <input id="dish-desc" className="field" value={newDish.description} onChange={(e) => setNewDish({ ...newDish, description: e.target.value })} />
            </Field>
          </div>
          <div className="span-2" style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
            <label className="btn btn--outline btn--sm" style={{ cursor: "pointer" }}>
              <Upload size={14} /> Upload photo
              <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handlePhotoUpload} />
            </label>
            {newDish.image_url && <span style={{ fontSize: "0.82rem", color: "var(--success)" }}>Ready: {newDish.image_url}</span>}
          </div>
        </div>
        <FormError message={error} />
        {msg && <p className="form-success">{msg}</p>}
        <button type="submit" className="btn btn--primary" style={{ justifySelf: "start" }}>Add dish</button>
      </form>

      <div className="card">
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "0.75rem", marginBottom: "1rem" }}>
          <h3 style={{ margin: 0, fontSize: "1.15rem" }}>Dishes and prices ({visible.length})</h3>
          <input className="field" style={{ maxWidth: "18rem", padding: "0.5rem 0.8rem" }} placeholder="Filter dishes…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Dish</th><th>Section</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {visible.map((item) => (
                <tr key={item.id}>
                  <td><div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}><VegBadge veg={item.veg} /><strong>{item.name}</strong></div></td>
                  <td>{item.category}</td>
                  <td><strong>{formatRupees(item.price)}</strong></td>
                  <td><span className={`badge ${item.is_available ? "badge--success" : "badge--danger"}`}>{item.is_available ? "Available" : "Hidden"}</span></td>
                  <td>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => updatePrice(item)}>Edit price</button>
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => toggleAvailability(item)}>
                        {item.is_available ? "Hide" : "Show"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* === 5. RESERVATIONS === */
function ReservationsTab() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    restaurantApi.getReservations().then(setRows).catch((err) => setError(err.message));
  }, []);
  useEffect(() => { load(); }, [load]);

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

/* === 6. CATERING === */
function CateringTab() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    restaurantApi.getCatering().then(setRows).catch((err) => setError(err.message));
  }, []);
  useEffect(() => { load(); }, [load]);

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

/* === 7. OWNERS === */
function OwnersTab({ currentUserId }) {
  const [owners, setOwners] = useState([]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(() => {
    restaurantApi.getOwners().then(setOwners).catch((err) => setError(err.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  async function addOwner(e) {
    e.preventDefault();
    setError("");
    setMsg("");
    try {
      await restaurantApi.grantOwner(email.trim());
      setEmail("");
      setMsg("Owner access granted.");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeOwner(owner) {
    if (!window.confirm(`Remove Admin access for ${owner.email}?`)) return;
    setError("");
    try {
      await restaurantApi.revokeOwner(owner.id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <form onSubmit={addOwner} className="card" style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "flex-end" }}>
        <div style={{ flex: "1 1 260px" }}>
          <Field id="owner-email" label="Owner's email">
            <input id="owner-email" type="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="colleague@example.com" required />
          </Field>
        </div>
        <button type="submit" className="btn btn--primary">Grant access</button>
      </form>
      <FormError message={error} />
      {msg && <FormSuccess title="Updated" text={msg} />}

      <div className="card">
        <h3 style={{ margin: "0 0 0.75rem", fontSize: "1.1rem" }}>Accounts with Admin access</h3>
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Email</th><th>Name</th><th>Role</th><th>Action</th></tr></thead>
            <tbody>
              {owners.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.email}</strong> {o.id === currentUserId && <span className="badge badge--success">You</span>}</td>
                  <td>{o.full_name || "—"}</td>
                  <td>{o.role}</td>
                  <td>
                    {o.id !== currentUserId && (
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => removeOwner(o)}>
                        Remove access
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
