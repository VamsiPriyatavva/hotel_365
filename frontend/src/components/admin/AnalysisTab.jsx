import { useCallback, useEffect, useState } from "react";
import { Eye, RefreshCw, Search } from "lucide-react";
import { restaurantApi } from "../../services/restaurantApi.js";
import { ORDER_TYPE_LABELS, PAYMENT_LABELS, formatRupees } from "../../utils/siteConfig.js";
import { FormError } from "../common/FormParts.jsx";
import { BreakdownCard } from "./BreakdownCard.jsx";

export function AnalysisTab({ onViewBill }) {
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
                <thead><tr><th>Bill</th><th>Source</th><th>Customer</th><th>Total</th><th>Action</th></tr></thead>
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
              onClick={() => { setFromDate(""); setToDate(""); setDays(p.d); }}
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
            <div className="kpi-card"><p className="kpi-card__label">Total revenue</p><p className="kpi-card__value">{formatRupees(data.total_revenue)}</p></div>
            <div className="kpi-card"><p className="kpi-card__label">Total orders</p><p className="kpi-card__value">{data.total_orders}</p></div>
            <div className="kpi-card"><p className="kpi-card__label">Online revenue</p><p className="kpi-card__value">{formatRupees(data.online_revenue)}</p></div>
            <div className="kpi-card"><p className="kpi-card__label">Offline sales</p><p className="kpi-card__value">{formatRupees(data.offline_revenue)}</p></div>
            <div className="kpi-card"><p className="kpi-card__label">Open online orders</p><p className="kpi-card__value">{data.open_online_orders}</p></div>
            <div className="kpi-card"><p className="kpi-card__label">Avg order value</p><p className="kpi-card__value">{formatRupees(Math.round(data.average_order_value))}</p></div>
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
